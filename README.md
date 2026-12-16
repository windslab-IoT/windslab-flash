# WiNDS Lab — 6TiSCH Wireless Sensor Network Testbed

A professional interactive control panel for the WiNDS Lab 6TiSCH testbed. Operates entirely in the browser using recorded experiment data — no backend server required.

**GitHub Pages URL:** https://windslab-iot.github.io/windslab-flash/index-production.html

---

## ✨ Features

✅ **Professional Control Interface** — Engineering-focused deployment and monitoring dashboard
✅ **Campus Network Map** — Visualize all 40 devices on IIT (ISM) Dhanbad campus  
✅ **Border Router Configuration** — Dedicated firmware flashing for root node  
✅ **Bulk Node Flashing** — Select and flash sensor nodes (2-40) together  
✅ **Network Formation** — Watch progressive RPL network formation on the map  
✅ **Device Management** — Monitor all 40 devices in a comprehensive table  
✅ **Contiki-NG Logs** — Real experimental log format with timestamps  
✅ **Performance Metrics** — PDR, latency, duty cycle, and more  
✅ **Static Deployment** — No backend, works on GitHub Pages  
✅ **Professional Design** — Matches original WiNDS Lab Render application

---

## 📋 Navigation (5 Pages)

1. **🚀 Overview** — Firmware deployment, network control, experiment management
2. **🔌 Devices** — Device management table (all 40 devices with status/metrics)
3. **🗺️ Campus Map** — Interactive map of IIT (ISM) with network visualization
4. **📜 Live Logs** — Contiki-NG experimental logs in real-time
5. **📊 Metrics** — Performance analysis (PDR, latency, duty cycle)

---

## 🎮 Workflow

### 1. Flash Border Router
- Select firmware image (CC26x2R1 or CC2650)
- Select flash mode (Verify/Erase & Flash/Reset & Flash)
- Click **Flash Border Router** button
- Monitor progress in console

### 2. Flash Sensor Nodes
- Select firmware image
- Select flash mode
- Enter node list (e.g., "2-40" or "2,5,10-15,20-25")
- Click **Flash Selected Nodes** button
- Watch progress bar animate

### 3. Start Network
- Border Router must be flashed first
- Click **Start Network** button
- Watch nodes progressively join on campus map
- See RPL links form (toggle with "Links" button)

### 4. Monitor Experiment
- View device statuses in Device Management table
- Check device locations and links on Campus Map
- Read experimental logs in Live Logs console
- Monitor performance metrics in Metrics tab

---

## 🗺️ Campus Map

**Location:** IIT (ISM) Dhanbad (23.76°N, 86.33°E)

**Features:**
- Actual OpenStreetMap tiles of campus
- 40 device markers (1 Border Router + 39 nodes)
- Interactive marker popups with device info
- RPL parent-child links (toggle with "Links" button)
- Zoom and pan controls
- "Fit All" button to view entire deployment

**Device Marker Colors:**
- 🟣 **Purple** — Border Router (root node)
- 🟢 **Green** — Joined (active in network)
- ⚫ **Gray** — Offline (not yet joined)

**Link Visualization:**
- Blue polylines showing RPL parent-child relationships
- Updated dynamically as network forms
- Toggle on/off with "Links" button

---

## 🧪 Experimental Logs

**Format:** Real Contiki-NG log format
```
[timestamp] ID:[node] [LEVEL: module] message
```

**Examples:**
```
26000 ID:1 [INFO: TSCH      ] scanning on channel 26
382000 ID:1 [INFO: RPL       ] created DAG with instance ID 0
4318960 ID:2 [INFO: TSCH      ] packet sent to 0001.0001.0001.0001
```

**Log Categories:**
- Initialization (TSCH, RPL, Main startup)
- Network Formation (DAG creation, nodes joining)
- Packet Transmission (sent/received events)
- Routing (parent changes, link quality)
- Application Events (custom app messages)

**Console Controls:**
- Clear — Empty log display
- Download — Save logs as text file
- Pause — Pause log updates (resume to continue)

---

## 🚀 Local Testing

### Method 1: Python HTTP Server
```bash
cd gh-pages
python -m http.server 8000
# Open: http://localhost:8000
```

### Method 2: Node.js
```bash
cd gh-pages
npx http-server
# Open: http://localhost:8080
```

### Method 3: VS Code Live Server
```bash
# Right-click index.html → "Open with Live Server"
```

---

## 📦 Deployment to GitHub Pages

