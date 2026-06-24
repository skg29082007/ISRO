// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — UI Controller
// Panel management, guided tour, timeline, data pipeline
// ═══════════════════════════════════════════════════════════════

class UIController {
    constructor() {
        this.activeModule = 'climate';
        this.tourActive = false;
        this.tourStep = 0;
        this.timelinePosition = 0; // -24 to +6
        this.playing = true;
        this.playSpeed = 1;
    }

    init() {
        this.setupNavigation();
        this.setupTimeline();
        this.setupKeyboard();
        this.startClock();
        this.startDataPipeline();
        this.startStationAlerts();
        this.startClimatePipeline();
    }

    // ─── Navigation ─────────────────────────────────────────
    setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const module = item.dataset.module;
                if (module) this.switchModule(module);
            });
        });
    }

    switchModule(module) {
        this.activeModule = module;

        // Update nav
        document.querySelectorAll('.nav-item').forEach(n =>
            n.classList.toggle('active', n.dataset.module === module));

        // Update panels
        document.querySelectorAll('.panel-section').forEach(p =>
            p.classList.toggle('active', p.id === `panel-${module}`));

        // Update map layer based on module
        const layerMap = {
            climate: 'rainfall',
            nowcast: 'rainfall',
            impact: 'droughtSpi',
            scenario: 'rainfall',
            architecture: null,
            about: null
        };

        if (layerMap[module] && simulator.grid) {
            mapEngine.setLayer(layerMap[module]);
            mapEngine.updateOverlay(simulator.grid, layerMap[module], false);
        }

        // Disable split mode when not in scenario
        if (module !== 'scenario') {
            mapEngine.setSplitMode(false);
        }

        // Module-specific initialization
        if (module === 'impact') impactModules.update();
        if (module === 'scenario') scenarioEngine.buildUI();
        if (module === 'architecture') chartManager.createArchitectureDiagram('arch-container');
        if (module === 'nowcast') this.showNowcastPanel();
        if (module === 'agents') {
            agentSystem.buildUI('agent-system-content');
            if (!agentSystem.running) agentSystem.init();
        }
    }

    // ─── Nowcast Panel ──────────────────────────────────────
    showNowcastPanel() {
        const panel = document.getElementById('nowcast-content');
        if (!panel) return;

        panel.innerHTML = `
            <div class="nowcast-header">
                <div class="ai-badge">
                    <span class="ai-pulse"></span>
                    <span>ConvLSTM Neural Network</span>
                </div>
                <div class="ai-status">Model: INSAT-Nowcast v2.1</div>
            </div>

            <div id="nn-viz" class="nn-container"></div>

            <div class="nowcast-info">
                <div class="info-item">
                    <span class="info-label">Forecast Horizon</span>
                    <span class="info-value">0 – 6 hours</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Resolution</span>
                    <span class="info-value">4 km (AI downscaled)</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Last Inference</span>
                    <span class="info-value" id="last-inference-time">--</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Confidence</span>
                    <span class="info-value">87.3%</span>
                </div>
            </div>

            <div id="sr-toggle" class="sr-toggle-container">
                <div class="sr-title">🔍 Super-Resolution Toggle</div>
                <div class="sr-comparison">
                    <span class="sr-label">25km (GFS)</span>
                    <input type="range" id="sr-slider" class="sr-slider" min="0" max="100" value="100"
                        oninput="ui.onSuperResChange(this.value)">
                    <span class="sr-label">4km (AI)</span>
                </div>
                <div class="sr-info">SRGAN super-resolution: 25km → 4km downscaling using topographic features and INSAT data</div>
            </div>

            <div class="chart-title">Rainfall Forecast with Confidence Bands</div>
            <canvas id="nowcast-rainfall-chart" height="180"></canvas>

            <div class="chart-title" style="margin-top:16px">Temperature Trend</div>
            <canvas id="nowcast-temp-chart" height="140"></canvas>

            <button class="btn btn-primary" style="margin-top:12px;width:100%" onclick="ui.runNowcast()">
                <span class="btn-icon">🤖</span> Run AI Inference
            </button>
        `;

        // Initialize visualizations
        chartManager.createNeuralNetworkViz('nn-viz');
        const timeData = simulator.getTimelineData();
        chartManager.createRainfallChart('nowcast-rainfall-chart', timeData);
        chartManager.createTemperatureChart('nowcast-temp-chart', timeData);

        document.getElementById('last-inference-time').textContent =
            new Date(simulator.simTime).toLocaleTimeString('en-IN');
    }

    runNowcast() {
        mapEngine.showScanAnimation();

        // Update inference time
        setTimeout(() => {
            const el = document.getElementById('last-inference-time');
            if (el) el.textContent = new Date(simulator.simTime).toLocaleTimeString('en-IN');

            // Refresh charts
            const timeData = simulator.getTimelineData();
            chartManager.createRainfallChart('nowcast-rainfall-chart', timeData);
            chartManager.createTemperatureChart('nowcast-temp-chart', timeData);

            scenarioEngine.showNotification('AI inference complete — forecast updated', 'success');
        }, CONFIG.animation.scanLineDuration);
    }

    onSuperResChange(value) {
        // Simulate resolution change by adjusting grid overlay opacity/detail
        const opacity = 0.5 + (value / 100) * 0.4;
        mapEngine.overlayOpacity = opacity;
        if (simulator.grid) {
            mapEngine.updateOverlay(simulator.grid, mapEngine.activeLayer, false);
        }
    }

    // ─── Timeline Scrubber ──────────────────────────────────
    setupTimeline() {
        const slider = document.getElementById('timeline-slider');
        if (slider) {
            slider.addEventListener('input', (e) => {
                this.timelinePosition = parseFloat(e.target.value);
                this.updateTimelineLabel();
            });
        }

        const playBtn = document.getElementById('timeline-play');
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                this.playing = !this.playing;
                playBtn.textContent = this.playing ? '⏸' : '▶';
            });
        }

        const speedBtn = document.getElementById('timeline-speed');
        if (speedBtn) {
            speedBtn.addEventListener('click', () => {
                const speeds = [1, 10, 60, 360];
                const labels = ['1x', '10x', '60x', '360x'];
                const idx = (speeds.indexOf(this.playSpeed) + 1) % speeds.length;
                this.playSpeed = speeds[idx];
                simulator.simSpeed = this.playSpeed;
                speedBtn.textContent = labels[idx];
            });
        }
    }

    updateTimelineLabel() {
        const label = document.getElementById('timeline-label');
        if (label) {
            const h = this.timelinePosition;
            if (h === 0) label.textContent = 'NOW';
            else if (h > 0) label.textContent = `+${h}h (Forecast)`;
            else label.textContent = `${h}h`;
        }
    }

    // ─── System Clock ───────────────────────────────────────
    startClock() {
        const clockEl = document.getElementById('system-clock');
        const dateEl = document.getElementById('system-date');

        const updateClock = () => {
            const simDate = new Date(simulator.simTime);
            if (clockEl) clockEl.textContent = simDate.toLocaleTimeString('en-IN', { hour12: false });
            if (dateEl) dateEl.textContent = simDate.toLocaleDateString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric'
            });
        };

        setInterval(updateClock, 1000);
        updateClock();
    }

    // ─── Data Pipeline Status Bar ───────────────────────────
    startDataPipeline() {
        const update = () => {
            const sources = simulator.getDataSourceStatus();
            const container = document.getElementById('pipeline-sources');
            if (!container) return;

            container.innerHTML = sources.slice(0, 5).map(src => `
                <div class="pipeline-source">
                    <span class="pipeline-dot ${src.status}"></span>
                    <span class="pipeline-icon"><i data-lucide="${src.icon}" style="width:14px; height:14px;"></i></span>
                    <span class="pipeline-name">${src.name.split(' ')[0]}</span>
                    <span class="pipeline-time">${src.lastUpdateStr}</span>
                </div>
            `).join('') + `
                <div class="pipeline-flow">
                    <span class="flow-arrow">→</span>
                    <span class="flow-label">QC</span>
                    <span class="flow-arrow">→</span>
                    <span class="flow-label">Fusion</span>
                    <span class="flow-arrow">→</span>
                    <span class="flow-label">Grid</span>
                    <span class="flow-dot-animated"></span>
                </div>
            `;
            if (window.lucide) {
                window.lucide.createIcons({ root: container });
            }
        };

        setInterval(update, 3000);
        update();
    }

    // ─── Update Climate State Panel ─────────────────────────
    updateClimatePanel() {
        const stats = simulator.getStatistics();
        const time = simulator.getTimeInfo();

        // Update stat cards
        this.setStatValue('stat-avg-temp', stats.avgTemperature, '°C');
        this.setStatValue('stat-avg-rain', stats.avgRainfall, ' mm/day');
        this.setStatValue('stat-rain-departure', stats.rainDeparture, '%', true);
        this.setStatValue('stat-drought-pct', stats.droughtPct, '%');

        // Monsoon phase
        const phaseEl = document.getElementById('monsoon-phase');
        if (phaseEl) {
            const phaseLabels = {
                'pre-monsoon': '☀️ Pre-Monsoon',
                'onset': '🌀 Monsoon Onset',
                'active': '🌧️ Active Monsoon',
                'withdrawal': '🌤️ Monsoon Withdrawal',
                'post-monsoon': '🍂 Post-Monsoon (NE)',
                'winter': '❄️ Winter'
            };
            phaseEl.textContent = phaseLabels[time.monsoonPhase] || time.monsoonPhase;
        }
    }

    // ─── Station Alerts (live warning/severe stations) ──────
    startStationAlerts() {
        const update = () => {
            const container = document.getElementById('station-alerts');
            if (!container || !simulator.stations) return;

            const alertStations = simulator.stations
                .filter(s => s.status === 'warning' || s.status === 'severe')
                .sort((a, b) => (b.currentRain || 0) - (a.currentRain || 0))
                .slice(0, 6);

            if (alertStations.length === 0) {
                container.innerHTML = '<div class="no-alert" style="padding:12px;font-size:0.72rem;">✅ All stations reporting normal conditions</div>';
                return;
            }

            container.innerHTML = alertStations.map(s => {
                const statusColor = s.status === 'severe' ? 'var(--accent-red)' : 'var(--accent-amber)';
                const icon = s.status === 'severe' ? '🔴' : '🟡';
                return `
                    <div class="station-alert-card" style="display:flex;align-items:center;gap:8px;padding:8px;background:var(--bg-glass);border-radius:var(--radius-sm);border:1px solid var(--border-glass);border-left:3px solid ${statusColor};margin-bottom:4px;">
                        <span>${icon}</span>
                        <div style="flex:1;">
                            <div style="font-size:0.72rem;font-weight:600;">${s.name}</div>
                            <div style="font-size:0.6rem;color:var(--text-dim);font-family:var(--font-mono);">🌡️${(s.currentTemp||0).toFixed(1)}°C  🌧️${(s.currentRain||0).toFixed(0)}mm  💧${(s.currentHumidity||0).toFixed(0)}%</div>
                        </div>
                        <span style="font-size:0.58rem;color:${statusColor};text-transform:uppercase;font-weight:700;letter-spacing:0.5px;">${s.status}</span>
                    </div>
                `;
            }).join('');
        };

        setInterval(update, 5000);
        setTimeout(update, 2000);
    }

    // ─── Climate Panel Pipeline Mini ─────────────────────────
    startClimatePipeline() {
        const update = () => {
            const container = document.getElementById('climate-pipeline');
            if (!container) return;

            const sources = simulator.getDataSourceStatus();
            container.innerHTML = sources.slice(0, 7).map(src => `
                <div style="display:flex;align-items:center;gap:4px;padding:3px 8px;background:var(--bg-glass);border-radius:12px;border:1px solid var(--border-glass);font-size:0.62rem;">
                    <span class="pipeline-dot ${src.status}"></span>
                    <span style="font-size:0.75rem;">${src.icon}</span>
                    <span style="color:var(--text-secondary);font-weight:500;">${src.name.split(' ')[0]}</span>
                    <span style="color:var(--text-dim);font-family:var(--font-mono);font-size:0.55rem;">${src.lastUpdateStr}</span>
                </div>
            `).join('');
        };

        setInterval(update, 4000);
        setTimeout(update, 1500);
    }

    setStatValue(id, value, suffix = '', showSign = false) {
        const el = document.getElementById(id);
        if (!el) return;
        const sign = showSign && value > 0 ? '+' : '';
        el.textContent = sign + (typeof value === 'number' ? value.toFixed(1) : value) + suffix;
    }

    // ─── Layer Switcher ─────────────────────────────────────
    switchLayer(layer) {
        document.querySelectorAll('.layer-btn').forEach(b =>
            b.classList.toggle('active', b.dataset.layer === layer));
        mapEngine.setLayer(layer);
        if (simulator.grid) {
            mapEngine.updateOverlay(simulator.grid, layer, false);
        }
    }

    // ─── Guided Tour ────────────────────────────────────────
    startTour() {
        this.tourActive = true;
        this.tourStep = 0;
        this.showTourStep();
    }

    showTourStep() {
        if (this.tourStep >= CONFIG.tourSteps.length) {
            this.endTour();
            return;
        }

        const step = CONFIG.tourSteps[this.tourStep];
        const overlay = document.getElementById('tour-overlay');
        if (!overlay) return;

        // Switch module if needed
        if (step.module) this.switchModule(step.module);

        // Highlight target
        const target = document.querySelector(step.target);
        if (target) target.classList.add('tour-highlight');

        overlay.innerHTML = `
            <div class="tour-backdrop active"></div>
            <div class="tour-card active">
                <div class="tour-step-indicator">
                    ${CONFIG.tourSteps.map((_, i) =>
                        `<span class="tour-dot ${i === this.tourStep ? 'active' : i < this.tourStep ? 'done' : ''}"></span>`
                    ).join('')}
                </div>
                <div class="tour-title">${step.title}</div>
                <div class="tour-text">${step.text}</div>
                <div class="tour-actions">
                    <button class="btn btn-secondary" onclick="ui.endTour()">Skip</button>
                    <button class="btn btn-primary" onclick="ui.nextTourStep()">
                        ${this.tourStep < CONFIG.tourSteps.length - 1 ? 'Next →' : 'Finish 🎯'}
                    </button>
                </div>
            </div>
        `;
        overlay.classList.add('active');
    }

    nextTourStep() {
        // Remove previous highlight
        document.querySelectorAll('.tour-highlight').forEach(el => el.classList.remove('tour-highlight'));
        this.tourStep++;
        this.showTourStep();
    }

    endTour() {
        this.tourActive = false;
        const overlay = document.getElementById('tour-overlay');
        if (overlay) {
            overlay.classList.remove('active');
            overlay.innerHTML = '';
        }
        document.querySelectorAll('.tour-highlight').forEach(el => el.classList.remove('tour-highlight'));
    }

    // ─── Keyboard Shortcuts ─────────────────────────────────
    setupKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            const moduleKeys = { '1': 'climate', '2': 'nowcast', '3': 'impact', '4': 'scenario', '5': 'agents', '6': 'architecture', '7': 'about' };
            if (moduleKeys[e.key]) { this.switchModule(moduleKeys[e.key]); e.preventDefault(); }
            if (e.key === ' ') { this.playing = !this.playing; e.preventDefault(); }
            if (e.key === 't' || e.key === 'T') { this.startTour(); e.preventDefault(); }
            if (e.key === 'f' || e.key === 'F') { this.toggleFullMap(); e.preventDefault(); }
            if (e.key === 'Escape' && this.tourActive) { this.endTour(); e.preventDefault(); }
        });
    }

    toggleFullMap() {
        const rightPanel = document.getElementById('right-panel');
        if (rightPanel) {
            rightPanel.classList.toggle('collapsed');
            setTimeout(() => mapEngine.map?.invalidateSize(), 300);
        }
    }
}

// Global instance
const ui = new UIController();
