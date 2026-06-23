// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — Scenario Engine
// What-If parameter perturbation and comparison system
// ═══════════════════════════════════════════════════════════════

class ScenarioEngine {
    constructor() {
        this.active = false;
        this.params = {};
        this.listeners = [];
        this.comparisonMode = 'split'; // 'split' | 'difference' | 'overlay'
    }

    init() {
        this.resetParams();
        this.buildUI();
    }

    resetParams() {
        this.params = {};
        for (const [key, def] of Object.entries(CONFIG.scenario.params)) {
            this.params[key] = def.default;
        }
    }

    // ─── Build Scenario Sliders UI ──────────────────────────
    buildUI() {
        const container = document.getElementById('scenario-sliders');
        if (!container) return;

        let html = '<div class="scenario-controls">';

        // Preset buttons
        html += '<div class="scenario-presets">';
        html += '<div class="scenario-section-title">Quick Presets</div>';
        for (const [key, preset] of Object.entries(CONFIG.scenario.presets)) {
            html += `<button class="preset-btn" data-preset="${key}" onclick="scenarioEngine.applyPreset('${key}')">${preset.label}</button>`;
        }
        html += '</div>';

        // Parameter sliders
        html += '<div class="scenario-section-title" style="margin-top:16px">Custom Parameters</div>';
        for (const [key, def] of Object.entries(CONFIG.scenario.params)) {
            const id = `slider-${key}`;
            html += `
                <div class="slider-group">
                    <div class="slider-header">
                        <span class="slider-icon">${def.icon}</span>
                        <span class="slider-label">${def.label}</span>
                        <span class="slider-value" id="${id}-value">${def.default} ${def.unit}</span>
                    </div>
                    <input type="range" 
                        id="${id}" 
                        class="scenario-slider"
                        min="${def.min}" max="${def.max}" step="${def.step}" value="${def.default}"
                        oninput="scenarioEngine.onSliderChange('${key}', this.value)">
                    <div class="slider-range">
                        <span>${def.min} ${def.unit}</span>
                        <span>${def.max} ${def.unit}</span>
                    </div>
                </div>
            `;
        }

        // Action buttons
        html += `
            <div class="scenario-actions">
                <button class="btn btn-primary" onclick="scenarioEngine.runScenario()">
                    <span class="btn-icon">▶</span> Run Scenario
                </button>
                <button class="btn btn-secondary" onclick="scenarioEngine.resetAndApply()">
                    <span class="btn-icon">↺</span> Reset
                </button>
                <button class="btn btn-outline" onclick="scenarioEngine.downloadReport()">
                    <span class="btn-icon">📥</span> Download Report
                </button>
            </div>
        `;

        // Comparison mode toggle
        html += `
            <div class="comparison-toggle">
                <div class="scenario-section-title">Comparison View</div>
                <div class="toggle-group">
                    <button class="toggle-btn active" data-mode="split" onclick="scenarioEngine.setComparisonMode('split')">Split View</button>
                    <button class="toggle-btn" data-mode="difference" onclick="scenarioEngine.setComparisonMode('difference')">Difference</button>
                    <button class="toggle-btn" data-mode="overlay" onclick="scenarioEngine.setComparisonMode('overlay')">Overlay</button>
                </div>
            </div>
        `;

        html += '</div>';
        container.innerHTML = html;
    }

    // ─── Slider Change Handler ──────────────────────────────
    onSliderChange(key, value) {
        value = parseFloat(value);
        this.params[key] = value;
        
        const def = CONFIG.scenario.params[key];
        const valueEl = document.getElementById(`slider-${key}-value`);
        if (valueEl) {
            valueEl.textContent = `${value} ${def.unit}`;
            // Highlight if non-default
            valueEl.classList.toggle('modified', value !== def.default);
        }

        // Update simulator
        simulator.setScenarioParam(key, value);
        
        // Notify listeners
        this.notifyListeners();
    }

