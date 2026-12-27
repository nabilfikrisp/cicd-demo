package httpserver

import (
	"errors"
	"io/fs"
	"mime"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

func serveFrontend(directory string) gin.HandlerFunc {
	files := http.Dir(directory)
	return func(c *gin.Context) {
		if c.Request.Method != http.MethodGet && c.Request.Method != http.MethodHead {
			c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
			return
		}
		name := c.Request.URL.Path
		if name == "/api" || strings.HasPrefix(name, "/api/") {
			c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
			return
		}
		if name != path.Clean(name) {
			serveFrontendNotFound(c, directory)
			return
		}
		if name == "/" {
			name = "/index.html"
		}
		if name == "/404.html" {
			serveFrontendNotFound(c, directory)
			return
		}
		file, err := files.Open(name)
		if err != nil {
			if errors.Is(err, fs.ErrNotExist) {
				serveFrontendNotFound(c, directory)
			} else {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
			}
			return
		}
		defer func() { _ = file.Close() }()
		info, err := file.Stat()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
			return
		}
		if !info.Mode().IsRegular() {
			serveFrontendNotFound(c, directory)
			return
		}
		c.Status(http.StatusOK)
		http.ServeContent(c.Writer, c.Request, info.Name(), info.ModTime(), file)
	}
}

func serveFrontendNotFound(c *gin.Context, directory string) {
	c.Writer.Header().Add("Vary", "Accept")
	if acceptsHTML(c.GetHeader("Accept")) {
		page, err := os.ReadFile(filepath.Join(directory, "404.html"))
		if err == nil {
			c.Header("Cache-Control", "no-store")
			c.Header("Content-Length", strconv.Itoa(len(page)))
			if c.Request.Method == http.MethodHead {
				c.Header("Content-Type", "text/html; charset=utf-8")
				c.Status(http.StatusNotFound)
				c.Writer.WriteHeaderNow()
				return
			}
			c.Data(http.StatusNotFound, "text/html; charset=utf-8", page)
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
}

func acceptsHTML(accept string) bool {
	for entry := range strings.SplitSeq(accept, ",") {
		mediaType, params, err := mime.ParseMediaType(entry)
		if err != nil || mediaType != "text/html" {
			continue
		}
		quality, ok := params["q"]
		if !ok {
			return true
		}
		if q, err := strconv.ParseFloat(quality, 64); err == nil && q > 0 && q <= 1 {
			return true
		}
	}
	return false
}
