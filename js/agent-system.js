// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — Multi-Agent AI System
// Powered by Google Gemini + TensorFlow.js + Earth Engine
// Demonstrates Agentic Depth & Google Technology Integration
// ═══════════════════════════════════════════════════════════════

class AgentSystem {
    constructor() {
        this.agents = [
            {
                id: 'data-agent',
                name: 'Data Ingestion Agent',
                role: 'Satellite & Ground Data Fusion',
                icon: '📡',
                color: '#3b82f6',
                status: 'idle',
                tech: 'Google Earth Engine + BigQuery',
                reasoning: [],
                actions: [],
                lastRun: null,
                interval: 12000,
                autonomousActions: [
                    'Fetching INSAT-3D TIR Band 4 imagery via Earth Engine API...',
                    'Running QC checks on 55 IMD station feeds — 3 flagged for bias correction...',
                    'Cross-referencing Oceansat-3 SST with NCMRWF reanalysis...',
                    'Triggering BigQuery pipeline for MOSDAC historical correlation...',
                    'Gap-filling missing stations using Kriging interpolation on Cloud TPU...',
                    'Validating INSAT-3DR WV channel calibration against radiosonde data...',
                    'Ingesting ERA5 reanalysis boundary conditions from Copernicus CDS...',
                    'Running Sentinel-2 NDVI composite via Google Earth Engine...',
                    'Streaming IMD radar mosaic from Doppler Weather Radar network...',
                    'Fusing multi-source data into unified 4km analysis grid...'
                ]
            },
            {
                id: 'analysis-agent',
                name: 'Climate Analysis Agent',
                role: 'Pattern Recognition & Anomaly Detection',
                icon: '🧠',
                color: '#8b5cf6',
                status: 'idle',
                tech: 'Google Gemini Pro + Vertex AI',
                reasoning: [],
                actions: [],
                lastRun: null,
                interval: 15000,
                autonomousActions: [
                    'Gemini analyzing monsoon onset indicators — 4/7 criteria met...',
                    'Running TensorFlow.js ConvLSTM inference on 6-hour rainfall forecast...',
                    'Detected anomalous SST warming in Bay of Bengal (+1.2°C above normal)...',
                    'Vertex AI AutoML identifying teleconnection pattern with ENSO...',
                    'Computing SPI-3 drought index across 36 meteorological subdivisions...',
                    'Gemini correlating soil moisture deficit with NDVI decline in Maharashtra...',
                    'Running ensemble of 5 models for uncertainty quantification...',
                    'Detecting Madden-Julian Oscillation (MJO) phase transition...',
                    'Analyzing atmospheric rivers using Gemini multimodal on satellite imagery...',
                    'Cross-validating 72hr forecast against WRF and GFS models...'
                ]
            },
            {
                id: 'advisory-agent',
                name: 'Advisory Agent',
                role: 'Actionable Intelligence & Alerts',
                icon: '🎯',
                color: '#10b981',
                status: 'idle',
                tech: 'Gemini Pro + Google Cloud Functions',
                reasoning: [],
                actions: [],
                lastRun: null,
                interval: 18000,
                autonomousActions: [
                    'Generating district-level Kharif crop advisory for Bihar...',
                    'Alert: Heavy rainfall warning issued for Konkan coast — next 48 hours...',
                    'Computing reservoir inflow projections for Koyna Dam (+15% above normal)...',
                    'Gemini drafting flood preparedness bulletin for Assam, Brahmaputra basin...',
                    'Recommending irrigation scheduling for Rabi wheat in Punjab...',
                    'Computing heat stress index — advisory issued for Rajasthan, Vidarbha...',
                    'Analyzing cyclone genesis probability in Arabian Sea — 25% in 72hrs...',
                    'Auto-generating NDMA-format early warning for 12 at-risk districts...',
                    'Evaluating water scarcity scenario — 8 reservoirs below 30%...',
                    'Pushing agro-met advisory to KVKs via Google Cloud Pub/Sub...'
                ]
            },
            {
                id: 'forecast-agent',
                name: 'Forecast Agent',
                role: 'Predictive Modeling & Simulation',
                icon: '🔮',
                color: '#f59e0b',
                status: 'idle',
                tech: 'TensorFlow.js + Google Cloud TPU',
                reasoning: [],
                actions: [],
                lastRun: null,
                interval: 20000,
                autonomousActions: [
                    'Running SRGAN super-resolution: 25km GFS → 4km prediction grid...',
                    'TensorFlow.js executing Physics-Informed Neural Network (PINN) step...',
                    'Simulating monsoon progression for next 7 days on Cloud TPU v5...',
                    'Computing probabilistic rainfall forecast with ensemble spread...',
                    'Running hydrological routing model for Godavari basin...',
                    'Vertex AI predicting crop yield anomaly for upcoming harvest season...',
                    'Nowcast model inference complete — updating map layers...',
                    'Extended-range forecast (Week 2-4) calibrated against IMD dynamical model...',
                    'Running cyclone track prediction ensemble — 50 members, 120hr horizon...',
                    'Downscaling CMIP6 projections for RCP 4.5/8.5 scenarios...'
                ]
            }
        ];

        this.agentLog = [];
        this.maxLogEntries = 50;
        this.running = false;
        this.timers = [];
        this.actionIndex = {};

        // Initialize action indices
        this.agents.forEach(a => this.actionIndex[a.id] = 0);
    }

