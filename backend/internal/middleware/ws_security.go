package middleware

import (
	"sync"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/websocket/v2"
)

// Simple in-memory rate limiter for WebSocket connections per IP
type WSRateLimiter struct {
	sync.Mutex
	visitors map[string][]time.Time
	rate     int // max connections per window
	window   time.Duration
}

func NewWSRateLimiter(rate int, window time.Duration) *WSRateLimiter {
	limiter := &WSRateLimiter{
		visitors: make(map[string][]time.Time),
		rate:     rate,
		window:   window,
	}

	// Clean up old records periodically
	go func() {
		for {
			time.Sleep(window)
			limiter.Lock()
			now := time.Now()
			for ip, times := range limiter.visitors {
				var validTimes []time.Time
				for _, t := range times {
					if now.Sub(t) < window {
						validTimes = append(validTimes, t)
					}
				}
				if len(validTimes) == 0 {
					delete(limiter.visitors, ip)
				} else {
					limiter.visitors[ip] = validTimes
				}
			}
			limiter.Unlock()
		}
	}()

	return limiter
}

func (l *WSRateLimiter) Allow(ip string) bool {
	l.Lock()
	defer l.Unlock()

	now := time.Now()
	times := l.visitors[ip]

	// Filter timestamps within the current window
	var validTimes []time.Time
	for _, t := range times {
		if now.Sub(t) < l.window {
			validTimes = append(validTimes, t)
		}
	}

	if len(validTimes) >= l.rate {
		return false
	}

	l.visitors[ip] = append(validTimes, now)
	return true
}

// Secure WS Middleware combining Origin Validation & Rate Limiting
func SecureWSMiddleware(limiter *WSRateLimiter) fiber.Handler {
	return func(c *fiber.Ctx) error {
		// 1. Check if it's a valid WebSocket upgrade
		if !websocket.IsWebSocketUpgrade(c) {
			return fiber.ErrUpgradeRequired
		}

		// 2. Origin Validation (Prevent Cross-Site WebSocket Hijacking - CSWSH)
		origin := c.Get("Origin")
		// Allow local development and your production domain
		allowedOrigins := map[string]bool{
			"http://localhost:3000": true,
			"https://yourdomain.com":  true,
		}

		// In development, you can allow empty or check strictly in production
		if origin != "" && !allowedOrigins[origin] {
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
				"error": "Forbidden: Invalid Origin header",
			})
		}

		// 3. Rate Limiting Check by IP
		clientIP := c.IP()
		if !limiter.Allow(clientIP) {
			return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{
				"error": "Rate limit exceeded. Too many connection attempts.",
			})
		}

		return c.Next()
	}
}