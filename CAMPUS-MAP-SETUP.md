# IIT ISM Campus Map Integration

## Setup Instructions

The WiNDS-Lab testbed uses a real IIT ISM Dhanbad campus map as the background for network visualization.

### Option 1: Use Existing Campus Map from Winds_testbed_site

If you have a campus map image in the `winds_testbed_site` repository:

```bash
# 1. Download the map from your Winds-Lab repository
wget https://raw.githubusercontent.com/Winds-Lab/winds_testbed_site/main/assets/campus-map.png -O campus-map.png

# 2. Place it in the gh-pages directory
cp campus-map.png /home/winds-lab/Downloads/tischlab-demo/gh-pages/

# 3. Commit and push
git add campus-map.png
git commit -m "Add: Real IIT ISM campus map image"
git push origin main
```

### Option 2: Provide Your Own Campus Map

1. Save your IIT ISM campus map as `campus-map.png` (1200x600px recommended)
2. Place in `/home/winds-lab/Downloads/tischlab-demo/gh-pages/`
3. Commit and push

```bash
cp /path/to/your/campus-map.png /home/winds-lab/Downloads/tischlab-demo/gh-pages/
git add campus-map.png
git commit -m "Add: Custom campus map"
git push origin main
```

### Supported Map Filenames

The application will try to load in this order:
- `campus-map.png` ← **Primary (most compatible)**
- `iiit-ism-campus.png`
- `iit-dhanbad-campus.png`
- Remote URLs from GitHub (if available)

### Map Specifications

**Recommended:**
- **Format:** PNG (supports transparency)
- **Size:** 1200x600px or similar aspect ratio
- **Resolution:** 72-150 DPI
- **Color:** Dark theme works best (matches network overlay colors)

### What Gets Overlaid on the Map

Once the campus map is loaded, the network visualization displays:
- **Purple dot + ring:** Border Router (Node 1)
- **Green dots:** Joined sensor nodes
- **Orange dots:** Active nodes during experiment
- **Grey dots:** Offline devices
- **Lines:** Parent-child relationships in the network

### Fallback Behavior

If no campus map image is found, the application displays:
- Stylized campus layout with colored building zones
- Road networks
- Building labels
- Full network overlay works identically

This ensures the testbed is always functional, with or without the real campus map.

### Testing Locally

```bash
# Navigate to gh-pages directory
cd /home/winds-lab/Downloads/tischlab-demo/gh-pages

# Start local server
python3 -m http.server 8000

# Open browser
# http://localhost:8000/index-production.html
# Campus map should appear behind network nodes
```

---

## Map Requirements from Winds-Lab Repository

If using map from `winds_testbed_site`, ensure:
- File is accessible and not behind authentication
- Format is PNG or supported web image format
- Dimensions allow clear visibility of network nodes
- Campus layout is recognizable for reference

---

**Last Updated:** 2026-12-16
