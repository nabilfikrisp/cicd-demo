package httpserver

import (
	"errors"
	"io/fs"
	"net/http"
	"path"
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
		if name == "/api" || strings.HasPrefix(name, "/api/") || name != path.Clean(name) {
			c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
			return
		}
		if name == "/" {
			name = "/index.html"
		}
		file, err := files.Open(name)
		if err != nil {
			if errors.Is(err, fs.ErrNotExist) {
				c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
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
			c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
			return
		}
		c.Status(http.StatusOK)
		http.ServeContent(c.Writer, c.Request, info.Name(), info.ModTime(), file)
	}
}