    // ─── Apply Preset ───────────────────────────────────────
    applyPreset(presetKey) {
        const preset = CONFIG.scenario.presets[presetKey];
        if (!preset) return;

        // Reset all first
        this.resetParams();

        // Apply preset values
        for (const [key, val] of Object.entries(preset)) {
            if (key === 'label') continue;
            if (this.params.hasOwnProperty(key)) {
                this.params[key] = val;
                
                // Update slider
                const slider = document.getElementById(`slider-${key}`);
                if (slider) slider.value = val;
                
                const def = CONFIG.scenario.params[key];
                const valueEl = document.getElementById(`slider-${key}-value`);
                if (valueEl) {
                    valueEl.textContent = `${val} ${def.unit}`;
                    valueEl.classList.add('modified');
                }

                simulator.setScenarioParam(key, val);
            }
        }

        // Highlight active preset button
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.preset === presetKey);
        });

        // Show notification
        this.showNotification(`Preset applied: ${preset.label}`, 'info');
        this.notifyListeners();
    }

    // ─── Reset and Apply ────────────────────────────────────
    resetAndApply() {
        this.resetParams();
        simulator.resetScenario();

        // Reset all sliders
        for (const [key, def] of Object.entries(CONFIG.scenario.params)) {
            const slider = document.getElementById(`slider-${key}`);
            if (slider) slider.value = def.default;
            const valueEl = document.getElementById(`slider-${key}-value`);
            if (valueEl) {
                valueEl.textContent = `${def.default} ${def.unit}`;
                valueEl.classList.remove('modified');
            }
        }

        document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
        this.showNotification('Scenario reset to baseline', 'info');
        this.notifyListeners();
    }

    // ─── Run Scenario ───────────────────────────────────────
    runScenario() {
        this.active = true;
        
        // Show AI inference animation
        mapEngine.showScanAnimation();

        // Enable split view
        if (this.comparisonMode === 'split') {
            mapEngine.setSplitMode(true);
        }

        // Update data
        simulator.update();
        
        // Show results after "processing"
        setTimeout(() => {
            this.updateResults();
            this.showNotification('Scenario computation complete', 'success');
        }, 1500);

        this.notifyListeners();
    }

    // ─── Update Results Panel ───────────────────────────────
    updateResults() {
        const stats = simulator.getStatistics();
        const resultsEl = document.getElementById('scenario-results');
        if (!resultsEl) return;

        const droughtDelta = stats.s_droughtPct - stats.droughtPct;
        const floodDelta = stats.s_floodPct - stats.floodPct;

        resultsEl.innerHTML = `
            <div class="results-card">
                <div class="results-title">📊 Scenario Impact Summary</div>
                <div class="results-grid">
                    <div class="result-item ${droughtDelta > 5 ? 'alert' : ''}">
                        <span class="result-label">🏜️ Drought-prone Area</span>
                        <span class="result-value">${stats.s_droughtPct.toFixed(1)}%</span>
                        <span class="result-delta ${droughtDelta > 0 ? 'negative' : 'positive'}">
                            ${droughtDelta > 0 ? '▲' : '▼'} ${Math.abs(droughtDelta).toFixed(1)}%
                        </span>
                    </div>
                    <div class="result-item ${floodDelta > 5 ? 'alert' : ''}">
                        <span class="result-label">🌊 Flood Risk Area</span>
                        <span class="result-value">${stats.s_floodPct.toFixed(1)}%</span>
                        <span class="result-delta ${floodDelta > 0 ? 'negative' : 'positive'}">
                            ${floodDelta > 0 ? '▲' : '▼'} ${Math.abs(floodDelta).toFixed(1)}%
                        </span>
                    </div>
                    <div class="result-item">
                        <span class="result-label">🌡️ Additional Districts Affected</span>
                        <span class="result-value">${Math.abs(stats.scenarioDroughtDelta)}</span>
                        <span class="result-delta ${stats.scenarioDroughtDelta > 0 ? 'negative' : 'positive'}">
                            ${stats.scenarioDroughtDelta > 0 ? 'More drought' : 'Reduced drought'}
                        </span>
                    </div>
                </div>
            </div>
        `;
        resultsEl.classList.add('visible');
    }

    // ─── Comparison Mode ────────────────────────────────────
    setComparisonMode(mode) {
        this.comparisonMode = mode;
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });
        
        mapEngine.setSplitMode(mode === 'split');
    }

    // ─── Download Report ────────────────────────────────────
    downloadReport() {
        const csv = simulator.generateCSVReport(true);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `climate_twin_scenario_report_${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        this.showNotification('Report downloaded successfully', 'success');
    }

    // ─── Notifications ──────────────────────────────────────
    showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const icons = { info: 'ℹ️', success: '✅', warning: '⚠️', error: '❌' };
        const notif = document.createElement('div');
        notif.className = `notification ${type}`;
        notif.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> ${message}`;
        container.appendChild(notif);

        setTimeout(() => notif.classList.add('visible'), 50);
        setTimeout(() => {
            notif.classList.remove('visible');
            setTimeout(() => notif.remove(), 300);
        }, 4000);
    }

    // ─── Event Listeners ────────────────────────────────────
    onChange(callback) {
        this.listeners.push(callback);
    }

    notifyListeners() {
        this.listeners.forEach(cb => cb(this.params));
    }
}

// Global instance
const scenarioEngine = new ScenarioEngine();
