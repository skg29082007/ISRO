// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — Charts & Visualizations
// Chart.js and D3-style visualizations
// ═══════════════════════════════════════════════════════════════

class ChartManager {
    constructor() {
        this.charts = {};
        this.animationFrames = {};
    }

    // ─── Initialize All Charts ──────────────────────────────
    init() {
        Chart.defaults.color = '#9ca3af';
        Chart.defaults.borderColor = 'rgba(255,255,255,0.08)';
        Chart.defaults.font.family = "'Inter', sans-serif";
        Chart.defaults.font.size = 11;
        Chart.defaults.plugins.legend.labels.usePointStyle = true;
        Chart.defaults.plugins.legend.labels.pointStyleWidth = 8;
    }

    // ─── Rainfall Time-Series with Forecast Cone ────────────
    createRainfallChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;
        if (this.charts[canvasId]) this.charts[canvasId].destroy();

        const observedData = data.filter(d => !d.isForecast);
        const forecastData = data.filter(d => d.isForecast);
        const allLabels = data.map(d => d.label);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: allLabels,
                datasets: [
                    {
                        label: 'Observed Rainfall',
                        data: data.map(d => d.isForecast ? null : d.rainfall),
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2,
                        pointRadius: 0
                    },
                    {
                        label: 'AI Forecast',
                        data: data.map(d => d.isForecast ? d.rainfall : null),
                        borderColor: '#f59e0b',
                        borderDash: [5, 3],
                        backgroundColor: 'rgba(245, 158, 11, 0.05)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2,
                        pointRadius: 0
                    },
                    {
                        label: 'Uncertainty (Upper)',
                        data: data.map(d => d.isForecast ? d.rainfall + d.uncertaintyHigh : null),
                        borderColor: 'transparent',
                        backgroundColor: 'rgba(245, 158, 11, 0.08)',
                        fill: '+1',
                        pointRadius: 0
                    },
                    {
                        label: 'Uncertainty (Lower)',
                        data: data.map(d => d.isForecast ? Math.max(0, d.rainfall + d.uncertaintyLow) : null),
                        borderColor: 'transparent',
                        backgroundColor: 'rgba(245, 158, 11, 0.08)',
                        fill: false,
                        pointRadius: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { intersect: false, mode: 'index' },
                plugins: {
                    legend: { display: true, position: 'top', labels: { boxWidth: 8, padding: 8 } },
                    tooltip: {
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        borderColor: 'rgba(59, 130, 246, 0.3)',
                        borderWidth: 1,
                        titleFont: { weight: '600' },
                        callbacks: {
                            label: (ctx) => ctx.dataset.label.includes('Uncertainty') ? null : `${ctx.dataset.label}: ${ctx.parsed.y?.toFixed(1)} mm/day`
                        }
                    }
                },
                scales: {
                    x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } },
                    y: { title: { display: true, text: 'mm/day' }, beginAtZero: true, grid: { color: 'rgba(255,255,255,0.04)' } }
                },
                animation: { duration: CONFIG.animation.chartUpdateDuration }
            }
        });
    }

    // ─── Temperature Trend Chart ────────────────────────────
    createTemperatureChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;
        if (this.charts[canvasId]) this.charts[canvasId].destroy();

        this.charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(d => d.label),
                datasets: [{
                    label: 'Temperature',
                    data: data.map(d => d.temperature),
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        borderColor: 'rgba(239, 68, 68, 0.3)',
                        borderWidth: 1,
                        callbacks: { label: (ctx) => `${ctx.parsed.y?.toFixed(1)}°C` }
                    }
                },
                scales: {
                    x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } },
                    y: { title: { display: true, text: '°C' }, grid: { color: 'rgba(255,255,255,0.04)' } }
                }
            }
        });
    }

    // ─── State Drought Ranking (Horizontal Bar) ─────────────
    createDroughtRankingChart(canvasId, stateStats, useScenario = false) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;
        if (this.charts[canvasId]) this.charts[canvasId].destroy();

        const spiKey = useScenario ? 's_avgSpi' : 'avgSpi';
        const sorted = [...stateStats].sort((a, b) => a[spiKey] - b[spiKey]).slice(0, 12);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: sorted.map(s => s.abbr || s.name.substring(0, 6)),
                datasets: [{
                    label: 'Drought SPI',
                    data: sorted.map(s => s[spiKey]),
                    backgroundColor: sorted.map(s => {
                        const v = s[spiKey];
                        if (v < -2) return 'rgba(120, 0, 0, 0.8)';
                        if (v < -1.5) return 'rgba(244, 67, 54, 0.8)';
                        if (v < -1) return 'rgba(255, 152, 0, 0.8)';
                        if (v < 0) return 'rgba(255, 235, 59, 0.6)';
                        return 'rgba(76, 175, 80, 0.6)';
                    }),
                    borderRadius: 4,
                    barThickness: 14
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        callbacks: {
                            title: (items) => sorted[items[0].dataIndex]?.name,
                            label: (ctx) => `SPI: ${ctx.parsed.x?.toFixed(2)}`
                        }
                    }
                },
                scales: {
                    x: { title: { display: true, text: 'SPI' }, grid: { color: 'rgba(255,255,255,0.04)' } },
                    y: { grid: { display: false } }
                }
            }
        });
    }

    // ─── Rainfall Departure Bar Chart ───────────────────────
    createRainfallDepartureChart(canvasId, stateStats) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;
        if (this.charts[canvasId]) this.charts[canvasId].destroy();

        const sorted = [...stateStats].sort((a, b) => a.avgRain - b.avgRain).slice(0, 10);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: sorted.map(s => s.abbr || s.name.substring(0, 6)),
                datasets: [{
                    label: 'Avg Rainfall',
                    data: sorted.map(s => s.avgRain),
                    backgroundColor: sorted.map(s => 
                        s.avgRain < 5 ? 'rgba(244, 67, 54, 0.7)' : 
                        s.avgRain < 15 ? 'rgba(255, 152, 0, 0.7)' : 'rgba(59, 130, 246, 0.7)'
                    ),
                    borderRadius: 4,
                    barThickness: 16
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false } },
                    y: { title: { display: true, text: 'mm/day' }, beginAtZero: true, grid: { color: 'rgba(255,255,255,0.04)' } }
                }
            }
        });
    }

    // ─── Reservoir Gauge Chart ──────────────────────────────
    createReservoirGauges(containerId, reservoirs) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = reservoirs.slice(0, 6).map(res => {
            const level = Math.round(res.displayLevel || res.current_pct);
            const color = level > 70 ? '#10b981' : level > 40 ? '#f59e0b' : '#ef4444';
            const angle = (level / 100) * 360;
            
            return `
                <div class="gauge-card">
                    <div class="gauge-ring" style="background: conic-gradient(${color} 0deg ${angle}deg, rgba(255,255,255,0.08) ${angle}deg 360deg)">
                        <div class="gauge-inner">
                            <span class="gauge-value">${level}%</span>
                        </div>
                    </div>
                    <div class="gauge-label">${res.name.length > 12 ? res.name.substring(0,12)+'…' : res.name}</div>
                    <div class="gauge-sub">${res.river}</div>
                </div>
            `;
        }).join('');
    }

    // ─── Animated Counter ───────────────────────────────────
    animateCounter(elementId, targetValue, suffix = '', decimals = 0) {
        const el = document.getElementById(elementId);
        if (!el) return;

        const start = parseFloat(el.textContent) || 0;
        const duration = CONFIG.animation.numberCountUpDuration;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // Ease-out cubic
            const current = start + (targetValue - start) * eased;
            el.textContent = current.toFixed(decimals) + suffix;
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }

    // ─── Neural Network Visualization (SVG) ────────────────
    createNeuralNetworkViz(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const layers = [4, 8, 12, 8, 4, 2]; // Network architecture
        const width = 280, height = 160;
        const layerSpacing = width / (layers.length + 1);

        let svg = `<svg viewBox="0 0 ${width} ${height}" class="nn-svg">`;
        
        // Draw connections
        for (let l = 0; l < layers.length - 1; l++) {
            const x1 = (l + 1) * layerSpacing;
            const x2 = (l + 2) * layerSpacing;
            for (let n1 = 0; n1 < Math.min(layers[l], 6); n1++) {
                const y1 = (n1 + 1) * height / (Math.min(layers[l], 6) + 1);
                for (let n2 = 0; n2 < Math.min(layers[l+1], 6); n2++) {
                    const y2 = (n2 + 1) * height / (Math.min(layers[l+1], 6) + 1);
                    const delay = (l * 0.3 + n1 * 0.05).toFixed(2);
                    svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" 
                        class="nn-connection" style="animation-delay:${delay}s"/>`;
                }
            }
        }

        // Draw nodes
        for (let l = 0; l < layers.length; l++) {
            const x = (l + 1) * layerSpacing;
            const nodeCount = Math.min(layers[l], 6);
            for (let n = 0; n < nodeCount; n++) {
                const y = (n + 1) * height / (nodeCount + 1);
                const delay = (l * 0.3).toFixed(2);
                svg += `<circle cx="${x}" cy="${y}" r="4" class="nn-node" style="animation-delay:${delay}s"/>`;
            }
            if (layers[l] > 6) {
                const y = (nodeCount) * height / (nodeCount + 1) + 12;
                svg += `<text x="${x}" y="${y}" class="nn-dots">+${layers[l]-6}</text>`;
            }
        }

        // Layer labels
        const labelNames = ['Input', 'Conv1', 'Conv2', 'LSTM', 'Dense', 'Output'];
        for (let l = 0; l < layers.length; l++) {
            const x = (l + 1) * layerSpacing;
            svg += `<text x="${x}" y="${height - 5}" class="nn-label">${labelNames[l] || ''}</text>`;
        }

        svg += '</svg>';
        container.innerHTML = svg;
    }

    // ─── Architecture Diagram (Interactive SVG) ─────────────
    createArchitectureDiagram(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const layerDefs = [
            { id: 'presentation', label: 'Presentation & Interface', sub: 'Dashboard · Scenario Config · Alerts · API', color: '#3b82f6', module: null },
            { id: 'applications', label: 'Application & Decision Support', sub: 'CWC Hydrology · Crop Yield (Kharif/Rabi) · NDMA Flood Alert', color: '#10b981', module: 'impact' },
            { id: 'aiml', label: 'AI/ML Analytics', sub: 'Ensemble Modeling (GFS+ECMWF) · ERA5 Reanalysis · PINNs · Downscaling', color: '#f59e0b', module: 'nowcast' },
            { id: 'simulation', label: 'Simulation Core (Digital Twin)', sub: 'Atmosphere (T,u,v,q) · Ocean (SST) · Land Surface (LULC, Soil)', color: '#8b5cf6', module: 'climate' },
            { id: 'fusion', label: 'Data Processing & Fusion', sub: 'Regridding · QC · Gap-filling · Feature Extraction', color: '#06b6d4', module: null },
            { id: 'ingestion', label: 'Data Ingestion', sub: 'INSAT-3D · Oceansat · IMD · NCMRWF · CWC · NRSC', color: '#ec4899', module: null }
        ];

        let html = '<div class="arch-diagram">';
        layerDefs.forEach((layer, i) => {
            html += `
                <div class="arch-layer" data-module="${layer.module || ''}" 
                     style="--layer-color: ${layer.color}; animation-delay: ${i * 0.1}s"
                     onclick="window.archLayerClick && window.archLayerClick('${layer.module}')">
                    <div class="arch-layer-num">${6 - i}</div>
                    <div class="arch-layer-content">
                        <div class="arch-layer-title">${layer.label}</div>
                        <div class="arch-layer-sub">${layer.sub}</div>
                    </div>
                    <div class="arch-layer-status">
                        <span class="arch-status-dot active"></span>
                        <span class="arch-status-text">Active</span>
                    </div>
                    ${i < layerDefs.length - 1 ? '<div class="arch-flow-dots"><span></span><span></span><span></span></div>' : ''}
                </div>
            `;
        });
        html += '</div>';
        container.innerHTML = html;
    }

    // ─── Destroy All ────────────────────────────────────────
    destroy() {
        Object.values(this.charts).forEach(c => c?.destroy());
        this.charts = {};
    }
}

// Global instance
const chartManager = new ChartManager();
