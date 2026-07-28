package routes

import (
	"time"
	"solar-saas-backend/internal/handlers"
	"solar-saas-backend/internal/middleware"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/websocket/v2"
)

func SetupRoutes(app *fiber.App) {
	// Initialize Rate Limiter for WebSocket
	wsLimiter := middleware.NewWSRateLimiter(5, 10*time.Second)

	// Secure WebSocket Route
	app.Get("/ws/telemetry", middleware.SecureWSMiddleware(wsLimiter), websocket.New(handlers.WebSocketTelemetryHandler))

	
	api := app.Group("/api")
	auth := api.Group("/auth")

	auth.Post("/login", handlers.Login)
	auth.Post("/signup", handlers.Signup)
}