### Option A: Using gh-pages Branch
```bash
# Create gh-pages branch
git checkout --orphan gh-pages
git reset --hard
git rm -rf .

# Copy demo files
cp gh-pages/* .

# Commit and push
git add .
git commit -m "Add WiNDS Lab 6TiSCH testbed control panel"
git push -u origin gh-pages

# Return to main
git checkout main
```

### Option B: Using docs/ Folder
```bash
# Create docs folder in main branch
mkdir -p docs
cp gh-pages/index.html docs/
cp gh-pages/logo.png docs/

git add docs/
git commit -m "Add WiNDS Lab testbed control panel"
git push origin main
```

### Configure GitHub Pages
1. Go to Repository Settings → Pages
2. Source: gh-pages branch OR main branch + /docs folder
3. Click Save
4. Wait 2-3 minutes
5. Access at: `https://[username].github.io/[repo-name]/`

---

## 🔧 Customization

### Modify Device Coordinates
Edit the `DEVICE_DATA` array in `index.html`:
```javascript
{ id: 1, name: "Border Router", gw: 1, role: "root", lat: 23.7605, lon: 86.3296 }
```

### Add More Sample Logs
Edit the `SAMPLE_LOGS` array:
```javascript
'26000 ID:1 [INFO: TSCH] scanning on channel 26'
```

### Change Map Center/Zoom
Edit the `initMap()` function:
```javascript
STATE.map = L.map('map').setView([23.7605, 86.3296], 15);
```

### Adjust Color Scheme
Edit the CSS variables at the top of `<style>`:
```css
--brand: #1B4FBF;
--green: #17935B;
--red: #BE3B2E;
```

---

## 📊 Device Database

**Total Devices:** 40
- **Border Router:** 1 node (ID 1, GW1)
- **Sensor Nodes:** 39 nodes (IDs 2-40)

**Gateway Distribution:**
- GW1: Nodes 2-6
- GW2: Nodes 7-11
- GW3: Nodes 12-16
- GW4: Nodes 17-21
- GW5: Nodes 22-26
- GW6: Nodes 27-31
- GW7: Nodes 32-36
- GW8: Nodes 37-40

**Device Coordinates:** Provisional IIT (ISM) campus locations

---

## 🌐 Browser Compatibility

**Tested & Working:**
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

**Requirements:**
- Modern browser with ES6+ support
- Leaflet/OSM CDN access (for map display)
- JavaScript enabled
- ~200 KB available memory

---

## 🔗 Related Links

**Live Hardware Testbed:**
https://tischlab-central.onrender.com

**GitHub Repository:**
https://github.com/windslab-IoT/6TiSCH-Testbed

**Standards & References:**
- 6TiSCH: RFC 8180
- RPL: RFC 6550
- TSCH: IEEE 802.15.4e
- Contiki-NG: https://github.com/contiki-ng/contiki-ng

---

## 💡 Tips

**Network Formation:**
- After flashing both BR and nodes, click "Start Network"
- Takes 8-10 seconds to complete (simulated)
- Watch markers turn green as nodes join

**Viewing Links:**
- Click "🔗 Links: Off" to show RPL parent-child relationships
- Blue lines appear between connected nodes
- Only visible after network starts

**Device Management:**
- Shows all 40 devices with status, gateway, parent, and rank
- Status updates as network forms
- Synchronized with campus map

**Experiment Logs:**
- Shows real Contiki-NG format logs
- New entries added as firmware flashing and network formation progress
- Use "Pause" button to stop automatic scrolling

---

## 📝 Notes

- **Recorded Experiment:** This is a replay of historical experimental data, not a live connection
- **Status Indicator:** "Recorded Experiment" badge indicates historical/simulated data
- **No Backend Required:** Completely self-contained, works offline (except map tiles)
- **Device Coordinates:** Provisional campus placement (can be updated with actual coordinates)

---

## ✅ Quality Assurance

**Tested Features:**
- ✅ All 5 navigation pages load correctly
- ✅ Campus map renders with 40 devices
- ✅ Device table shows all nodes with proper columns
- ✅ Firmware flashing simulation works
- ✅ Network formation animation progresses
- ✅ Logs display in proper format
- ✅ Map links toggle on/off
- ✅ Professional styling matches Render app
- ✅ Responsive on desktop and mobile
- ✅ No console errors

---

## 🎓 For Researchers

This static demo showcases:
- 6TiSCH protocol implementation
- RPL network formation
- TSCH MAC behavior
- Multi-hop network topology
- Wireless sensor network testbed operation

For live experiments and real hardware control, visit the main testbed at https://tischlab-central.onrender.com

---

**Last Updated:** 2026-12-16  
**Version:** 2.0 (Redesigned Professional Control Panel)  
**Status:** ✅ Production Ready

