# WiNDS-Lab Campus Map Implementation Guide

## Objective
Replace the canvas-based map with a proper SVG-based implementation that:
- Uses the original `map-dark.svg` as vector background (sharp at all zoom levels)
- Places all 40 CC2652R1 devices at fixed coordinates within SVG viewBox (0 0 1600 1400)
- Renders routing links as SVG `<line>` elements within the same coordinate system
- Supports smooth zoom (0.5x to 8x) and pan with constraining
- Keeps the entire topology within container boundaries
- Maintains readability and alignment at every zoom level

## Key Changes Required

### 1. HTML Structure (Replace Canvas with SVG Container)

**Location**: Network & Experiment tab, Campus Map section (line ~944)

**Current**:
```html
<canvas id="networkMap" width="1200" height="600" style="..."></canvas>
```

**Replace with**:
```html
<div id="mapContainer" style="width: 100%; height: 600px; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: #0a0e1a;">
  <svg id="networkMap" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1400" style="width: 100%; height: 100%; display: block;">
    <!-- Map SVG will load here via JavaScript -->
  </svg>
  <div id="mapControls" style="position: absolute; top: 12px; left: 12px; display: flex; gap: 8px; z-index: 100;">
    <button class="map-control-btn" onclick="app.map.zoomIn()" title="Zoom In" style="background: #1B4FBF; color: white; border: none;">+</button>
    <button class="map-control-btn" onclick="app.map.zoomOut()" title="Zoom Out" style="background: #7B2CBF; color: white; border: none;">-</button>
    <button class="map-control-btn" onclick="app.map.fitAll()" title="Fit All" style="background: #17935B; color: white; border: none;">◉</button>
  </div>
</div>
```

### 2. JavaScript Integration

**Load the map SVG and topology renderer**:

```javascript
// In initialization (after devices are created):
async function initializeMap() {
    const svg = document.getElementById('networkMap');
    
    // Load map SVG content
    try {
        const response = await fetch('map-dark.svg');
        const svgContent = await response.text();
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgContent, 'image/svg+xml');
        
        // Insert SVG content into the container
        const mapGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        mapGroup.setAttribute('id', 'map-background');
        mapGroup.innerHTML = svgDoc.documentElement.innerHTML;
        svg.insertBefore(mapGroup, svg.firstChild);
    } catch (err) {
        console.error('Failed to load map SVG:', err);
    }
    
    // Initialize topology renderer
    this.map = new TopologyRenderer('networkMap', this.appState);
    this.map.render();
}
```

### 3. Device Coordinates (SVG ViewBox Space)

All 40 devices have fixed positions in the 1600×1400 viewBox coordinate system:

```
Device 1 (BR):        x: 800,   y: 700    (center)
Device 2 (Relay):     x: 450,   y: 300    (NW)
Device 3 (Relay):     x: 700,   y: 250    (N)
Device 4 (Relay):     x: 1000,  y: 300    (NE)
Device 5 (Relay):     x: 400,   y: 950    (SW)
Device 6 (Relay):     x: 1200,  y: 1000   (SE)

Devices 7-40:         Sub-relays and sensors distributed within relay clusters
```

See `js/topology-renderer.js` for complete coordinate map.

### 4. Zoom and Pan Constraints

- **Min Zoom**: 0.5× (see entire campus)
- **Max Zoom**: 8× (device details readable)
- **Pan Constraints**: Campus cannot disappear more than 20% off-screen
- **Smooth Updates**: Zoom/pan state preserved during network updates

### 5. Rendering Layers (SVG Groups)

```
SVG Structure:
├── <g id="map-background">     (map.svg content)
├── <g id="links-group">         (routing links, behind nodes)
└── <g id="nodes-group">         (device markers, labels, ETX values)
```

### 6. Device Marker Sizing

| Node Type | Radius | Color | Border | Label Font |
|-----------|--------|-------|--------|-----------|
| BR (1)    | 12px   | Purple (#7B2CBF) | 2.5px | Bold 10px |
| Relay (2-6, sub) | 9px | Orange (#FF9800) | 2px | Bold 10px |
| Sensor    | 5px    | Green (#17935B) | 1px | Regular 8px |

### 7. Routing Links

**BR to Relays (Level 1→2)**:
- Color: Orange (#FF9800)
- Width: 2.5px
- Opacity: 0.6

**Relays to Children (Level 2→3+)**:
- Color: Green (#4CAF50)
- Width: 1.5px
- Opacity: 0.6

Links only render when both parent and child nodes are `joined`.

### 8. Event Handling

- **Mouse wheel**: Zoom centered on cursor
- **Drag**: Pan by dragging (constrained to bounds)
- **Click on device marker**: Opens device info panel
- **Control buttons**: Manual zoom in/out and fit-all

### 9. Testing Checklist

**Before deployment**:

- [ ] Map loads at 1× zoom: entire campus visible, sharp text
- [ ] Zoom to 2×: routing links and ETX labels still readable
- [ ] Zoom to 4×: individual device nodes clearly visible
- [ ] Zoom to 8×: maximum detail without blur
- [ ] All 40 devices remain at fixed coordinates across zoom levels
- [ ] Panning works smoothly without map leaving viewport
- [ ] Fit All button returns to 1× zoom with original pan
- [ ] Clicking device marker opens corresponding device panel
- [ ] Network formation preserves map position
- [ ] Experiment start/stop doesn't re-position devices
- [ ] BR selection change doesn't move devices
- [ ] Routing links connect correct parent-child pairs
- [ ] ETX values display below each device
- [ ] No artifacts, no white space outside map boundaries

### 10. Files Involved

1. **js/topology-renderer.js** (created) ✓
   - `TopologyRenderer` class with all zoom/pan/rendering logic

2. **map-dark.svg** (exists locally)
   - IIT ISM campus map with 1600×1400 viewBox

3. **index-production.html**
   - Replace canvas with SVG container
   - Load map SVG asynchronously
   - Initialize TopologyRenderer in `initializeMap()`

### 11. Coordinate System

All coordinates are in **SVG viewBox units** (0-1600 × 0-1400):
- No pixel conversion needed
- Zoom/pan transforms applied to entire SVG groups
- Devices stay at exact same coordinates regardless of zoom

## Implementation Status

✅ **topology-renderer.js** - Complete
- Full zoom/pan implementation
- Device coordinates defined
- Link rendering logic
- All 40 device positions mapped

🔧 **HTML Updates** - Needed
- Replace canvas with SVG container
- Load map.svg dynamically
- Initialize TopologyRenderer

✅ **Device Coordinates** - Set
- BR at center
- 5 relays distributed around campus
- 34 sensors in relay clusters

---

**Last Updated**: 2026-12-17
**Status**: Ready for HTML integration
