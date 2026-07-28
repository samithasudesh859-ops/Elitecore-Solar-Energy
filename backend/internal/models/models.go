package models

import (
	"time"

	"gorm.io/gorm"
)

type Organization struct {
	gorm.Model
	Name    string   `json:"name" gorm:"unique;not null"`
	Plan    string   `json:"plan" gorm:"default:free"` // free, pro, enterprise
	Users   []User   `json:"users" gorm:"foreignKey:OrgID"`
	Devices []Device `json:"devices" gorm:"foreignKey:OrgID"`
}

type User struct {
	gorm.Model
	OrgID        uint   `json:"org_id" gorm:"not null;index"` // Multi-tenancy isolation key
	Name         string `json:"name" gorm:"not null"`
	Email        string `json:"email" gorm:"unique;not null"`
	PasswordHash string `json:"-" gorm:"not null"`
	Role         string `json:"role" gorm:"default:Viewer"` // Admin, Editor, Viewer
}

type Device struct {
	gorm.Model
	OrgID    uint      `json:"org_id" gorm:"not null;index"` // Multi-tenancy isolation key
	DeviceID string    `json:"device_id" gorm:"unique;not null"`
	Type     string    `json:"type"` // Inverter, EV_Charger, Solar_Panel
	Status   string    `json:"status" gorm:"default:active"`
	LastSeen time.Time `json:"last_seen"`
}

type TelemetryData struct {
	CurrentKW        float64 `json:"current_kw"`
	InverterTemp     float64 `json:"inverter_temp"`
	EVSpeed          float64 `json:"ev_charging_speed"`
	WeatherCondition string  `json:"weather_condition"` // "sunny", "cloudy", "rainy"
	SunlightFactor   float64 `json:"sunlight_factor"`   
	AmbientTemp      float64 `json:"ambient_temp"`      
	Timestamp        string  `json:"timestamp"`
}