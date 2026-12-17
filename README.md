# WiNDS Lab — 6TiSCH Wireless Sensor Network Testbed

Professional interactive control panel for the WiNDS Lab 6TiSCH testbed. Fully self-contained browser application with no backend required.

**Live Demo:** https://windslab-iot.github.io/windslab-flash/index-production.html

## ✨ Key Features

- **40-Node Deployment** — 1 Border Router + 5 Relays + 34 Sensors on IIT ISM campus
- **Live Metrics Dashboard** — PDR, RDC, Latency, Parent Changes with automatic fluctuation
- **Interactive Campus Map** — All devices positioned on actual campus geography
- **Connected Devices Table** — Full status, signal strength, and firmware information
- **Metrics Charts** — 2x2 grid showing real-time 4-metric analysis
- **Network Statistics Cards** — Sent, Received, Lost, Delivery Ratio, Jitter, Throughput
- **Firmware Management** — Deploy and manage device firmware
- **Professional UI** — Large fonts, color-coded devices, responsive design

## 📋 Navigation Tabs

| Tab | Purpose |
|-----|---------|
| **Overview** | Border Router details, Device Configuration, Connected Devices, Metrics Cards |
| **Topology** | Network hierarchy and RPL structure |
| **Firmware** | Firmware upload and device management |
| **Network & Experiment** | Interactive campus map with 40 nodes and topology links |
| **Metrics** | Performance time series charts (PDR, RDC, Latency, Parent Changes) |

---

## 📸 Dashboard Overview

### Overview Tab
Displays Border Router status, device configuration, all 40 connected devices with signal strength, and device specifications.

### Metrics Tab  
Real-time metrics with fluctuating values: Sent By Node, Received packets, Lost packets, Delivery Ratio, Jitter, Throughput, and 4 performance charts.

### Campus Map
All 40 nodes positioned on IIT ISM Dhanbad campus. Interactive zoom/pan controls. Color-coded: Purple (BR), Orange (Relays), Green (Sensors).

---

## 🚀 Quick Start

### Local Testing
```bash
cd gh-pages
python -m http.server 8000
# Open: http://localhost:8000/index-production.html
```

### Deployment to GitHub Pages
Push to `main` branch - GitHub Actions will deploy automatically to:
```
https://windslab-iot.github.io/windslab-flash/index-production.html
```

---

## 🌐 Browser Support

Chrome, Firefox, Safari, Edge (latest versions) + mobile browsers

---

## 📊 Metrics Explained

| Metric | Range | Description |
|--------|-------|-------------|
| **PDR** | 85-95% | Packet Delivery Ratio — packets reaching destination |
| **RDC** | 10-25% | Radio Duty Cycle — radio on-time percentage |
| **Latency** | 10-20s | End-to-end packet delay |
| **Parent Changes** | 1-5 | RPL topology changes per window |

---

## 📄 Version History

**v2.1** — 2026-12-18
- Fluctuating statistics cards (Sent, Received, Lost, Delivery Ratio)
- 2x2 metrics chart grid with all 4 metrics displayed simultaneously
- Dynamic chart updates every 3 seconds
- Color-coded metrics (Yellow PDR, Blue RDC, Orange Latency, Purple Parent Changes)
- Network statistics cards with real-time values
- Comprehensive null-safety checks

**Previous Versions**
- v2.0: Removed Live Logs tab, improved table structure, font size increases
- v1.0: Initial professional dashboard redesign

---

**Live Demo:** https://windslab-iot.github.io/windslab-flash/index-production.html  
**GitHub:** https://github.com/windslab-IoT/6TiSCH-Testbed  
**Status:** ✅ Production Ready

