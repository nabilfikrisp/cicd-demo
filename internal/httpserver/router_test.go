package httpserver

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/nabilfikrisp/cicd-demo/internal/httpserver/middleware/ratelimit"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/domain"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/handler"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/repository/memory"
	"github.com/nabilfikrisp/cicd-demo/internal/modules/service/usecase"
)

func TestAPI(t *testing.T) {
	gin.SetMode(gin.TestMode)
	dist := t.TempDir()
	var databaseErr error
	checkReadiness := func(context.Context) error { return databaseErr }
	repo := memory.NewServiceRepository()
	r := NewRouter(handler.NewServiceHandler(usecase.NewServiceUsecase(repo)), func(c *gin.Context) { c.Next() }, checkReadiness, "v1", "abc", dist)
	requestNumber := 0
	requestFrom := func(method, path, body, remote string, want int) *httptest.ResponseRecorder {
		t.Helper()
		w := httptest.NewRecorder()
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		req.RemoteAddr = remote
		r.ServeHTTP(w, req)
		if w.Code != want {
			t.Fatalf("%s %s: got %d, want %d: %s", method, path, w.Code, want, w.Body.String())
		}
		return w
	}
	request := func(method, path, body string, want int) *httptest.ResponseRecorder {
		requestNumber++
		return requestFrom(method, path, body, fmt.Sprintf("192.0.2.%d:2345", requestNumber), want)
	}
	readiness := request(http.MethodGet, "/api/ready", "", http.StatusOK)
	if readiness.Header().Get("Cache-Control") != "no-store" || readiness.Body.String() != `{"commit":"abc","status":"ready"}` {
		t.Fatalf("ready: %s, %v", readiness.Body.String(), readiness.Header())
	}
	databaseErr = errors.New("database unavailable")
	request(http.MethodGet, "/api/ready", "", http.StatusServiceUnavailable)
	request(http.MethodGet, "/api/health", "", http.StatusOK)
	for _, path := range []string{"/health", "/ready", "/version"} {
		request(http.MethodGet, path, "", http.StatusNotFound)
	}
	request(http.MethodGet, "/", "", http.StatusNotFound)
	version := request(http.MethodGet, "/api/version", "", http.StatusOK)
	if !strings.Contains(version.Body.String(), `"commit":"abc"`) {
		t.Fatalf("version: %s", version.Body.String())
	}
	request(http.MethodGet, "/services", "", http.StatusNotFound)
	request(http.MethodPost, "/services", `{"name":"legacy"}`, http.StatusNotFound)
	created := request(http.MethodPost, "/api/services", `{"name":"billing","description":"invoices","is_featured":true}`, http.StatusCreated)
	if !strings.Contains(created.Body.String(), `"is_featured":false`) {
		t.Fatalf("clients must not set featured status: %s", created.Body.String())
	}
	request(http.MethodPost, "/api/services", `{"name":"billing"}`, http.StatusConflict)
	request(http.MethodPost, "/api/services", `{"name":" "}`, http.StatusBadRequest)
	request(http.MethodPost, "/api/services", `{`, http.StatusBadRequest)
	request(http.MethodPost, "/api/services", `{"name":"`+strings.Repeat("a", 16*1024)+`"}`, http.StatusRequestEntityTooLarge)
	if _, err := repo.Create(t.Context(), domain.Service{Name: "search", IsFeatured: true}); err != nil {
		t.Fatal(err)
	}
	w := request(http.MethodGet, "/api/services", "", http.StatusOK)
	var services []struct {
		Name       string `json:"name"`
		IsFeatured *bool  `json:"is_featured"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &services); err != nil || len(services) != 2 ||
		services[0].Name != "billing" || services[0].IsFeatured == nil || *services[0].IsFeatured ||
		services[1].Name != "search" || services[1].IsFeatured == nil || !*services[1].IsFeatured {
		t.Fatalf("list: %s, %v", w.Body.String(), err)
	}
}

func TestFrontend(t *testing.T) {
	gin.SetMode(gin.TestMode)
	dist := t.TempDir()
	if err := os.Mkdir(filepath.Join(dist, "assets"), 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(filepath.Join(dist, "api"), 0755); err != nil {
		t.Fatal(err)
	}
	for name, body := range map[string]string{
		"index.html":    "<h1>Service catalog</h1>",
		"404.html":      "<h1>Page not found</h1>",
		"assets/app.js": "export {};",
		"api/services":  "API paths take priority",
		"api/missing":   "API misses never serve files",
	} {
		if err := os.WriteFile(filepath.Join(dist, name), []byte(body), 0644); err != nil {
			t.Fatal(err)
		}
	}
	r := NewRouter(handler.NewServiceHandler(usecase.NewServiceUsecase(memory.NewServiceRepository())), func(c *gin.Context) { c.Next() }, func(context.Context) error { return nil }, "v1", "abc", dist)
	for _, tc := range []struct {
		method, path, wantBody string
		wantStatus             int
	}{
		{http.MethodGet, "/", "<h1>Service catalog</h1>", http.StatusOK},
		{http.MethodHead, "/", "", http.StatusOK},
		{http.MethodGet, "/assets/app.js", "export {};", http.StatusOK},
		{http.MethodGet, "/assets", `{"error":"not found"}`, http.StatusNotFound},
		{http.MethodGet, "/assets/missing.js", `{"error":"not found"}`, http.StatusNotFound},
		{http.MethodGet, "/api/services", "[]", http.StatusOK},
		{http.MethodGet, "/api/missing", `{"error":"not found"}`, http.StatusNotFound},
		{http.MethodGet, "/api", `{"error":"not found"}`, http.StatusNotFound},
		{http.MethodGet, "/api/services/", `{"error":"not found"}`, http.StatusNotFound},
		{http.MethodGet, "/api/../assets/app.js", `{"error":"not found"}`, http.StatusNotFound},
		{http.MethodDelete, "/api/services", `{"error":"not found"}`, http.StatusNotFound},
	} {
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest(tc.method, tc.path, nil))
		if w.Code != tc.wantStatus || w.Body.String() != tc.wantBody {
			t.Errorf("%s %s: got %d %q, want %d %q", tc.method, tc.path, w.Code, w.Body.String(), tc.wantStatus, tc.wantBody)
		}
	}
	for _, tc := range []struct {
		method, path, accept, wantType, wantBody string
	}{
		{http.MethodGet, "/missing/page", "text/html,application/xhtml+xml,*/*;q=0.8", "text/html; charset=utf-8", "<h1>Page not found</h1>"},
		{http.MethodGet, "/missing/page/", "text/html", "text/html; charset=utf-8", "<h1>Page not found</h1>"},
		{http.MethodGet, "/404.html", "text/html", "text/html; charset=utf-8", "<h1>Page not found</h1>"},
		{http.MethodHead, "/missing/page", "text/html", "text/html; charset=utf-8", ""},
		{http.MethodGet, "/api/missing", "text/html", "application/json; charset=utf-8", `{"error":"not found"}`},
		{http.MethodGet, "/missing/page", "text/html;q=0,application/json", "application/json; charset=utf-8", `{"error":"not found"}`},
	} {
		req := httptest.NewRequest(tc.method, tc.path, nil)
		req.Header.Set("Accept", tc.accept)
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != http.StatusNotFound || w.Header().Get("Content-Type") != tc.wantType || w.Body.String() != tc.wantBody {
			t.Errorf("%s %s: got %d %s %q", tc.method, tc.path, w.Code, w.Header().Get("Content-Type"), w.Body.String())
		}
		if tc.wantType == "text/html; charset=utf-8" && w.Header().Get("Cache-Control") != "no-store" {
			t.Errorf("%s %s: missing no-store cache control", tc.method, tc.path)
		}
	}
}

func TestAPIQuotaSharesRequestsAndExemptsHealthVersionAndStatic(t *testing.T) {
	gin.SetMode(gin.TestMode)
	dist := t.TempDir()
	for name, body := range map[string]string{"index.html": "home", "app.js": "script", "app.css": "style"} {
		if err := os.WriteFile(filepath.Join(dist, name), []byte(body), 0644); err != nil {
			t.Fatal(err)
		}
	}
	limiter := ratelimit.New(60, time.Minute)
	r := NewRouter(
		handler.NewServiceHandler(usecase.NewServiceUsecase(memory.NewServiceRepository())),
		limiter.Middleware(ratelimit.NewClientIP(nil).Key),
		func(context.Context) error { return nil },
		"v1", "abc", dist,
	)
	request := func(method, path, body string, want int) *httptest.ResponseRecorder {
		t.Helper()
		w := httptest.NewRecorder()
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		req.RemoteAddr = "192.0.2.50:1234"
		r.ServeHTTP(w, req)
		if w.Code != want {
			t.Fatalf("%s %s: got %d, want %d: %s", method, path, w.Code, want, w.Body.String())
		}
		return w
	}
	for i := 0; i < 60; i++ {
		if i%2 == 0 {
			request(http.MethodGet, "/api/services", "", http.StatusOK)
		} else {
			request(http.MethodPost, "/api/services", fmt.Sprintf(`{"name":"service-%d"}`, i), http.StatusCreated)
		}
	}
	limited := request(http.MethodGet, "/api/services", "", http.StatusTooManyRequests)
	retryAfter, err := strconv.Atoi(limited.Header().Get("Retry-After"))
	if err != nil || retryAfter < 1 || retryAfter > 60 {
		t.Fatalf("Retry-After = %q, want between 1 and 60", limited.Header().Get("Retry-After"))
	}
	for _, path := range []string{"/api/health", "/api/ready", "/api/version"} {
		request(http.MethodGet, path, "", http.StatusOK)
	}
	for path, body := range map[string]string{"/": "home", "/app.js": "script", "/app.css": "style"} {
		w := request(http.MethodGet, path, "", http.StatusOK)
		if w.Body.String() != body {
			t.Errorf("static body at %s = %q, want %q", path, w.Body.String(), body)
		}
	}
	other := httptest.NewRecorder()
	otherRequest := httptest.NewRequest(http.MethodGet, "/api/services", nil)
	otherRequest.RemoteAddr = "192.0.2.51:1234"
	r.ServeHTTP(other, otherRequest)
	if other.Code != http.StatusOK {
		t.Fatalf("other visitor status = %d, want 200", other.Code)
	}
}
