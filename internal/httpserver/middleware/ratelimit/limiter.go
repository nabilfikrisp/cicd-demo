package ratelimit

import (
	"math"
	"net/http"
	"strconv"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

type bucket struct {
	startedAt time.Time
	count     int
}

type Limiter struct {
	mu      sync.Mutex
	buckets map[string]bucket
	limit   int
	window  time.Duration
	now     func() time.Time
}

func New(limit int, window time.Duration) *Limiter {
	return &Limiter{buckets: make(map[string]bucket), limit: limit, window: window, now: time.Now}
}

func (l *Limiter) Middleware(key func(*http.Request) string) gin.HandlerFunc {
	return func(c *gin.Context) {
		visitor := key(c.Request)
		now := l.now()
		l.mu.Lock()
		current, exists := l.buckets[visitor]
		if !exists || !now.Before(current.startedAt.Add(l.window)) {
			current = bucket{startedAt: now}
		}
		if current.count >= l.limit {
			retryAfter := current.startedAt.Add(l.window).Sub(now)
			l.mu.Unlock()
			seconds := int(math.Ceil(retryAfter.Seconds()))
			c.Header("Retry-After", strconv.Itoa(seconds))
			c.JSON(http.StatusTooManyRequests, gin.H{"error": "rate limit exceeded"})
			c.Abort()
			return
		}
		current.count++
		l.buckets[visitor] = current
		l.mu.Unlock()
		c.Next()
	}
}

func (l *Limiter) Sweep() {
	now := l.now()
	l.mu.Lock()
	defer l.mu.Unlock()
	for visitor, current := range l.buckets {
		if !now.Before(current.startedAt.Add(l.window)) {
			delete(l.buckets, visitor)
		}
	}
}
