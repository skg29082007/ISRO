// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — Map Engine
// Leaflet-based map with climate overlays, station markers, split-view
// ═══════════════════════════════════════════════════════════════

class MapEngine {
    constructor() {
        this.map = null;
        this.splitMap = null;
        this.canvasLayer = null;
        this.splitCanvasLayer = null;
        this.stationMarkers = [];
        this.reservoirMarkers = [];
        this.indiaOutline = null;
        this.riverLayers = [];
        this.activeLayer = 'rainfall';
        this.splitMode = false;
        this.legend = null;
        this.overlayOpacity = 0.75;
    }

    // ─── Initialize Map ─────────────────────────────────────
    init() {
        const { center, zoom, minZoom, maxZoom, tileUrl, attribution } = CONFIG.map;

        // Main map
        this.map = L.map('map', {
            center, zoom, minZoom, maxZoom,
            zoomControl: false,
            attributionControl: false
        });

        L.tileLayer(tileUrl, { attribution, maxZoom: 19 }).addTo(this.map);
        L.control.zoom({ position: 'topright' }).addTo(this.map);
        L.control.attribution({ position: 'bottomleft', prefix: false })
            .addAttribution(attribution).addTo(this.map);

        // Canvas overlay for climate data
        this.canvasLayer = new ClimateCanvasLayer();
        this.canvasLayer.addTo(this.map);

        // Draw India outline
        this.drawIndiaOutline(this.map);
        this.drawRivers(this.map);

        // Create legend
        this.createLegend();

        // Initialize split map container (hidden)
        this.initSplitMap();
    }

    // ─── Split Map for Scenario Comparison ──────────────────
    initSplitMap() {
        const splitEl = document.getElementById('map-split');
        if (!splitEl) return;

        this.splitMap = L.map('map-split', {
            center: CONFIG.map.center,
            zoom: CONFIG.map.zoom,
            minZoom: CONFIG.map.minZoom,
            maxZoom: CONFIG.map.maxZoom,
            zoomControl: false,
            attributionControl: false
        });

        L.tileLayer(CONFIG.map.tileUrl, { maxZoom: 19 }).addTo(this.splitMap);
        this.splitCanvasLayer = new ClimateCanvasLayer();
        this.splitCanvasLayer.addTo(this.splitMap);
        this.drawIndiaOutline(this.splitMap);

        // Sync maps
        this.map.on('move zoom', () => {
            if (this.splitMode && this.splitMap) {
                this.splitMap.setView(this.map.getCenter(), this.map.getZoom(), { animate: false });
            }
        });
    }

    // ─── Toggle Split View ──────────────────────────────────
    setSplitMode(enabled) {
        this.splitMode = enabled;
        const splitEl = document.getElementById('map-split');
        const mapEl = document.getElementById('map');
        const divider = document.getElementById('split-divider');
        const labels = document.querySelectorAll('.split-label');

        if (enabled) {
            mapEl.classList.add('split-left');
            splitEl.classList.add('split-right', 'active');
            if (divider) divider.classList.add('active');
            labels.forEach(l => l.classList.add('visible'));
            if (this.splitMap) {
                this.splitMap.invalidateSize();
                this.splitMap.setView(this.map.getCenter(), this.map.getZoom());
            }
        } else {
            mapEl.classList.remove('split-left');
            splitEl.classList.remove('split-right', 'active');
            if (divider) divider.classList.remove('active');
            labels.forEach(l => l.classList.remove('visible'));
        }
        this.map.invalidateSize();
    }

    // ─── Draw India Outline ─────────────────────────────────
    drawIndiaOutline(targetMap) {
        const coords = INDIA_GEO.outline.map(c => [c[1], c[0]]); // [lat, lon]
        L.polyline(coords, {
            color: 'rgba(96, 165, 250, 0.5)',
            weight: 1.5,
            dashArray: '4 4',
            interactive: false
        }).addTo(targetMap);
    }

    // ─── Draw Rivers ────────────────────────────────────────
    drawRivers(targetMap) {
        INDIA_GEO.rivers.forEach(river => {
            const coords = river.path.map(c => [c[1], c[0]]);
            const layer = L.polyline(coords, {
                color: river.color || '#1e88e5',
                weight: 1.5,
                opacity: 0.4,
                interactive: false
            }).addTo(targetMap);
            this.riverLayers.push(layer);
        });
    }

