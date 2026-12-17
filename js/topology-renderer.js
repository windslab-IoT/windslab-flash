/**
 * WiNDS-Lab Topology Renderer
 * SVG-based campus map with integrated network topology visualization
 * Uses fixed device coordinates within SVG viewBox (0 0 1600 1400)
 */

class TopologyRenderer {
    constructor(svgId, appState) {
        this.svg = document.getElementById(svgId);
        this.appState = appState;
        this.container = this.svg.parentElement;

        // SVG viewBox coordinates
        this.viewBoxWidth = 1600;
        this.viewBoxHeight = 1400;

        // Zoom and pan state
        this.zoom = 1;
        this.panX = 0;
        this.panY = 0;
        this.minZoom = 0.8;  // Don't zoom out too much (avoid excessive blank space)
        this.maxZoom = 6;    // Reasonable detail level, avoid empty areas

        // Device positions in SVG viewBox coordinates (0-1600, 0-1400)
        this.deviceCoordinates = this.initializeDeviceCoordinates();

        // SVG groups for layering
        this.setup();
        this.attachEventListeners();
    }

    initializeDeviceCoordinates() {
        // Map 40 devices to fixed positions within campus (normalized to viewBox)
        const coords = {};

        // BR (Node 1) - Center of campus
        coords[1] = { x: 800, y: 700, role: 'br' };

        // Level 2: 5 Relays distributed around campus
        coords[2] = { x: 450, y: 300, role: 'relay' };   // NW
        coords[3] = { x: 700, y: 250, role: 'relay' };   // N
        coords[4] = { x: 1000, y: 300, role: 'relay' };  // NE
        coords[5] = { x: 400, y: 950, role: 'relay' };   // SW
        coords[6] = { x: 1200, y: 1000, role: 'relay' }; // SE

        // Level 3: Sub-relays and leaves for Relay 1 (nodes 7-13)
        coords[7] = { x: 350, y: 400, role: 'relay' };
        coords[8] = { x: 450, y: 500, role: 'relay' };
        coords[9] = { x: 300, y: 450, role: 'sensor' };
        coords[10] = { x: 400, y: 550, role: 'sensor' };
        coords[11] = { x: 500, y: 350, role: 'sensor' };
        coords[12] = { x: 550, y: 400, role: 'sensor' };
        coords[13] = { x: 350, y: 300, role: 'sensor' };

        // Level 3: Sub-relays and leaves for Relay 2 (nodes 14-20)
        coords[14] = { x: 650, y: 150, role: 'relay' };
        coords[15] = { x: 750, y: 150, role: 'relay' };
        coords[16] = { x: 600, y: 100, role: 'sensor' };
        coords[17] = { x: 700, y: 100, role: 'sensor' };
        coords[18] = { x: 800, y: 200, role: 'sensor' };
        coords[19] = { x: 650, y: 300, role: 'sensor' };
        coords[20] = { x: 750, y: 300, role: 'sensor' };

        // Level 3: Sub-relays and leaves for Relay 3 (nodes 21-27)
        coords[21] = { x: 950, y: 150, role: 'relay' };
        coords[22] = { x: 1050, y: 150, role: 'relay' };
        coords[23] = { x: 900, y: 100, role: 'sensor' };
        coords[24] = { x: 1000, y: 100, role: 'sensor' };
        coords[25] = { x: 1150, y: 150, role: 'sensor' };
        coords[26] = { x: 950, y: 350, role: 'sensor' };
        coords[27] = { x: 1050, y: 350, role: 'sensor' };

        // Level 3: Sub-relays and leaves for Relay 4 (nodes 28-34)
        coords[28] = { x: 300, y: 1050, role: 'relay' };
        coords[29] = { x: 400, y: 1050, role: 'relay' };
        coords[30] = { x: 250, y: 1100, role: 'sensor' };
        coords[31] = { x: 350, y: 1100, role: 'sensor' };
        coords[32] = { x: 150, y: 900, role: 'sensor' };
        coords[33] = { x: 500, y: 900, role: 'sensor' };
        coords[34] = { x: 300, y: 1150, role: 'sensor' };

        // Level 3: Sub-relays and leaves for Relay 5 (nodes 35-40)
        coords[35] = { x: 1150, y: 1100, role: 'relay' };
        coords[36] = { x: 1250, y: 1100, role: 'relay' };
        coords[37] = { x: 1100, y: 1150, role: 'sensor' };
        coords[38] = { x: 1200, y: 1150, role: 'sensor' };
        coords[39] = { x: 1300, y: 950, role: 'sensor' };
        coords[40] = { x: 1200, y: 850, role: 'sensor' };

        return coords;
    }

