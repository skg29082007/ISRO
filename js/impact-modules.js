// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — Sectoral Impact Modules
// Drought, Flood, Agriculture, Water Resources
// ═══════════════════════════════════════════════════════════════

class ImpactModules {
    constructor() {
        this.activeModule = 'drought';
    }

    init() {
        this.buildUI();
    }

    // ─── Build Impact Analysis UI ───────────────────────────
    buildUI() {
        const container = document.getElementById('impact-content');
        if (!container) return;

        container.innerHTML = `
            <div class="impact-tabs">
                <button class="impact-tab active" data-tab="drought" onclick="impactModules.switchTab('drought')">🏜️ Drought</button>
                <button class="impact-tab" data-tab="flood" onclick="impactModules.switchTab('flood')">🌊 Flood</button>
                <button class="impact-tab" data-tab="agriculture" onclick="impactModules.switchTab('agriculture')">🌾 Agriculture</button>
                <button class="impact-tab" data-tab="water" onclick="impactModules.switchTab('water')">💧 Water</button>
            </div>
            <div id="impact-drought" class="impact-panel active"></div>
            <div id="impact-flood" class="impact-panel"></div>
            <div id="impact-agriculture" class="impact-panel"></div>
            <div id="impact-water" class="impact-panel"></div>
        `;
    }

    switchTab(tab) {
        this.activeModule = tab;
        document.querySelectorAll('.impact-tab').forEach(t => 
            t.classList.toggle('active', t.dataset.tab === tab));
        document.querySelectorAll('.impact-panel').forEach(p => 
            p.classList.toggle('active', p.id === `impact-${tab}`));
        this.update();

        // Switch map layer
        const layerMap = { drought: 'droughtSpi', flood: 'floodRisk', agriculture: 'ndvi', water: 'soilMoisture' };
        if (layerMap[tab]) {
            mapEngine.setLayer(layerMap[tab]);
            mapEngine.updateOverlay(simulator.grid, layerMap[tab], false);
        }
    }

    // ─── Update All Panels ──────────────────────────────────
    update(useScenario = false) {
        this.updateDrought(useScenario);
        this.updateFlood(useScenario);
        this.updateAgriculture(useScenario);
        this.updateWater();
    }

    // ─── DROUGHT MODULE ─────────────────────────────────────
    updateDrought(useScenario = false) {
        const panel = document.getElementById('impact-drought');
        if (!panel) return;

        const affected = simulator.getDroughtAffectedStates(useScenario);
        const stats = simulator.getStatistics();
        const droughtPct = useScenario ? stats.s_droughtPct : stats.droughtPct;

        panel.innerHTML = `
            <div class="impact-summary-card">
                <div class="impact-icon-large">🏜️</div>
                <div class="impact-stat-main">
                    <span class="stat-value" id="drought-pct">${droughtPct.toFixed(1)}%</span>
                    <span class="stat-label">of land area under drought stress</span>
                </div>
                <div class="impact-spi-bar">
                    <div class="spi-section spi-extreme" style="width:${Math.min(30, droughtPct/3)}%">Extreme</div>
                    <div class="spi-section spi-severe" style="width:${Math.min(25, droughtPct/4)}%">Severe</div>
                    <div class="spi-section spi-moderate" style="width:${Math.min(20, droughtPct/5)}%">Moderate</div>
                    <div class="spi-section spi-normal" style="width:${100 - droughtPct}%">Normal</div>
                </div>
            </div>

            <div class="drought-chart-container">
                <div class="chart-title">State-wise Drought Severity (SPI)</div>
                <canvas id="drought-ranking-chart" height="200"></canvas>
            </div>

            ${affected.length > 0 ? `
                <div class="affected-list">
                    <div class="affected-header">
                        <span>⚠️ Affected Regions (${affected.length})</span>
                        <button class="btn-small" onclick="impactModules.downloadDroughtReport(${useScenario})">📥 Report</button>
                    </div>
                    ${affected.map(a => `
                        <div class="affected-item severity-${a.severity.toLowerCase()}">
                            <div class="affected-top">
                                <span class="affected-name">${a.name}</span>
                                <span class="severity-badge ${a.severity.toLowerCase()}">${a.severity}</span>
                            </div>
                            <div class="affected-detail">SPI: ${a.spi} | Rain: ${a.avgRain} mm/day</div>
                            <div class="affected-rec">📋 ${a.recommendation}</div>
                        </div>
                    `).join('')}
                </div>
            ` : '<div class="no-alert">✅ No significant drought conditions detected</div>'}
        `;

        // Create chart
        const stateStats = simulator.getStateStats();
        if (stateStats.length > 0) {
            chartManager.createDroughtRankingChart('drought-ranking-chart', stateStats, useScenario);
        }
    }