    // ─── Add Weather Station Markers ────────────────────────
    addStationMarkers(stations) {
        this.stationMarkers.forEach(m => this.map.removeLayer(m));
        this.stationMarkers = [];

        stations.forEach(station => {
            const statusColors = { normal: '#10b981', warning: '#f59e0b', severe: '#ef4444' };
            const color = statusColors[station.status] || '#10b981';
            
            const marker = L.circleMarker([station.lat, station.lon], {
                radius: station.type === 'Observatory' ? 5 : 3.5,
                fillColor: color,
                fillOpacity: 0.9,
                color: color,
                weight: 1.5,
                opacity: 0.6,
                className: 'station-marker pulse-marker'
            }).addTo(this.map);

            marker.bindTooltip(this.createStationTooltip(station), {
                className: 'station-tooltip',
                direction: 'top',
                offset: [0, -8]
            });

            this.stationMarkers.push(marker);
        });
    }

    createStationTooltip(station) {
        return `
            <div class="tooltip-card">
                <div class="tooltip-header">${station.type === 'Observatory' ? '📡' : '📍'} ${station.name}</div>
                <div class="tooltip-state">${station.state} · ${station.elevation}m ASL</div>
                <div class="tooltip-grid">
                    <span>🌡️ ${(station.currentTemp || 0).toFixed(1)}°C</span>
                    <span>🌧️ ${(station.currentRain || 0).toFixed(1)} mm</span>
                    <span>💧 ${(station.currentHumidity || 0).toFixed(0)}%</span>
                    <span>💨 ${(station.currentWind || 0).toFixed(0)} km/h</span>
                </div>
            </div>
        `;
    }

    // ─── Add Reservoir Markers ──────────────────────────────
    addReservoirMarkers(reservoirs) {
        this.reservoirMarkers.forEach(m => this.map.removeLayer(m));
        this.reservoirMarkers = [];

        reservoirs.forEach(res => {
            const level = res.displayLevel || res.current_pct;
            const color = level > 70 ? '#10b981' : level > 40 ? '#f59e0b' : '#ef4444';
            
            const icon = L.divIcon({
                className: 'reservoir-marker',
                html: `<div class="reservoir-icon" style="border-color:${color}">
                    <div class="reservoir-fill" style="height:${level}%;background:${color}"></div>
                    <span class="reservoir-pct">${Math.round(level)}%</span>
                </div>`,
                iconSize: [28, 34],
                iconAnchor: [14, 34]
            });

            const marker = L.marker([res.lat, res.lon], { icon }).addTo(this.map);
            marker.bindTooltip(`
                <div class="tooltip-card">
                    <div class="tooltip-header">💧 ${res.name}</div>
                    <div class="tooltip-state">${res.river} · ${res.state}</div>
                    <div class="tooltip-grid">
                        <span>Level: ${Math.round(level)}%</span>
                        <span>Capacity: ${res.capacity_bcm} BCM</span>
                        <span>Status: ${res.status || 'normal'}</span>
                        <span>Supply: ${res.daysSupply || '~'}d</span>
                    </div>
                </div>
            `, { className: 'station-tooltip', direction: 'top', offset: [0, -36] });

            this.reservoirMarkers.push(marker);
        });
    }

    // ─── Update Climate Overlay ─────────────────────────────
    updateOverlay(grid, layer, useScenario = false) {
        this.activeLayer = layer;
        if (this.canvasLayer) {
            this.canvasLayer.setData(grid, layer, useScenario, this.overlayOpacity);
        }
    }

    updateSplitOverlay(grid, layer) {
        if (this.splitCanvasLayer) {
            this.splitCanvasLayer.setData(grid, layer, true, this.overlayOpacity);
        }
    }

    // ─── Legend ─────────────────────────────────────────────
    createLegend() {
        this.legend = document.getElementById('map-legend');
        if (!this.legend) return;
        this.updateLegend(this.activeLayer);
    }

    updateLegend(layer) {
        if (!this.legend) return;
        const scale = CONFIG.colorScales[CONFIG.layers[layer]?.scale || layer];
        if (!scale) return;

        const stops = scale.stops;
        const gradientParts = stops.map((s, i) => {
            const pct = (i / (stops.length - 1)) * 100;
            return `rgba(${s.color[0]},${s.color[1]},${s.color[2]},${s.color[3]}) ${pct}%`;
        });

        this.legend.innerHTML = `
            <div class="legend-title">${scale.name} (${scale.unit})</div>
            <div class="legend-bar" style="background: linear-gradient(to right, ${gradientParts.join(', ')})"></div>
            <div class="legend-labels">
                <span>${stops[0].val}</span>
                <span>${stops[Math.floor(stops.length/2)].val}</span>
                <span>${stops[stops.length-1].val}</span>
            </div>
        `;
    }