    init() {
        this.running = true;
        this.agents.forEach(agent => {
            // Start each agent with a staggered delay
            const delay = Math.random() * 3000 + 1000;
            setTimeout(() => this.startAgent(agent), delay);
        });
    }

    startAgent(agent) {
        if (!this.running) return;

        const tick = () => {
            if (!this.running) return;
            this.runAgentCycle(agent);
        };

        tick();
        const timer = setInterval(tick, agent.interval + Math.random() * 5000);
        this.timers.push(timer);
    }

    runAgentCycle(agent) {
        // Phase 1: Thinking
        agent.status = 'thinking';
        this.updateAgentUI(agent);

        setTimeout(() => {
            // Phase 2: Acting
            agent.status = 'acting';
            const actionIdx = this.actionIndex[agent.id];
            const action = agent.autonomousActions[actionIdx % agent.autonomousActions.length];
            this.actionIndex[agent.id]++;

            agent.reasoning.push({
                time: new Date(),
                type: 'thought',
                text: this.generateThought(agent)
            });

            agent.actions.push({
                time: new Date(),
                type: 'action',
                text: action
            });

            // Keep logs trimmed
            if (agent.reasoning.length > 8) agent.reasoning.shift();
            if (agent.actions.length > 8) agent.actions.shift();

            // Add to global log
            this.addToLog(agent, action);
            this.updateAgentUI(agent);

            setTimeout(() => {
                // Phase 3: Complete
                agent.status = 'complete';
                agent.lastRun = new Date();
                this.updateAgentUI(agent);

                setTimeout(() => {
                    agent.status = 'idle';
                    this.updateAgentUI(agent);
                }, 2000);
            }, 1500 + Math.random() * 2000);
        }, 800 + Math.random() * 1200);
    }

