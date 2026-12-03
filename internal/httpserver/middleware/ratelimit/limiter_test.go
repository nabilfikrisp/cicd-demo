package ratelimit

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
)

func TestAdmittedAttemptsConsumeWindow(t *testing.T) {
	gin.SetMode(gin.TestMode)
	limiter := New(3, time.Minute)
	now := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)
	limiter.now = func() time.Time { return now }
	router := gin.New()
	router.POST("/write", limiter.Middleware(func(r *http.Request) string { return r.Header.Get("X-Visitor") }), func(c *gin.Context) {
		switch c.GetHeader("X-Result") {
		case "invalid":
			c.Status(http.StatusBadRequest)
		case "failed":
			c.Status(http.StatusInternalServerError)
		default:
			c.Status(http.StatusCreated)
		}
	})
	request := func(visitor, result string, want int, retry string) *httptest.ResponseRecorder {
		t.Helper()
		req := httptest.NewRequest(http.MethodPost, "/write", nil)
		req.Header.Set("X-Visitor", visitor)
		req.Header.Set("X-Result", result)
		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)
		if w.Code != want || w.Header().Get("Retry-After") != retry {
			t.Fatalf("status = %d, Retry-After %q, want %d and %q", w.Code, w.Header().Get("Retry-After"), want, retry)
		}
		return w
	}
	request("a", "invalid", http.StatusBadRequest, "")
	request("a", "success", http.StatusCreated, "")
	request("a", "failed", http.StatusInternalServerError, "")
	limited := request("a", "success", http.StatusTooManyRequests, "60")
	if !strings.Contains(limited.Body.String(), "rate limit exceeded") {
		t.Fatalf("rate limit response = %q", limited.Body.String())
	}
	request("b", "success", http.StatusCreated, "")
	now = now.Add(30 * time.Second)
	request("a", "failed", http.StatusTooManyRequests, "30")
	now = now.Add(30 * time.Second)
	request("a", "failed", http.StatusInternalServerError, "")
	request("a", "success", http.StatusCreated, "")
}

func TestConcurrentAttemptsAllowOnePerVisitor(t *testing.T) {
	gin.SetMode(gin.TestMode)
	limiter := New(60, time.Minute)
	router := gin.New()
	router.POST("/write", limiter.Middleware(func(*http.Request) string { return "same" }), func(c *gin.Context) { c.Status(http.StatusCreated) })
	const count = 120
	statuses := make(chan int, count)
	start := make(chan struct{})
	var group sync.WaitGroup
	for range count {
		group.Go(func() {
			<-start
			w := httptest.NewRecorder()
			router.ServeHTTP(w, httptest.NewRequest(http.MethodPost, "/write", nil))
			statuses <- w.Code
		})
	}
	close(start)
	group.Wait()
	close(statuses)
	var admitted, limited int
	for status := range statuses {
		switch status {
		case http.StatusCreated:
			admitted++
		case http.StatusTooManyRequests:
			limited++
		default:
			t.Errorf("unexpected status %d", status)
		}
	}
	if admitted != 60 || limited != count-60 {
		t.Fatalf("admitted %d, limited %d", admitted, limited)
	}
}

func TestSweepRemovesExpiredKeys(t *testing.T) {
	gin.SetMode(gin.TestMode)
	limiter := New(60, time.Minute)
	now := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)
	limiter.now = func() time.Time { return now }
	router := gin.New()
	router.POST("/write", limiter.Middleware(func(*http.Request) string { return "visitor" }), func(c *gin.Context) { c.Status(http.StatusCreated) })
	w := httptest.NewRecorder()
	router.ServeHTTP(w, httptest.NewRequest(http.MethodPost, "/write", nil))
	now = now.Add(time.Minute)
	limiter.Sweep()
	if len(limiter.buckets) != 0 {
		t.Fatalf("expired keys remaining = %d", len(limiter.buckets))
	}
}

func TestClientIPAndTrustedProxyParsing(t *testing.T) {
	proxies, err := ParseTrustedProxyCIDRs("127.0.0.1/32, 10.0.0.0/8")
	if err != nil {
		t.Fatal(err)
	}
	resolver := NewClientIP(proxies)
	for _, tc := range []struct {
		peer    string
		headers []string
		want    string
	}{
		{"192.0.2.1:1000", []string{"203.0.113.1"}, "192.0.2.1"},
		{"127.0.0.1:1000", []string{"203.0.113.1"}, "203.0.113.1"},
		{"127.0.0.1:1000", []string{"2001:db8::1"}, "2001:db8::1"},
		{"127.0.0.1:1000", []string{"203.0.113.1, 203.0.113.2"}, "127.0.0.1"},
		{"127.0.0.1:1000", []string{"203.0.113.1", "203.0.113.2"}, "127.0.0.1"},
		{"127.0.0.1:1000", nil, "127.0.0.1"},
	} {
		req := httptest.NewRequest(http.MethodPost, "/", nil)
		req.RemoteAddr = tc.peer
		req.Header.Set("X-Forwarded-For", "203.0.113.10")
		for _, value := range tc.headers {
			req.Header.Add("CF-Connecting-IP", value)
		}
		if got := resolver.Key(req); got != tc.want {
			t.Errorf("peer %s headers %v: got %q, want %q", tc.peer, tc.headers, got, tc.want)
		}
	}
	if _, err := ParseTrustedProxyCIDRs("not-a-cidr"); err == nil {
		t.Fatal("invalid proxy CIDR accepted")
	}
	if _, err := ParseTrustedProxyCIDRs("::ffff:127.0.0.1/128"); err == nil {
		t.Fatal("mapped IPv4 proxy CIDR accepted")
	}
}
