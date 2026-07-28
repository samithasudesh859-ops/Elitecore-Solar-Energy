#  Elitecore Solar SaaS
> Enterprise Real-Time Solar Energy Telemetry & 3D Digital Twin Platform

![Elitecore Banner](https://img.shields.io/badge/Status-Production%20Ready-emerald?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Stack-Next.js%20%7C%20React%20Three%20Fiber%20%7C%20Go%20(Golang)-blue?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-amber?style=for-the-badge)

---

##  Overview
**Elitecore Solar SaaS** is an advanced, high-performance enterprise platform designed for real-time solar energy monitoring, interactive 3D digital twins, and automated financial analytics. Built with modern web technologies and a robust Go backend, it bridges IoT telemetry with immersive 3D visualization.

---
##  Key Features

* ** Real-Time WebSocket Telemetry:** Live streaming engine pushing instantaneous power generation data (`kW`), inverter temperatures (`°C`), and EV charging speeds (`kW/h`) with zero latency.

 Cinematic 3D Digital Twin Studio:** Interactive R3F (React Three Fiber) and WebGL environment rendering residential solar arrays, hybrid inverters, and smart EV charging stations.
*  Enterprise Analytics & SLA Billing:** Deep site metrics, per-panel efficiency breakdowns, financial savings calculations, and automated PDF report generation.

*  Secure Multi-Tenant Architecture:** Robust JWT-based authentication, organization isolation, and enterprise tier management (Starter, Pro, Ultimate).

*  Premier Pro Glassmorphic UI:** Modern dark-mode interface styled with mesh gradient shaders, smooth transitions, and fully responsive layouts.

---

##  Tech Stack

### **Frontend**
* **Framework:** Next.js (App Router, TypeScript)
* **Styling:** Tailwind CSS, Glassmorphic UI components
* **3D & Graphics:** Three.js, React Three Fiber (R3F)
* **State Management & API:** Zustand, Axios

### **Backend**
* **Language:** Go (Golang)
* **Framework / Routing:** Gorilla WebSocket / Native HTTP
* **Database & ORM:** MySQL, GORM
* **Authentication:** JWT (JSON Web Tokens)

---

##  Project Architecture
```text
solar-saas/
├── frontend/                  # Next.js Application
│   ├── src/app/               # Dashboard, 3D Twin, Analytics, Auth pages
│   ├── src/canvas/            # Three.js / R3F 3D Solar Canvas components
│   └── src/store/             # Zustand Auth & State stores
└── backend/                   # Go Backend Server
    ├── cmd/server/            # Main entry point
    ├── internal/models/       # GORM Database Models (Organization, User, Device)
    └── internal/ws/           # WebSocket Telemetry Stream Handler