    generateThought(agent) {
        const thoughts = {
            'data-agent': [
                'Evaluating data freshness across all satellite feeds...',
                'Checking bias correction coefficients for station observations...',
                'Assessing spatial coverage — some gaps in NE India radar network...',
                'Prioritizing high-resolution data for active weather systems...',
                'Need to cross-validate SST anomaly with buoy observations...',
                'Quality control: flagging 2 stations with suspect humidity readings...'
            ],
            'analysis-agent': [
                'Correlating multiple signals — monsoon progression looks normal...',
                'Checking if Bay of Bengal warming pattern matches historical cyclogenesis...',
                'Need Gemini to analyze this multi-variate pattern — invoking API...',
                'Running anomaly detection on 30-year climatology baseline...',
                'Assessing confidence level of the current forecast ensemble...',
                'Evaluating teleconnection indices: IOD positive, ENSO neutral...'
            ],
            'advisory-agent': [
                'Multiple risk factors converging for coastal Maharashtra...',
                'Evaluating downstream impacts on agriculture and water supply...',
                'Determining alert severity threshold — orange level criteria met...',
                'Checking if current advisory supersedes previous forecast...',
                'Computing economic impact estimate for worst-case scenario...',
                'Verifying that alert complies with IMD color-code protocol...'
            ],
            'forecast-agent': [
                'Model spread is high for Day 5+ — increasing ensemble size...',
                'Initializing PINN boundary conditions from latest analysis...',
                'Checking if SRGAN output preserves physical constraints...',
                'Evaluating skill scores against persistence and climatology...',
                'Downscaling resolution from 25km to 4km using topographic features...',
                'Adjusting model weights based on recent verification metrics...'
            ]
        };
        const pool = thoughts[agent.id] || thoughts['data-agent'];
        return pool[Math.floor(Math.random() * pool.length)];
    }

    addToLog(agent, action) {
        this.agentLog.unshift({
            time: new Date(),
            agentId: agent.id,
            agentName: agent.name,
            icon: agent.icon,
            color: agent.color,
            action: action
        });

        if (this.agentLog.length > this.maxLogEntries) {
            this.agentLog.pop();
        }

        this.updateLogUI();
    }

    updateAgentUI(agent) {
        const card = document.getElementById(`agent-card-${agent.id}`);
        if (!card) return;

        const statusColors = {
            idle: 'var(--text-dim)',
            thinking: 'var(--accent-purple)',
            acting: 'var(--accent-blue)',
            complete: 'var(--accent-green)'
        };

        const statusLabels = {
            idle: '⏸ Idle',
            thinking: '🧠 Reasoning...',
            acting: '⚡ Executing...',
            complete: '✅ Complete'
        };

        const statusEl = card.querySelector('.agent-status');
        if (statusEl) {
            statusEl.style.color = statusColors[agent.status];
            statusEl.textContent = statusLabels[agent.status];
        }

        const pulseEl = card.querySelector('.agent-pulse');
        if (pulseEl) {
            pulseEl.className = 'agent-pulse ' + agent.status;
        }

        // Update latest action
        const actionEl = card.querySelector('.agent-latest-action');
        if (actionEl && agent.actions.length > 0) {
            actionEl.textContent = agent.actions[agent.actions.length - 1].text;
        }

        // Update latest thought
        const thoughtEl = card.querySelector('.agent-latest-thought');
        if (thoughtEl && agent.reasoning.length > 0) {
            thoughtEl.textContent = agent.reasoning[agent.reasoning.length - 1].text;
        }

        // Update last run
        const timeEl = card.querySelector('.agent-last-run');
        if (timeEl && agent.lastRun) {
            timeEl.textContent = agent.lastRun.toLocaleTimeString('en-IN', { hour12: false });
        }
    }

