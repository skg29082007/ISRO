// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — Main Application Controller
// Orchestrates all modules and manages the update cycle
// ═══════════════════════════════════════════════════════════════

class App {
    constructor() {
        this.ready = false;
        this.updateInterval = null;
        this.updateCycle = 0;
    }

    // ─── Initialize Application ─────────────────────────────
    async init() {
        console.log('🛰️ ISRO Climate Digital Twin — Initializing...');

        try {
            // 1. Load data files
            const [stationsData, reservoirsData] = await Promise.all([
                this.loadJSON('data/stations.json'),
                this.loadJSON('data/reservoirs.json')
            ]);
            console.log(`📡 Loaded ${stationsData.length} stations, ${reservoirsData.length} reservoirs`);

            // 2. Initialize data simulator
            await simulator.init(stationsData, reservoirsData);
            console.log('🌍 Data simulator initialized');

            // 3. First data update
            simulator.update();
            console.log('📊 Initial climate grid computed');

            // 4. Initialize map
            mapEngine.init();
            mapEngine.addStationMarkers(simulator.stations);
            mapEngine.addReservoirMarkers(simulator.reservoirs);
            mapEngine.updateOverlay(simulator.grid, 'rainfall', false);
            console.log('🗺️ Map engine initialized');

            // 5. Initialize charts
            chartManager.init();
            console.log('📈 Chart manager initialized');

            // 6. Initialize scenario engine
            scenarioEngine.init();
            scenarioEngine.onChange(() => this.onScenarioChange());
            console.log('🔬 Scenario engine initialized');

            // 7. Initialize impact modules
            impactModules.init();
            console.log('⚡ Impact modules initialized');

            // 8. Initialize UI
            ui.init();
            ui.updateClimatePanel();
            console.log('🎨 UI controller initialized');

            // 9. Setup architecture layer click handler
            window.archLayerClick = (module) => {
                if (module) ui.switchModule(module);
            };

            // 10. Initialize Lucide icons
            if (window.lucide) {
                window.lucide.createIcons();
            }

            // 11. Start update cycle
            this.startUpdateCycle();

            // 11. Mark ready
            this.ready = true;
            this.showSystemReady();
            console.log('✅ ISRO Climate Digital Twin — Ready!');

        } catch (error) {
            console.error('❌ Initialization failed:', error);
            this.showError(error);
        }
    }

    // ─── Load JSON File ─────────────────────────────────────
    async loadJSON(path) {
        const response = await fetch(path);
        if (!response.ok) throw new Error(`Failed to load ${path}: ${response.status}`);
        return response.json();
    }

    // ─── Main Update Cycle ──────────────────────────────────
    startUpdateCycle() {
        this.updateInterval = setInterval(() => {
            if (!ui.playing) return;
            this.update();
        }, CONFIG.animation.dataUpdateInterval);
    }

    update() {
        this.updateCycle++;

        // 1. Advance simulation
        simulator.update();

        // 2. Update map overlay (lightweight canvas redraw)
        const layer = mapEngine.activeLayer;
        mapEngine.updateOverlay(simulator.grid, layer, false);

        // Update split view if active
        if (mapEngine.splitMode) {
            mapEngine.updateSplitOverlay(simulator.grid, layer);
        }

        // 3. Update station/reservoir markers only every 5th cycle (expensive DOM ops)
        if (this.updateCycle % 5 === 0) {
            mapEngine.addStationMarkers(simulator.stations);
            mapEngine.addReservoirMarkers(simulator.reservoirs);
        }

        // 4. Update climate panel stats
        ui.updateClimatePanel();

        // 5. Update active module (only on every other cycle to save CPU)
        if (ui.activeModule === 'impact' && this.updateCycle % 2 === 0) {
            impactModules.update(scenarioEngine.active);
        }

        // 6. Random alerts (low frequency)
        if (this.updateCycle % 3 === 0) this.checkAlerts();
    }

    // ─── Scenario Change Handler ────────────────────────────
    onScenarioChange() {
        if (!simulator.grid) return;
        simulator.update();

        const layer = mapEngine.activeLayer;
        mapEngine.updateOverlay(simulator.grid, layer, false);

        if (mapEngine.splitMode) {
            mapEngine.updateSplitOverlay(simulator.grid, layer);
        }

        if (ui.activeModule === 'scenario') {
            scenarioEngine.updateResults();
        }
    }

    // ─── Check for Alert Conditions ─────────────────────────
    checkAlerts() {
        const stats = simulator.getStatistics();
        
        // Random cyclone alert (rare)
        if (Math.random() < 0.005) {
            scenarioEngine.showNotification(
                '🌀 Low pressure system detected over Bay of Bengal (86°E, 14°N). Monitoring for cyclogenesis.',
                'warning'
            );
        }

        // Heatwave alert
        if (stats.maxTemperature > 44) {
            scenarioEngine.showNotification(
                `🔥 Heatwave alert: Maximum temperature ${stats.maxTemperature.toFixed(1)}°C recorded in NW India.`,
                'warning'
            );
        }
    }

    // ─── System Ready UI ────────────────────────────────────
    showSystemReady() {
        // Update status indicators
        const statusEl = document.getElementById('system-status');
        if (statusEl) {
            if (window.apiService && window.apiService.initialized) {
                statusEl.innerHTML = '<span class="status-led live"></span> LIVE API DATA';
                statusEl.style.color = '#00ffcc';
            } else {
                statusEl.innerHTML = '<span class="status-led live"></span> SYSTEM NOMINAL';
            }
            statusEl.classList.add('live');
        }

        // Remove loading overlay
        const loader = document.getElementById('loading-overlay');
        if (loader) {
            loader.classList.add('fade-out');
            setTimeout(() => loader.remove(), 800);
        }

        // Show welcome notification
        setTimeout(() => {
            scenarioEngine.showNotification(
                '🛰️ Climate Digital Twin operational — Processing INSAT-3D imagery and 55 IMD stations',
                'success'
            );
        }, 1500);
    }

    showError(error) {
        const loader = document.getElementById('loading-overlay');
        if (loader) {
            loader.innerHTML = `
                <div class="loading-content error">
                    <div class="loading-icon">❌</div>
                    <div class="loading-text">Initialization Error</div>
                    <div class="loading-sub">${error.message}</div>
                    <button onclick="location.reload()" class="btn btn-primary" style="margin-top:16px">Retry</button>
                </div>
            `;
        }
    }
}

// ─── Bootstrap ──────────────────────────────────────────────
const app = new App();
document.addEventListener('DOMContentLoaded', () => app.init());
