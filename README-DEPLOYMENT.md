# WiNDS-Lab 6TiSCH Testbed Platform — Deployment Guide

## Quick Start (Local Testing)

### Option 1: Python HTTP Server (Recommended)
```bash
cd /path/to/winds-lab-testbed
python3 -m http.server 8000
```
Then open: **http://localhost:8000/index-production.html**

### Option 2: Live Server (VS Code)
Install "Live Server" extension, right-click `index-production.html` → "Open with Live Server"

---

## GitHub Pages Deployment

### Why Deploy to GitHub Pages?

The application works **perfectly on localhost**, but GitHub Pages deployment is recommended for:

- **Persistent testing** across sessions
- **Share live link** with team members
- **No local server required** for collaborators
- **Static hosting** (no backend needed)
- **Free & automatic** via git

### Does the Map Require GitHub Pages?

**NO.** The canvas map works on:
- ✅ Localhost (Python, Node, any HTTP server)
- ✅ GitHub Pages
- ✅ Any static hosting (Netlify, Vercel, AWS S3, etc.)

**Issue fixed:** Canvas now auto-sizes to container on load/resize.

---

## Deploy to GitHub Pages (3 Steps)

### 1. Create GitHub Repository

```bash
git remote add origin https://github.com/YOUR-USERNAME/winds-lab-testbed.git
git branch -M main
git push -u origin main
```

### 2. Enable GitHub Pages

In repository settings:
- **Settings** → **Pages**
- **Source:** Deploy from branch
- **Branch:** `main` → folder `/root` or `/gh-pages`
- **Save**

### 3. Access Live Application

Your site will be available at:
```
https://YOUR-USERNAME.github.io/winds-lab-testbed/index-production.html
```

---

## Features Included

### Default Firmware
- ✅ **contiki-br.elf** (128 KB) — Border Router
- ✅ **contiki-node.elf** (112 KB) — Sensor Nodes
- Pre-loaded in firmware library (no upload needed)

### Log Generation & Export

#### Contiki-NG Format Log
- **Format:** `[timestamp] node_id: TX/RX/RADIO events`
- **Metrics:** TX count, RX count, radio on-time (ms), RDC (%)
- **Download:** "Download Contiki Log (ELF)" button in Live Logs tab

#### Example Log Output
```
# Node 2: TX=15 RX=42 RadioOnTime=1234ms RDC=2.05%
# Node 3: TX=18 RX=48 RadioOnTime=1456ms RDC=2.43%

[00:00:01.234] Node 2: TX seqno=1
[00:00:01.456] Node 3: RX from=2 rssi=-65
[00:00:01.567] Node 2: Packet delivered (3 hops, latency=333ms)

# Summary Statistics:
# Total TX: 456
# Total RX: 2340
# Total Radio On Time: 123456ms
# Network Metric: PDR=94.2%, RDC=1.8%
```

### Real-time Metrics

| Metric | Tracks | Export |
|--------|--------|--------|
| **PDR** | Packet Delivery Ratio | CSV, JSON |
| **RDC** | Radio Duty Cycle | CSV, JSON |
| **Latency** | End-to-End Delay | CSV, JSON |
| **Parent Changes** | Network Stability | CSV, JSON |

---

## File Structure

```
gh-pages/
├── index-production.html      ← Main application (all-in-one)
├── js/
│   └── network-engine.js      ← Standalone network module
├── README-DEPLOYMENT.md        ← This file
└── (other files)
```

---

## Troubleshooting

### Map Not Visible?
- **Solution:** Reload page (F5)
- **Why:** Canvas resizes on first render
- **Fixed:** Auto-resize added to constructor

### Canvas Blank After Network Start?
- **Normal behavior:** Devices render as colored dots
- **Purple dot:** Border Router
- **Green dots:** Joined nodes
- **Grey dots:** Offline nodes

### Firmware Not Loading?
- **Default:** Firmware pre-loaded on startup
- **Custom:** Upload .bin/.elf files in Firmware tab
- **Export:** Download logs after experiment

### Export Buttons Not Working?
- Requires active experiment (start network + experiment)
- Logs auto-generate during simulation
- Download available after experiment completes

---

## Performance Notes

- **40 devices** × network formation = ~10 seconds
- **Experiment loop** = configurable 10-600 seconds
- **Metrics calculation** = real-time during experiment
- **Canvas rendering** = 60 FPS (browser optimized)

---

## Development

### Add Custom Firmware
1. Click Firmware tab
2. Upload .elf or .bin file
3. Set Role (generic/collector/relay)
4. SHA-256 hash auto-calculated
5. Available in firmware library

### Extend Network Engine
1. Edit `js/network-engine.js`
2. Modify `CONFIG` parameters:
   - `COMMUNICATION_RANGE`: Link distance
   - `DEFAULT_ETX`: Minimum link quality
   - `PARENT_SWITCH_THRESHOLD`: Hysteresis %

### Add New Tabs
In HTML nav section:
```html
<button class="nav-btn" data-tab="new-tab">New Tab</button>

<section id="new-tab" class="section">
    <!-- Content -->
</section>
```

---

## Browser Compatibility

| Browser | Status | Notes |
|---------|--------|-------|
| Chrome/Edge | ✅ Full | Recommended |
| Firefox | ✅ Full | Excellent |
| Safari | ✅ Full | macOS/iOS |
| Mobile | ✅ Responsive | Tablet optimized |

---

## Support

For issues:
1. Check console logs (F12)
2. Verify network is formed (Campus Network tab)
3. Ensure firmware is flashed (Device Management)
4. Try reset + restart experiment
5. File issue on GitHub

---

**Deployment Status:** Ready for production ✅

**Last Updated:** 2026-12-16