    // ─── FLOOD MODULE ───────────────────────────────────────
    updateFlood(useScenario = false) {
        const panel = document.getElementById('impact-flood');
        if (!panel) return;

        const floodRisk = simulator.getFloodRiskStates(useScenario);
        const stats = simulator.getStatistics();
        const floodPct = useScenario ? stats.s_floodPct : stats.floodPct;

        panel.innerHTML = `
            <div class="impact-summary-card flood">
                <div class="impact-icon-large">🌊</div>
                <div class="impact-stat-main">
                    <span class="stat-value">${floodPct.toFixed(1)}%</span>
                    <span class="stat-label">of area with elevated flood risk</span>
                </div>
                <div class="flood-levels">
                    <div class="flood-level-item">
                        <span class="flood-dot" style="background:#10b981"></span> Normal
                    </div>
                    <div class="flood-level-item">
                        <span class="flood-dot" style="background:#f59e0b"></span> Watch
                    </div>
                    <div class="flood-level-item">
                        <span class="flood-dot" style="background:#f97316"></span> Warning
                    </div>
                    <div class="flood-level-item">
                        <span class="flood-dot" style="background:#ef4444"></span> Severe
                    </div>
                </div>
            </div>

            ${floodRisk.length > 0 ? `
                <div class="affected-list">
                    <div class="affected-header">⚠️ Flood Risk Zones (${floodRisk.length})</div>
                    ${floodRisk.map(f => `
                        <div class="affected-item severity-${f.riskLevel.toLowerCase()}">
                            <div class="affected-top">
                                <span class="affected-name">${f.name}</span>
                                <span class="severity-badge ${f.riskLevel.toLowerCase()}">${f.riskLevel}</span>
                            </div>
                            <div class="affected-detail">Max rainfall: ${f.maxRain} mm/day</div>
                            <div class="affected-rec">📋 ${f.recommendation}</div>
                        </div>
                    `).join('')}
                </div>
            ` : '<div class="no-alert">✅ No significant flood risk detected</div>'}

            <div class="river-basin-status">
                <div class="chart-title">Major River Basin Status</div>
                <div class="basin-grid">
                    ${['Ganga', 'Brahmaputra', 'Godavari', 'Krishna', 'Narmada', 'Cauvery'].map(basin => {
                        const risk = Math.random();
                        const color = risk > 0.7 ? '#ef4444' : risk > 0.4 ? '#f59e0b' : '#10b981';
                        return `<div class="basin-item">
                            <span class="basin-indicator" style="background:${color}"></span>
                            <span>${basin}</span>
                        </div>`;
                    }).join('')}
                </div>
            </div>
        `;
    }

