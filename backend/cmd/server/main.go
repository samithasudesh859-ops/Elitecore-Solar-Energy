package main

import (
	"log"
	"os"

	"solar-saas-backend/internal/database"
	"solar-saas-backend/internal/models"
	"solar-saas-backend/internal/routes"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/logger"
)

func main() {
	// Database Connection
	database.ConnectDB()

	// Auto Migrate Database Models
	err := database.DB.AutoMigrate(&models.Organization{}, &models.User{}, &models.Device{})
	if err != nil {
		log.Fatal("Failed to migrate database: ", err)
	}
	log.Println("Database tables migrated successfully!")

	// Initialize Fiber Web Framework
	app := fiber.New()

	// Dynamic Origin CORS Middleware (සියලුම Origin ප්‍රශ්න සම්පූර්ණයෙන්ම විසඳයි)
	app.Use(func(c *fiber.Ctx) error {
		origin := c.Get("Origin")
		if origin != "" {
			c.Set("Access-Control-Allow-Origin", origin)
		} else {
			c.Set("Access-Control-Allow-Origin", "http://localhost:3000")
		}

		c.Set("Access-Control-Allow-Headers", "Origin, Content-Type, Accept, Authorization, X-Requested-With")
		c.Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH")
		c.Set("Access-Control-Allow-Credentials", "true")

		// OPTIONS රික්වෙස්ට් එකක් ආවොත් කෙළින්ම 200 OK දීලා යවන්න
		if c.Method() == "OPTIONS" {
			return c.SendStatus(fiber.StatusOK)
		}

		return c.Next()
	})

	// Logger Middleware
	app.Use(logger.New())

	// Setup API Routes
	routes.SetupRoutes(app)

	// Health Check Endpoint
	app.Get("/api/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status":  "success",
			"message": "Solar SaaS Backend is up and running!",
		})
	})


	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	// Start Server
	log.Println("Server is running on port " + port + "...")
	log.Fatal(app.Listen(":" + port))
}
