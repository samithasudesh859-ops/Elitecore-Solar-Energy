package handlers_test

import (
	"net/http"
	"testing"
	"time"

	"solar-saas-backend/internal/middleware"
	"solar-saas-backend/internal/routes"

	"github.com/gofiber/fiber/v2"
	"github.com/stretchr/testify/assert"
)

func TestWebSocketSecurity_OriginValidation(t *testing.T) {
	app := fiber.New()
	routes.SetupRoutes(app)

	req, _ := http.NewRequest("GET", "/ws/telemetry", nil)
	req.Header.Set("Origin", "http://malicious-site.com")
	req.Header.Set("Connection", "Upgrade")
	req.Header.Set("Upgrade", "websocket")
	req.Header.Set("Sec-WebSocket-Key", "dGhlIHNhbXBsZSBub25jZQ==")
	req.Header.Set("Sec-WebSocket-Version", "13")

	resp, err := app.Test(req, -1)
	assert.NoError(t, err)
	assert.Equal(t, fiber.StatusForbidden, resp.StatusCode)
}

func TestWebSocketSecurity_RateLimiting(t *testing.T) {
	app := fiber.New()
	
	limiter := middleware.NewWSRateLimiter(2, 5*time.Second)
	app.Get("/ws/test-limit", middleware.SecureWSMiddleware(limiter), func(c *fiber.Ctx) error {
		return c.SendStatus(fiber.StatusOK)
	})

	createReq := func() *http.Request {
		req, _ := http.NewRequest("GET", "/ws/test-limit", nil)
		req.Header.Set("Origin", "http://localhost:3000")
		req.Header.Set("Connection", "Upgrade")
		req.Header.Set("Upgrade", "websocket")
		req.Header.Set("Sec-WebSocket-Key", "dGhlIHNhbXBsZSBub25jZQ==")
		req.Header.Set("Sec-WebSocket-Version", "13")
		return req
	}

	// 1st request - Allowed (Returns 200 OK from test endpoint)
	resp1, _ := app.Test(createReq(), -1)
	assert.Equal(t, fiber.StatusOK, resp1.StatusCode)

	// 2nd request - Allowed
	resp2, _ := app.Test(createReq(), -1)
	assert.Equal(t, fiber.StatusOK, resp2.StatusCode)

	// 3rd request - Should hit Rate Limit (429 Too Many Requests)
	resp3, _ := app.Test(createReq(), -1)
	assert.Equal(t, fiber.StatusTooManyRequests, resp3.StatusCode)
}