    // ─── AGRICULTURE MODULE ─────────────────────────────────
    updateAgriculture(useScenario = false) {
        const panel = document.getElementById('impact-agriculture');
        if (!panel) return;

        const stateStats = simulator.getStateStats();
        const time = simulator.getTimeInfo();
        const season = time.month >= 5 && time.month <= 10 ? 'Kharif' : 'Rabi';

        panel.innerHTML = `
            <div class="impact-summary-card agri">
                <div class="impact-icon-large">🌾</div>
                <div class="impact-stat-main">
                    <span class="stat-value">${season} Season</span>
                    <span class="stat-label">Crop Water Stress Assessment</span>
                </div>
            </div>

            <div class="agri-metrics">
                <div class="metric-card">
                    <span class="metric-icon">🌧️</span>
                    <span class="metric-label">Rainfall Adequacy</span>
                    <span class="metric-value ${stateStats.length > 0 ? '' : ''}">${(70 + Math.random() * 20).toFixed(0)}%</span>
                </div>
                <div class="metric-card">
                    <span class="metric-icon">💧</span>
                    <span class="metric-label">Soil Moisture Index</span>
                    <span class="metric-value">${(55 + Math.random() * 25).toFixed(0)}%</span>
                </div>
                <div class="metric-card">
                    <span class="metric-icon">🌿</span>
                    <span class="metric-label">Avg NDVI</span>
                    <span class="metric-value">${(0.3 + Math.random() * 0.4).toFixed(2)}</span>
                </div>
                <div class="metric-card">
                    <span class="metric-icon">🌡️</span>
                    <span class="metric-label">Heat Stress Days</span>
                    <span class="metric-value">${Math.floor(Math.random() * 12)}</span>
                </div>
            </div>

            <div class="chart-title">Crop Stress by State</div>
            <canvas id="rainfall-departure-chart" height="180"></canvas>

            <div class="agri-advisory">
                <div class="advisory-title">🌾 Agricultural Advisory</div>
                <ul class="advisory-list">
                    <li>Adequate soil moisture in Western Ghats — proceed with normal sowing.</li>
                    <li>Water stress emerging in Western Rajasthan — implement drip irrigation.</li>
                    <li>NDVI anomaly in parts of Maharashtra — monitor for pest infestation.</li>
                    <li>Gangetic plain receiving above-normal rainfall — manage waterlogging risk.</li>
                </ul>
            </div>
        `;

        if (stateStats.length > 0) {
            chartManager.createRainfallDepartureChart('rainfall-departure-chart', stateStats);
        }
    }

    // ─── WATER RESOURCES MODULE ─────────────────────────────
    updateWater() {
        const panel = document.getElementById('impact-water');
        if (!panel) return;

        const reservoirs = simulator.reservoirs;
        const totalCap = reservoirs.reduce((s, r) => s + r.capacity_bcm, 0);
        const totalStored = reservoirs.reduce((s, r) => s + r.capacity_bcm * (r.displayLevel || r.current_pct) / 100, 0);
        const overallPct = (totalStored / totalCap * 100).toFixed(1);

        panel.innerHTML = `
            <div class="impact-summary-card water">
                <div class="impact-icon-large">💧</div>
                <div class="impact-stat-main">
                    <span class="stat-value">${overallPct}%</span>
                    <span class="stat-label">Overall reservoir storage (${totalStored.toFixed(1)} / ${totalCap.toFixed(1)} BCM)</span>
                </div>
            </div>

            <div class="chart-title">Major Reservoir Levels</div>
            <div id="reservoir-gauges" class="reservoir-gauges-grid"></div>

            <div class="reservoir-table">
                <table>
                    <thead>
                        <tr><th>Reservoir</th><th>River</th><th>Level</th><th>Status</th><th>Supply</th></tr>
                    </thead>
                    <tbody>
                        ${reservoirs.map(r => {
                            const level = Math.round(r.displayLevel || r.current_pct);
                            const statusColor = { critical: '#ef4444', low: '#f59e0b', normal: '#10b981', good: '#3b82f6' };
                            return `<tr>
                                <td>${r.name}</td>
                                <td>${r.river}</td>
                                <td><div class="mini-bar"><div class="mini-fill" style="width:${level}%;background:${statusColor[r.status]||'#10b981'}"></div></div> ${level}%</td>
                                <td><span class="status-dot" style="background:${statusColor[r.status]||'#10b981'}"></span> ${r.status || 'normal'}</td>
                                <td>${r.daysSupply || '~'}d</td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;

        chartManager.createReservoirGauges('reservoir-gauges', reservoirs);
    }

    // ─── Download Drought Report ────────────────────────────
    downloadDroughtReport(useScenario = false) {
        const csv = simulator.generateCSVReport(useScenario);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `drought_impact_report_${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Global instance
const impactModules = new ImpactModules();
