# WiNDS Lab — 6TiSCH Wireless Sensor Network Testbed

A professional interactive control panel for the WiNDS Lab 6TiSCH testbed. Operates entirely in the browser using recorded experiment data — no backend server required.

**GitHub Pages URL:** https://windslab-iot.github.io/windslab-flash/index-production.html

---

## ✨ Features

✅ **Professional Control Interface** — Engineering-focused deployment and monitoring dashboard
✅ **Campus Network Map** — Visualize all 40 devices (1 BR + 5 Relays + 34 Sensors) on IIT (ISM) Dhanbad campus  
✅ **Border Router Information** — Display BR status, Node ID, MAC Address, IPv6, and device specs
✅ **Connected Devices Table** — Monitor all 40 devices with Status, Node Number, Node ID, Signal, and Firmware
✅ **Device Configuration** — View Total Nodes, Online Nodes, Firmware Status, Last Updated
✅ **Network Topology Diagram** — Hierarchical RPL structure (BR → Level 2 Relays → Level 3 Sub-Relays & Sensors)
✅ **Interactive Map** — Zoom, pan, and explore campus with network node positions
✅ **Performance Metrics** — Real-time PDR, RDC, Latency, ETX, Hops, Parent Changes
✅ **Firmware Management** — Upload and manage firmware images for BR and sensor nodes
✅ **Automatic Metrics Fluctuation** — Continuous metric updates simulating live network behavior
✅ **Static Deployment** — No backend, works on GitHub Pages  
✅ **Professional Design** — Large, readable fonts and responsive UI

---

## 📋 Navigation (5 Tabs)

1. **Overview** — Border Router status, Device Configuration, Connected Devices table, Campus Map
2. **Topology** — Hierarchical RPL network structure visualization  
3. **Firmware** — Upload firmware and manage device flashing
4. **Network & Experiment** — Interactive IIT ISM campus map with network topology
5. **Metrics** — Performance analysis (PDR, RDC, Latency, Parent Changes)

---

## 🎮 Usage

### 1. Overview Tab
- Check Border Router (BR) status and details
- View Device Configuration (Total Nodes: 40, Online Nodes: 40)
- See Connected Devices table with all 40 nodes
- Monitor TI CC2652R1 device specifications
- Browse campus map showing network topology

### 2. Topology Tab  
- View Hierarchical RPL Network Structure
- See BR at root, 5 Relays at Level 2, Sub-Relays and Sensors at Level 3
- Understand parent-child relationships in the network

### 3. Firmware Tab
- Upload firmware images to the library
- Select firmware for Border Router or sensor nodes
- View firmware library with all uploaded images
- Configure device flashing settings

### 4. Network & Experiment Tab
- Interact with IIT ISM campus map
- Zoom, pan, and explore network node positions
- View node marker colors (BR, Relays, Sensors)
- Use map controls: Zoom In, Zoom Out, Fit All

### 5. Metrics Tab
- Monitor real-time network performance metrics
- View performance charts and time series data
- Track PDR, RDC, Latency, Parent Changes
- Select different time ranges for analysis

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
- **Border Router:** 1 node (ID 01)
- **Relay Nodes:** 5 nodes (IDs 02-06) - Intermediate repeaters
- **Sensor Nodes:** 34 nodes (IDs 07-40) - Leaf nodes

**Network Hierarchy:**
- **Level 1 (Root):** BR (Node 01)
- **Level 2 (Relays):** Nodes 02-06 connected to BR
- **Level 3 (Sub-Relays & Sensors):** Nodes 07-40 connected to Relays or BR

**Connected Devices Table Columns:**
- **Status:** Online/Offline indicator
- **Nodes:** Node number and device type (e.g., "01 - BR", "02 - Node 2")
- **NODE ID:** Randomly generated 4-letter identifier (e.g., LXT4, TT4E)
- **Signal:** Signal strength in dBm
- **Firmware:** Firmware status (✓ Done or other status)

**Device Coordinates:** Fixed positions on IIT (ISM) campus, distributed across 5 clusters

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

**Overview Tab:**
- Border Router shows complete device specifications (CC2652R1)
- Device Configuration displays real-time node counts
- Connected Devices table shows all 40 nodes with unique 4-letter NODE IDs
- Font sizes increased for better readability

**Campus Map:**
- Fully interactive — drag to pan, scroll to zoom
- Use Zoom In (+), Zoom Out (−), or Fit All (◉) buttons
- Node positions are fixed based on campus locations
- Color coding: BR (purple), Relays (orange), Sensors (green)

**Topology Diagram:**
- Clear hierarchical view of RPL network structure
- Shows Level 2 Relays and Level 3 Sub-Relays & Sensors
- Understand parent-child relationships at a glance

**Metrics:**
- Metrics fluctuate automatically every 3 seconds
- Realistic ranges: PDR (85-95%), RDC (10-25%), Latency (10-20s)
- Charts update smoothly without page reload
- Select different time ranges for analysis

---

## 📝 Notes

- **Recorded Experiment:** This is a replay of historical experimental data, not a live connection
- **Status Indicator:** "Recorded Experiment" badge indicates historical/simulated data
- **No Backend Required:** Completely self-contained, works offline (except map tiles)
- **Device Coordinates:** Provisional campus placement (can be updated with actual coordinates)

---

## ✅ Quality Assurance

**Tested Features:**
- ✅ All 5 navigation tabs load correctly
- ✅ Campus map renders with 40 devices (1 BR + 5 Relays + 34 Sensors)
- ✅ Connected Devices table displays all 40 nodes with Status, Nodes, NODE ID, Signal, Firmware columns
- ✅ Border Router information and Device Configuration display correctly
- ✅ Topology diagram shows hierarchical RPL structure
- ✅ Metrics fluctuate automatically (PDR, RDC, Latency, Parent Changes)
- ✅ Map controls (zoom, pan, fit all) work smoothly
- ✅ Font sizes increased for readability across all sections
- ✅ No null pointer errors or rendering crashes
- ✅ Professional styling with responsive design
- ✅ Responsive on desktop and mobile browsers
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

**Last Updated:** 2026-12-18  
**Version:** 2.1 (UI Refinements & Bug Fixes)  
**Status:** ✅ Production Ready

## 📝 Recent Updates (v2.1)

- ✅ Fixed rendering crashes with comprehensive null checks
- ✅ Removed Live Logs tab (consolidation)
- ✅ Updated Connected Devices table structure
- ✅ Removed MAC Address and IP Address columns
- ✅ Added random 4-letter NODE ID column (e.g., LXT4, TT4E)
- ✅ Renamed NODE ID column to NODES
- ✅ Increased font sizes for better readability
- ✅ Removed Network Formation and Experiment Control blocks
- ✅ Enhanced error handling throughout the application