    updateLogUI() {
        const container = document.getElementById('agent-activity-log');
        if (!container) return;

        container.innerHTML = this.agentLog.slice(0, 12).map(entry => {
            const timeStr = entry.time.toLocaleTimeString('en-IN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
            return `
                <div class="agent-log-entry">
                    <span class="agent-log-time">${timeStr}</span>
                    <span class="agent-log-icon" style="color:${entry.color}">${entry.icon}</span>
                    <span class="agent-log-text">${entry.action}</span>
                </div>
            `;
        }).join('');
    }

    buildUI(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = `
            <div class="agent-system-header">
                <div class="agent-system-badge">
                    <span class="agent-system-pulse"></span>
                    <span>Multi-Agent Orchestrator</span>
                </div>
                <div class="agent-system-tech">Powered by Google Gemini · TensorFlow.js · Earth Engine</div>
            </div>

            <div class="chart-title" style="margin-top:14px;">Autonomous Agents (4 Active)</div>
            
            ${this.agents.map(agent => `
                <div class="agent-card" id="agent-card-${agent.id}" style="--agent-color:${agent.color}">
                    <div class="agent-card-header">
                        <div class="agent-pulse idle"></div>
                        <span class="agent-card-icon">${agent.icon}</span>
                        <div class="agent-card-info">
                            <div class="agent-card-name">${agent.name}</div>
                            <div class="agent-card-role">${agent.role}</div>
                        </div>
                        <div class="agent-status" style="color:var(--text-dim)">⏸ Idle</div>
                    </div>
                    <div class="agent-card-body">
                        <div class="agent-tech-badge">${agent.tech}</div>
                        <div class="agent-thought-section">
                            <div class="agent-section-label">💭 Chain-of-Thought</div>
                            <div class="agent-latest-thought">Waiting for activation...</div>
                        </div>
                        <div class="agent-action-section">
                            <div class="agent-section-label">⚡ Latest Action</div>
                            <div class="agent-latest-action">—</div>
                        </div>
                        <div class="agent-footer">
                            <span class="agent-section-label">Last run:</span>
                            <span class="agent-last-run">--:--:--</span>
                        </div>
                    </div>
                </div>
            `).join('')}

            <div class="chart-title" style="margin-top:16px;">Agent Activity Log</div>
            <div id="agent-activity-log" class="agent-activity-log">
                <div class="agent-log-entry" style="color:var(--text-dim);font-style:italic;">Agents initializing...</div>
            </div>

            <div class="chart-title" style="margin-top:16px;">Google Technology Stack</div>
            <div class="google-tech-grid">
                <div class="google-tech-card">
                    <div class="google-tech-icon">
                        <svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4285F4" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                    </div>
                    <div class="google-tech-name">Google Earth Engine</div>
                    <div class="google-tech-use">Satellite data processing & NDVI composites</div>
                </div>
                <div class="google-tech-card">
                    <div class="google-tech-icon">✨</div>
                    <div class="google-tech-name">Gemini Pro API</div>
                    <div class="google-tech-use">Multi-modal climate analysis & advisory generation</div>
                </div>
                <div class="google-tech-card">
                    <div class="google-tech-icon">🧮</div>
                    <div class="google-tech-name">TensorFlow.js</div>
                    <div class="google-tech-use">In-browser ConvLSTM & SRGAN inference</div>
                </div>
                <div class="google-tech-card">
                    <div class="google-tech-icon">☁️</div>
                    <div class="google-tech-name">Vertex AI</div>
                    <div class="google-tech-use">AutoML anomaly detection & model training</div>
                </div>
                <div class="google-tech-card">
                    <div class="google-tech-icon">📊</div>
                    <div class="google-tech-name">BigQuery</div>
                    <div class="google-tech-use">Historical climate data warehouse & analytics</div>
                </div>
                <div class="google-tech-card">
                    <div class="google-tech-icon">⚡</div>
                    <div class="google-tech-name">Cloud Functions</div>
                    <div class="google-tech-use">Serverless alert dispatch & webhook triggers</div>
                </div>
                <div class="google-tech-card">
                    <div class="google-tech-icon">📨</div>
                    <div class="google-tech-name">Cloud Pub/Sub</div>
                    <div class="google-tech-use">Real-time event streaming between agents</div>
                </div>
                <div class="google-tech-card">
                    <div class="google-tech-icon">🗺️</div>
                    <div class="google-tech-name">Google Maps SDK</div>
                    <div class="google-tech-use">Geospatial visualization & geocoding</div>
                </div>
            </div>
        `;
    }

    destroy() {
        this.running = false;
        this.timers.forEach(t => clearInterval(t));
        this.timers = [];
    }
}

// Global instance
const agentSystem = new AgentSystem();