    // ─── Set Layer ──────────────────────────────────────────
    setLayer(layer) {
        this.activeLayer = layer;
        this.updateLegend(layer);
    }

    // ─── AI Scanning Animation ──────────────────────────────
    showScanAnimation() {
        const overlay = document.getElementById('ai-overlay');
        if (!overlay) return;
        overlay.classList.add('scanning');
        setTimeout(() => overlay.classList.remove('scanning'), CONFIG.animation.scanLineDuration);
    }

    // ─── Satellite Coverage Ring ────────────────────────────
    showSatelliteCoverage() {
        const circle = L.circle([20, 82], {
            radius: 3500000,
            color: 'rgba(59, 130, 246, 0.3)',
            fillColor: 'rgba(59, 130, 246, 0.05)',
            weight: 1,
            dashArray: '8 4',
            interactive: false
        }).addTo(this.map);
        
        setTimeout(() => this.map.removeLayer(circle), 5000);
    }
}

// ═══════════════════════════════════════════════════════════════
// Custom Leaflet Canvas Layer for Climate Data Rendering
// ═══════════════════════════════════════════════════════════════

class ClimateCanvasLayer extends L.Layer {
    constructor() {
        super();
        this._canvas = null;
        this._data = null;
        this._layer = 'rainfall';
        this._scenario = false;
        this._opacity = 0.75;
    }

    onAdd(map) {
        this._map = map;
        this._canvas = L.DomUtil.create('canvas', 'climate-canvas-layer');
        const pane = map.getPane('overlayPane');
        pane.appendChild(this._canvas);
        
        map.on('moveend zoomend resize', this._reset, this);
        this._reset();
        return this;
    }

    onRemove(map) {
        L.DomUtil.remove(this._canvas);
        map.off('moveend zoomend resize', this._reset, this);
    }

    setData(grid, layer, scenario, opacity) {
        this._data = grid;
        this._layer = layer;
        this._scenario = scenario;
        this._opacity = opacity;
        this._render();
    }

    _reset() {
        const size = this._map.getSize();
        this._canvas.width = size.x;
        this._canvas.height = size.y;
        
        const topLeft = this._map.containerPointToLayerPoint([0, 0]);
        L.DomUtil.setPosition(this._canvas, topLeft);
        
        this._render();
    }

    _render() {
        if (!this._data || !this._map) return;
        
        const ctx = this._canvas.getContext('2d');
        ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);

        // Save context before clipping
        ctx.save();

        // Clip to India Outline to make the layer fit exactly within India
        if (typeof INDIA_GEO !== 'undefined' && INDIA_GEO.outline) {
            ctx.beginPath();
            let first = true;
            for (const pt of INDIA_GEO.outline) {
                const p = this._map.latLngToContainerPoint([pt[1], pt[0]]);
                if (first) {
                    ctx.moveTo(p.x, p.y);
                    first = false;
                } else {
                    ctx.lineTo(p.x, p.y);
                }
            }
            ctx.closePath();
            ctx.clip();
        }
        
        const grid = this._data;
        const map = this._map;
        const layer = this._layer;
        const scenario = this._scenario;
        const scaleName = CONFIG.layers[layer]?.scale || layer;

        for (const cell of grid.cells) {
            if (!cell.isLand && !cell.isOcean) continue;
            
            // Skip ocean cells for land-only layers
            if (cell.isOcean && ['ndvi', 'soilMoisture', 'droughtSpi'].includes(layer)) continue;
            // Skip land cells for ocean-only layers
            if (cell.isLand && layer === 'sst') continue;

            const value = scenario
                ? (cell['s_' + layer] !== undefined ? cell['s_' + layer] : cell[layer])
                : cell[layer];
            
            if (value === undefined || value === null) continue;

            const colorArr = getColorArrayFromScale(value, scaleName);
            if (colorArr[3] < 0.05) continue; // Skip nearly transparent

            const nw = map.latLngToContainerPoint([
                cell.lat + grid.resolution / 2,
                cell.lon - grid.resolution / 2
            ]);
            const se = map.latLngToContainerPoint([
                cell.lat - grid.resolution / 2,
                cell.lon + grid.resolution / 2
            ]);

            const w = Math.max(1, se.x - nw.x);
            const h = Math.max(1, se.y - nw.y);

            ctx.fillStyle = `rgba(${colorArr[0]},${colorArr[1]},${colorArr[2]},${colorArr[3] * this._opacity})`;
            ctx.fillRect(nw.x, nw.y, w, h);
        }
        ctx.restore();
    }
}

// Global instance
const mapEngine = new MapEngine();