    setup() {
        // Create SVG groups for layers
        const svg = this.svg;

        // Links layer (drawn first, behind nodes)
        this.linksGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        this.linksGroup.setAttribute('id', 'links-group');
        this.linksGroup.style.willChange = 'transform';
        svg.appendChild(this.linksGroup);

        // Nodes layer
        this.nodesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        this.nodesGroup.setAttribute('id', 'nodes-group');
        this.nodesGroup.style.willChange = 'transform';
        svg.appendChild(this.nodesGroup);

        // Optimize SVG rendering
        svg.style.backfaceVisibility = 'hidden';
        svg.style.perspective = '1000px';
        svg.style.cursor = 'grab';

        // Add zoom indicator
        this.createZoomIndicator();

        // Set viewport to match campus
        this.updateViewport();

        // Initial state: Fixed zoom showing campus detail like reference implementation
        // Start at 2.5x zoom to show building labels and network relays clearly
        this.defaultZoom = 2.5;
        this.defaultPanX = -400;
        this.defaultPanY = -200;

        this.zoom = this.defaultZoom;
        this.panX = this.defaultPanX;
        this.panY = this.defaultPanY;
        this.updateTransform();
    }

    createZoomIndicator() {
        const container = this.svg.parentElement;
        if (document.getElementById('zoom-indicator')) return;

        const indicator = document.createElement('div');
        indicator.id = 'zoom-indicator';
        indicator.style.cssText = `
            position: absolute;
            bottom: 12px;
            right: 12px;
            background: rgba(27, 79, 191, 0.9);
            color: white;
            padding: 6px 12px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
            z-index: 10;
            pointer-events: none;
        `;
        indicator.textContent = '100%';
        container.style.position = 'relative';
        container.appendChild(indicator);
        this.zoomIndicator = indicator;
    }

    attachEventListeners() {
        // Wheel zoom
        this.svg.addEventListener('wheel', (e) => {
            e.preventDefault();
            const factor = e.deltaY > 0 ? 0.85 : 1.15;
            this.smoothZoomTo(this.zoom * factor, e.clientX, e.clientY);
        }, { passive: false });

        // Pointer-based drag (matches reference implementation)
        const DRAG_SLOP = 4;
        let pressing = false;
        let dragging = false;
        let pointerId = null;
        let lastX = 0, lastY = 0;

        this.svg.addEventListener('pointerdown', (e) => {
            pressing = true;
            dragging = false;
            pointerId = e.pointerId;
            lastX = e.clientX;
            lastY = e.clientY;
            this.svg.style.cursor = 'grab';
        });

        this.svg.addEventListener('pointermove', (e) => {
            if (!pressing) return;

            // Check drag threshold
            if (!dragging) {
                const dx = Math.abs(e.clientX - lastX);
                const dy = Math.abs(e.clientY - lastY);
                if (dx + dy < DRAG_SLOP) return;

                dragging = true;
                this.svg.style.cursor = 'grabbing';
                this.svg.classList.add('dragging');
                try {
                    this.svg.setPointerCapture(pointerId);
                } catch (_) {}
            }

            // Simple pan in SVG coordinates
            const dx = (e.clientX - lastX) / this.zoom;
            const dy = (e.clientY - lastY) / this.zoom;

            this.panX += dx;
            this.panY += dy;

            lastX = e.clientX;
            lastY = e.clientY;

            this.constrainPan();
            this.updateTransform();
        });

        const endDrag = (e) => {
            if (!pressing) return;
            pressing = false;
            dragging = false;
            pointerId = null;
            this.svg.style.cursor = 'grab';
            this.svg.classList.remove('dragging');
        };

        this.svg.addEventListener('pointerup', endDrag);
        this.svg.addEventListener('pointercancel', endDrag);

        // Clicking on device markers
        this.svg.addEventListener('click', (e) => {
            if (e.target.dataset.deviceId) {
                const deviceId = parseInt(e.target.dataset.deviceId);
                // Trigger device panel opening in main app
                if (window.app) {
                    window.app.showDevicePanel(deviceId);
                }
            }
        });
    }

    updateViewport() {
        // Set SVG viewBox to match campus
        this.svg.setAttribute('viewBox', `0 0 ${this.viewBoxWidth} ${this.viewBoxHeight}`);
        this.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    }

