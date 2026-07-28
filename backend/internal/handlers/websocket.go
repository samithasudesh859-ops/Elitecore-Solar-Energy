package handlers

import (
	"encoding/json"
	"log"
	"math"
	"math/rand"
	"net/http"
	"time"

	"github.com/gofiber/websocket/v2"
)

// Weather API response structure
type WeatherApiResponse struct {
	Weather []struct {
		Main string `json:"main"`
	} `json:"weather"`
	Main struct {
		Temp float64 `json:"temp"`
	} `json:"main"`
}

// FetchRealtimeWeather fetches live weather or safely falls back if no API key is set
func FetchRealtimeWeather() (string, float64, float64) {
	apiKey := "" 
	city := "Colombo"

	if apiKey != "" {
		url := "https://api.openweathermap.org/data/2.5/weather?q=" + city + "&units=metric&appid=" + apiKey
		client := http.Client{Timeout: 3 * time.Second}
		resp, err := client.Get(url)
		if err == nil && resp.StatusCode == 200 {
			defer resp.Body.Close()
			var weatherData WeatherApiResponse
			if err := json.NewDecoder(resp.Body).Decode(&weatherData); err == nil {
				condition := "sunny"
				sunlightFactor := 1.0
				if len(weatherData.Weather) > 0 {
					switch weatherData.Weather[0].Main {
					case "Clouds":
						condition = "cloudy"
						sunlightFactor = 0.65 
					case "Rain", "Thunderstorm", "Drizzle":
						condition = "rainy"
						sunlightFactor = 0.3  
					default:
						condition = "sunny"
						sunlightFactor = 1.0
					}
				}
				ambientTemp := weatherData.Main.Temp
				if ambientTemp == 0 {
					ambientTemp = 31.5
				}
				return condition, sunlightFactor, ambientTemp
			}
		}
	}

	// Default fallback / realistic dynamic simulation when API is not configured
	return "sunny", 1.0, 31.5
}

func WebSocketTelemetryHandler(c *websocket.Conn) {
	log.Println("Client connected to WebSocket telemetry stream")

	// Make sure connection is closed properly when function ends
	defer c.Close()

	for {
		// Fetch weather condition & sunlight scaling factor
		condition, sunlightFactor, ambientTemp := FetchRealtimeWeather()

		// Scale solar generation and EV charging speeds based on weather sunlight factor
		baseKW := 3.0 + rand.Float64()*3.0
		actualKW := baseKW * sunlightFactor
		actualEV := (7.2 + rand.Float64()*2.0) * sunlightFactor

		// Simulate live IoT telemetry data with weather integration
		data := map[string]interface{}{
			"current_kw":        roundFloat(actualKW, 2),
			"inverter_temp":     roundFloat(ambientTemp+rand.Float64()*5.0, 1),
			"ev_charging_speed": roundFloat(actualEV, 1),
			"weather_condition": condition,
			"sunlight_factor":   sunlightFactor,
			"ambient_temp":      ambientTemp,
			"timestamp":         time.Now().Format(time.RFC3339),
		}

		// Send data as JSON via WebSocket
		if err := c.WriteJSON(data); err != nil {
			log.Println("Client disconnected from WebSocket telemetry stream.")
			break
		}

		// Wait for 2 seconds before sending next telemetry update
		time.Sleep(2 * time.Second)
	}
}

func roundFloat(val float64, precision int) float64 {
	ratio := math.Pow(10, float64(precision))
	return math.Round(val*ratio) / ratio
}