    zoomTo(newZoom, clientX, clientY) {
        const rect = this.svg.getBoundingClientRect();
        const svgX = (clientX - rect.left) / rect.width * this.viewBoxWidth;
        const svgY = (clientY - rect.top) / rect.height * this.viewBoxHeight;

        // Clamp zoom
        newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, newZoom));

        // Calculate new pan to keep cursor point constant
        this.panX = svgX - (svgX - this.panX) * (newZoom / this.zoom);
        this.panY = svgY - (svgY - this.panY) * (newZoom / this.zoom);

        this.zoom = newZoom;
        this.constrainPan();
        this.updateTransform();
    }

    pan(x, y) {
        this.panX = x;
        this.panY = y;
        this.constrainPan();
        this.updateTransform();
    }

    constrainPan() {
        // Allow panning when zoomed in, center when zoomed out
        // Using positive pan values in translate(panX, panY)
        const viewportWidth = this.viewBoxWidth / this.zoom;
        const viewportHeight = this.viewBoxHeight / this.zoom;

        // Calculate how much the map extends beyond viewport
        const panRangeX = this.viewBoxWidth - viewportWidth;
        const panRangeY = this.viewBoxHeight - viewportHeight;

        // If map fits in viewport, center it; otherwise allow panning
        if (panRangeX <= 0) {
            // Map fits horizontally, center it (negative translate pushes right)
            this.panX = panRangeX / 2;
        } else {
            // Map is wider than viewport, allow panning (0 to panRangeX)
            this.panX = Math.max(0, Math.min(this.panX, panRangeX));
        }

        if (panRangeY <= 0) {
            // Map fits vertically, center it (negative translate pushes down)
            this.panY = panRangeY / 2;
        } else {
            // Map is taller than viewport, allow panning (0 to panRangeY)
            this.panY = Math.max(0, Math.min(this.panY, panRangeY));
        }
    }

    updateTransform() {
        // Apply transform to all groups (map, links, nodes)
        // Use positive pan values in transform (like reference implementation)
        const transform = `translate(${this.panX}, ${this.panY}) scale(${this.zoom})`;
        const mapGroup = document.getElementById('map-background');
        if (mapGroup) {
            mapGroup.setAttribute('transform', transform);
        }
        this.linksGroup.setAttribute('transform', transform);
        this.nodesGroup.setAttribute('transform', transform);

        // Update zoom indicator
        if (this.zoomIndicator) {
            const percent = Math.round(this.zoom * 100);
            this.zoomIndicator.textContent = percent + '%';
        }
    }

    render() {
        this.renderLinks();
        this.renderNodes();
    }

    renderLinks() {
        this.linksGroup.innerHTML = '';

        const parentChildMap = {
            1: [2, 3, 4, 5, 6],
            2: [7, 8, 11, 12, 13],
            3: [14, 15, 18, 19, 20],
            4: [21, 22, 25, 26, 27],
            5: [28, 29, 32, 33, 34],
            6: [35, 36, 39, 40],
            7: [9],
            8: [10],
            14: [16],
            15: [17],
            21: [23],
            22: [24],
            28: [30],
            29: [31],
            35: [37],
            36: [38]
        };

        Object.entries(parentChildMap).forEach(([parentId, childIds]) => {
            const parentDevice = this.appState.devices.get(parseInt(parentId));
            if (!parentDevice || !parentDevice.joined) return;

            const parentCoord = this.deviceCoordinates[parentId];

            childIds.forEach(childId => {
                const childDevice = this.appState.devices.get(childId);
                if (!childDevice || !childDevice.joined) return;

                const childCoord = this.deviceCoordinates[childId];

                // Draw line
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', parentCoord.x);
                line.setAttribute('y1', parentCoord.y);
                line.setAttribute('x2', childCoord.x);
                line.setAttribute('y2', childCoord.y);

                // Color based on link type
                if (parseInt(parentId) === 1) {
                    line.setAttribute('stroke', '#FF9800'); // BR to relays
                    line.setAttribute('stroke-width', '2.5');
                } else {
                    line.setAttribute('stroke', '#4CAF50'); // Relay to children
                    line.setAttribute('stroke-width', '1.5');
                }

                line.setAttribute('opacity', '0.6');
                this.linksGroup.appendChild(line);
            });
        });
    }

    renderNodes() {
        this.nodesGroup.innerHTML = '';

        this.appState.devices.forEach((device) => {
            const coord = this.deviceCoordinates[device.id];
            if (!coord) return;

            let radius = 8;
            let color = '#999';
            let borderWidth = 1;
            let borderColor = '#666';

            if (device.id === 1) {
                radius = 12;
                color = '#7B2CBF';
                borderColor = '#5B1FA0';
                borderWidth = 2.5;
            } else if (device.role === 'relay') {
                radius = 9;
                color = device.joined ? '#FF9800' : '#FFC107';
                borderColor = '#E67E22';
                borderWidth = 2;
            } else {
                radius = 5;
                if (this.appState.experimentState === 'running' && device.joined && device.generated > 0) {
                    color = '#FFA500';
                } else if (device.joined) {
                    color = '#17935B';
                } else {
                    color = '#CCC';
                }
                borderColor = color;
            }

            // Draw circle
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', coord.x);
            circle.setAttribute('cy', coord.y);
            circle.setAttribute('r', radius);
            circle.setAttribute('fill', color);
            circle.setAttribute('stroke', borderColor);
            circle.setAttribute('stroke-width', borderWidth);
            circle.setAttribute('data-device-id', device.id);
            circle.style.cursor = 'pointer';
            this.nodesGroup.appendChild(circle);

            // Draw label
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', coord.x);
            text.setAttribute('y', coord.y);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('dy', '0.3em');
            text.setAttribute('font-weight', device.id <= 6 ? 'bold' : 'normal');
            text.setAttribute('font-size', device.id <= 6 ? '10px' : '8px');
            text.setAttribute('fill', 'white');
            text.setAttribute('pointer-events', 'none');
            text.textContent = device.nodeId;
            this.nodesGroup.appendChild(text);

            // Draw ETX below node
            const etxText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            etxText.setAttribute('x', coord.x);
            etxText.setAttribute('y', coord.y + radius + 15);
            etxText.setAttribute('text-anchor', 'middle');
            etxText.setAttribute('font-size', '8px');
            etxText.setAttribute('fill', '#AAA');
            etxText.setAttribute('pointer-events', 'none');
            etxText.textContent = `ETX ${device.etx.toFixed(1)}`;
            this.nodesGroup.appendChild(etxText);
        });
    }

    smoothZoomTo(targetZoom, centerX, centerY) {
        const startZoom = this.zoom;
        const duration = 300;
        const startTime = Date.now();

        const rect = this.svg.getBoundingClientRect();
        const svgX = (centerX - rect.left) / rect.width * this.viewBoxWidth;
        const svgY = (centerY - rect.top) / rect.height * this.viewBoxHeight;

        targetZoom = Math.max(this.minZoom, Math.min(this.maxZoom, targetZoom));

        const startPanX = this.panX;
        const startPanY = this.panY;

        // Calculate target pan: newPanX = startPanX + svgX*(startZoom - targetZoom)
        const targetPanX = startPanX + svgX * (startZoom - targetZoom);
        const targetPanY = startPanY + svgY * (startZoom - targetZoom);

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3);

            this.zoom = startZoom + (targetZoom - startZoom) * easeProgress;
            this.panX = startPanX + (targetPanX - startPanX) * easeProgress;
            this.panY = startPanY + (targetPanY - startPanY) * easeProgress;

            this.updateTransform();

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Only constrain at the end of animation
                this.constrainPan();
                this.updateTransform();
            }
        };

        animate();
    }

    zoomIn() {
        this.smoothZoomTo(this.zoom * 1.5, this.svg.clientWidth / 2, this.svg.clientHeight / 2);
    }

    zoomOut() {
        this.smoothZoomTo(this.zoom / 1.5, this.svg.clientWidth / 2, this.svg.clientHeight / 2);
    }

    fitAll() {
        // Reset to default detail zoom level (not full 1.0 view)
        this.smoothZoomTo(this.defaultZoom, this.svg.clientWidth / 2, this.svg.clientHeight / 2);
        const startTime = Date.now();
        const animate = () => {
            const elapsed = Date.now() - startTime;
            if (elapsed < 300) {
                this.panX = this.defaultPanX;
                this.panY = this.defaultPanY;
                this.updateTransform();
                requestAnimationFrame(animate);
            } else {
                this.panX = this.defaultPanX;
                this.panY = this.defaultPanY;
                this.updateTransform();
            }
        };
        animate();
    }

    update() {
        // Called when network state changes
        this.render();
    }
}

// Export for use in HTML
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TopologyRenderer;
}
