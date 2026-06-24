// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — Data Simulator
// Generates realistic Indian climate data anchored to climatology
// ═══════════════════════════════════════════════════════════════

class DataSimulator {
    constructor() {
        this.simTime = Date.now();
        this.simSpeed = 360;  // 1 real second = 360 sim seconds (6 min)
        this.lastUpdate = Date.now();
        this.grid = null;
        this.scenarioGrid = null;
        this.stations = [];
        this.reservoirs = [];
        this.scenarioParams = {};
        this.noiseCache = new Map();
        this.initialized = false;
    }

    // ─── Initialize with Data ───────────────────────────────
    async init(stationsData, reservoirsData) {
        this.stations = stationsData;
        this.reservoirs = reservoirsData;
        this.resetScenario();
        this.buildGrid();
        this.initialized = true;
        
        // Start real data fetch
        if (window.apiService) {
            window.apiService.fetchRealData(this.stations);
        }
    }

    resetScenario() {
        this.scenarioParams = {};
        for (const [key, def] of Object.entries(CONFIG.scenario.params)) {
            this.scenarioParams[key] = def.default;
        }
    }

    setScenarioParam(key, value) {
        this.scenarioParams[key] = value;
    }

    applyPreset(presetKey) {
        this.resetScenario();
        const preset = CONFIG.scenario.presets[presetKey];
        if (preset) {
            for (const [key, val] of Object.entries(preset)) {
                if (key !== 'label' && this.scenarioParams.hasOwnProperty(key)) {
                    this.scenarioParams[key] = val;
                }
            }
        }
    }

    // ─── Build Climate Grid ─────────────────────────────────
    buildGrid() {
        const { latMin, latMax, lonMin, lonMax, resolution } = CONFIG.grid;
        const rows = Math.ceil((latMax - latMin) / resolution);
        const cols = Math.ceil((lonMax - lonMin) / resolution);
        
        this.grid = {
            rows, cols, resolution,
            latMin, lonMin,
            cells: []
        };

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const lat = latMin + r * resolution + resolution / 2;
                const lon = lonMin + c * resolution + resolution / 2;
                const isLand = INDIA_GEO.isLand(lat, lon);
                const isOcean = INDIA_GEO.isOcean(lat, lon);
                const zone = INDIA_GEO.getClimateZone(lat, lon);
                const state = INDIA_GEO.getState(lat, lon);

                this.grid.cells.push({
                    row: r, col: c, lat, lon,
                    isLand, isOcean,
                    zone, state: state ? state.abbr : null,
                    stateName: state ? state.name : null,
                    // Climate variables (updated each cycle)
                    rainfall: 0, temperature: 0, humidity: 0,
                    windSpeed: 0, windDir: 0, sst: 0,
                    soilMoisture: 0, ndvi: 0, cloudCover: 0,
                    pressure: 0,
                    // Scenario-perturbed values
                    s_rainfall: 0, s_temperature: 0, s_humidity: 0,
                    s_soilMoisture: 0, s_ndvi: 0, s_droughtSpi: 0,
                    s_floodRisk: 0,
                    // Derived indices
                    droughtSpi: 0, floodRisk: 0,
                    idwWeights: []
                });
            }
        }

        // Pre-calculate IDW weights for each cell against all stations
        if (this.stations && this.stations.length > 0) {
            for (const cell of this.grid.cells) {
                if (!cell.isLand && !cell.isOcean) continue;
                let totalWeight = 0;
                for (const st of this.stations) {
                    const dx = cell.lon - st.lon;
                    const dy = cell.lat - st.lat;
                    let d2 = dx*dx + dy*dy;
                    if (d2 < 0.0001) d2 = 0.0001;
                    const weight = 1.0 / (d2 * d2); // IDW Power 4
                    cell.idwWeights.push({ id: st.id, weight });
                    totalWeight += weight;
                }
                // Normalize
                cell.idwWeights.forEach(w => w.weight /= totalWeight);
            }
        }
    }

    noise2D(x, y, seed = 0) {
        const key = `${Math.floor(x*100)}_${Math.floor(y*100)}_${seed}`;
        if (this.noiseCache.has(key)) return this.noiseCache.get(key);
        
        // Simple hash-based noise
        let n = Math.sin(x * 12.9898 + y * 78.233 + seed * 43.758) * 43758.5453;
        n = n - Math.floor(n);
        
        // Smooth with neighbors
        const n2 = Math.sin((x+0.5) * 12.9898 + y * 78.233 + seed * 43.758) * 43758.5453;
        const n3 = Math.sin(x * 12.9898 + (y+0.5) * 78.233 + seed * 43.758) * 43758.5453;
        n = (n + (n2 - Math.floor(n2)) + (n3 - Math.floor(n3))) / 3;
        
        // Cache (limit size)
        if (this.noiseCache.size > 50000) this.noiseCache.clear();
        this.noiseCache.set(key, n);
        return n;
    }

    // Multi-octave noise for natural patterns
    fractalNoise(x, y, octaves = 3, seed = 0) {
        let value = 0, amplitude = 1, frequency = 1, maxValue = 0;
        for (let i = 0; i < octaves; i++) {
            value += this.noise2D(x * frequency, y * frequency, seed + i * 100) * amplitude;
            maxValue += amplitude;
            amplitude *= 0.5;
            frequency *= 2;
        }
        return value / maxValue;
    }

    // ─── Get Current Simulation Time Info ───────────────────
    getTimeInfo() {
        const d = new Date(this.simTime);
        const month = d.getMonth(); // 0-11
        const dayOfYear = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
        const hourOfDay = d.getHours() + d.getMinutes() / 60;
        const monsoonPhase = this.getMonsoonPhase(dayOfYear);
        return { date: d, month, dayOfYear, hourOfDay, monsoonPhase };
    }

    getMonsoonPhase(dayOfYear) {
        // Monsoon onset ~June 1 (day 152), withdrawal ~Sep 30 (day 273)
        if (dayOfYear < 135) return 'pre-monsoon';
        if (dayOfYear < 155) return 'onset';
        if (dayOfYear < 270) return 'active';
        if (dayOfYear < 290) return 'withdrawal';
        if (dayOfYear < 335) return 'post-monsoon';
        return 'winter';
    }

    // ─── Baseline Monthly Climatology ───────────────────────
    getMonthlyClimatology(lat, lon, month) {
        const zone = INDIA_GEO.getClimateZone(lat, lon);
        
        // Monthly mean temperature (°C) - latitude-based with zone corrections
        const baseTempByMonth = [18, 20, 25, 30, 34, 33, 30, 29, 29, 27, 23, 19];
        const latFactor = Math.max(0, (lat - 8) / 30); // 0 at 8°N, ~1 at 38°N
        let temp = baseTempByMonth[month] - latFactor * 12 + zone.tempAdj;
        
        // Elevation correction (-6.5°C per 1000m)
        const elevation = this.estimateElevation(lat, lon);
        temp -= elevation * 0.0065;

        // Monthly rainfall (mm/month) - monsoon-driven
        const baseRainByMonth = [10, 12, 15, 25, 45, 120, 220, 200, 150, 65, 25, 10];
        let rain = baseRainByMonth[month] * zone.rainMult;
        
        // NE monsoon for Tamil Nadu (Oct-Nov)
        if (month >= 9 && month <= 10 && lat < 14 && lon > 78 && lon < 82) {
            rain = 150 + Math.random() * 80;
        }

        // Humidity
        const humidity = 30 + rain * 0.2 + (100 - Math.abs(lat - 15) * 2);

        return {
            temperature: Math.max(-5, Math.min(50, temp)),
            rainfall: Math.max(0, rain / 30),  // Convert to mm/day
            humidity: Math.max(20, Math.min(98, humidity))
        };
    }

    estimateElevation(lat, lon) {
        // Rough elevation model (meters)
        if (lat > 32 && lon > 74 && lon < 80) return 3000 + (lat - 32) * 500; // Himalayas
        if (lat > 29 && lon > 76 && lon < 82) return 1500 + (lat - 29) * 400; // Sub-Himalayas
        if (lat > 25 && lon > 91 && lon < 95) return 800; // NE hills
        if (lat > 10 && lat < 21 && lon > 73 && lon < 76) return 600 + Math.random() * 400; // Western Ghats
        if (lat > 14 && lat < 22 && lon > 75 && lon < 80) return 500; // Deccan Plateau
        if (lat > 10 && lat < 13 && lon > 76 && lon < 78) return 800; // Nilgiris
        return 100 + Math.random() * 100; // Plains
    }

    // ─── Update Climate Grid ────────────────────────────────
    update() {
        const now = Date.now();
        const dt = (now - this.lastUpdate) / 1000; // real seconds elapsed
        this.lastUpdate = now;

        if (window.ui) {
            if (window.ui.playing) {
                window.ui.timelinePosition += (dt * this.simSpeed) / 3600;
                if (window.ui.timelinePosition > 6) window.ui.timelinePosition = -24; // loop back
                const slider = document.getElementById('timeline-slider');
                if (slider) slider.value = window.ui.timelinePosition;
                window.ui.updateTimelineLabel();
            }
            this.simTime = Date.now() + window.ui.timelinePosition * 3600000;
        } else {
            this.simTime += dt * this.simSpeed * 1000;
        }

        if (!this.grid) return;

        const time = this.getTimeInfo();
        const timeSeed = Math.floor(this.simTime / 3600000); // Changes hourly

        for (const cell of this.grid.cells) {
            if (!cell.isLand && !cell.isOcean) continue;
            this.updateCell(cell, time, timeSeed);
            this.updateCellScenario(cell, time, timeSeed);
        }

        this.updateStations(time, timeSeed);
        this.updateReservoirs(time);
    }

    // ─── Update Single Grid Cell ────────────────────────────
    updateCell(cell, time, timeSeed) {
        const clim = this.getMonthlyClimatology(cell.lat, cell.lon, time.month);
        const noise = this.fractalNoise(cell.lat * 0.5, cell.lon * 0.5, 3, timeSeed);
        const noise2 = this.fractalNoise(cell.lat * 0.3, cell.lon * 0.3, 2, timeSeed + 50);

        if (window.apiService && window.apiService.initialized) {
            // Real API Data Interpolation
            let t = 0, h = 0, r = 0, w = 0, c = 0;
            let valid = false;
            for (const hw of cell.idwWeights) {
                const data = window.apiService.getStationDataAtTime(hw.id, this.simTime);
                if (data) {
                    t += data.temp * hw.weight;
                    h += data.humidity * hw.weight;
                    r += data.rain * hw.weight;
                    w += data.wind * hw.weight;
                    c += data.cloud * hw.weight;
                    valid = true;
                }
            }
            if (valid) {
                cell.temperature = t;
                cell.humidity = h;
                cell.rainfall = r;
                cell.windSpeed = w;
                cell.cloudCover = c;
                // Keep procedural wind direction for now as Open-Meteo provides it but we didn't fetch it
                cell.windDir = 240 + (noise - 0.5) * 60; 
                
                if (cell.isOcean) {
                    const baseSst = 27 + (1 - Math.abs(cell.lat - 15) / 20) * 3;
                    cell.sst = baseSst + Math.sin(time.month * Math.PI / 6) * 2 + (noise - 0.5) * 1.5;
                }
            } else {
                this._proceduralUpdate(cell, time, clim, noise, noise2);
            }
        } else {
            this._proceduralUpdate(cell, time, clim, noise, noise2);
        }

        // Soil moisture (land only, accumulates from rainfall)
        if (cell.isLand) {
            const prevSoilM = cell.soilMoisture || 40;
            const rainContrib = cell.rainfall * 0.8;
            const evapLoss = (cell.temperature / 50) * 5;
            cell.soilMoisture = Math.min(100, Math.max(5, prevSoilM * 0.95 + rainContrib - evapLoss));
        }

        // NDVI (vegetation - responds slowly to rainfall)
        if (cell.isLand) {
            const prevNdvi = cell.ndvi || 0.3;
            const targetNdvi = Math.min(0.9, 0.1 + cell.soilMoisture / 120 + cell.rainfall / 100);
            cell.ndvi = prevNdvi * 0.98 + targetNdvi * 0.02; // Slow response
        }

        // Pressure (hPa)
        cell.pressure = 1013 - (cell.temperature - 25) * 0.5 + (noise - 0.5) * 5;
        if (time.monsoonPhase === 'active') cell.pressure -= 5; // Monsoon trough

        // Drought SPI (simplified - based on rainfall departure from normal)
        const normalRain = clim.rainfall;
        if (normalRain > 0) {
            cell.droughtSpi = (cell.rainfall - normalRain) / Math.max(normalRain * 0.5, 1);
            cell.droughtSpi = Math.max(-3, Math.min(3, cell.droughtSpi));
        }

        // Flood risk (based on cumulative rainfall intensity)
        cell.floodRisk = Math.min(4, Math.max(0, (cell.rainfall - 50) / 30));
        if (cell.rainfall > 100) cell.floodRisk = Math.min(4, cell.floodRisk + 1);
    }

    _proceduralUpdate(cell, time, clim, noise, noise2) {
        // Diurnal cycle
        const diurnalTemp = Math.sin((time.hourOfDay - 6) * Math.PI / 12) * 5; // ±5°C day/night
        const diurnalRain = Math.cos((time.hourOfDay - 15) * Math.PI / 12) * 0.3 + 0.7; // Afternoon peak

        // Temperature
        cell.temperature = clim.temperature + diurnalTemp + (noise - 0.5) * 4;

        // Rainfall (mm/day)
        let rainBase = clim.rainfall * diurnalRain;
        // Add spatial noise for convective systems
        const convective = Math.max(0, noise2 - 0.6) * 80;
        cell.rainfall = Math.max(0, rainBase + convective + (noise - 0.5) * 10);

        // Humidity
        cell.humidity = Math.min(98, Math.max(20, clim.humidity + (noise - 0.5) * 15 + cell.rainfall * 0.5));

        // Wind
        if (cell.isLand) {
            const monsoonStr = (time.month >= 5 && time.month <= 8) ? 1.0 : 0.3;
            cell.windDir = 240 + (noise - 0.5) * 60; // SW monsoon direction
            cell.windSpeed = (8 + noise * 15) * monsoonStr + (1 - monsoonStr) * (3 + noise * 8);
        }

        // SST (ocean cells only)
        if (cell.isOcean) {
            const baseSst = 27 + (1 - Math.abs(cell.lat - 15) / 20) * 3;
            cell.sst = baseSst + Math.sin(time.month * Math.PI / 6) * 2 + (noise - 0.5) * 1.5;
            cell.windSpeed = 10 + noise * 20;
            cell.windDir = 220 + (noise - 0.5) * 80;
        }

        // Cloud cover (correlated with rainfall)
        cell.cloudCover = Math.min(100, Math.max(0, cell.rainfall * 3 + cell.humidity * 0.3 + (noise - 0.5) * 20));
    }



    // ─── Update Cell with Scenario Perturbations ────────────
    updateCellScenario(cell, time, timeSeed) {
        const sp = this.scenarioParams;

        // Temperature perturbation
        cell.s_temperature = cell.temperature + (sp.temperature || 0);
        if (sp.urbanHeat && cell.isLand) {
            // Apply urban heat island near major cities
            for (const city of INDIA_GEO.cities) {
                if (city.pop === 'mega') {
                    const dist = Math.hypot(cell.lat - city.lat, cell.lon - city.lon);
                    if (dist < 1.5) cell.s_temperature += sp.urbanHeat * (1 - dist / 1.5);
                }
            }
        }

        // Rainfall perturbation
        const rainMult = 1 + (sp.rainfall || 0) / 100;
        cell.s_rainfall = Math.max(0, cell.rainfall * rainMult);

        // Monsoon delay shifts seasonal pattern
        if (sp.monsoonDelay && Math.abs(sp.monsoonDelay) > 0) {
            const delayFactor = 1 - Math.abs(sp.monsoonDelay) / 30;
            if ((time.month >= 5 && time.month <= 8)) {
                cell.s_rainfall *= delayFactor;
            }
        }

        // SST anomaly
        if (cell.isOcean) {
            if (cell.lon < 76) {
                cell.sst += (sp.sstArabian || 0);
            } else {
                cell.sst += (sp.sstBob || 0);
            }
        }

        // Humidity adjusted
        cell.s_humidity = Math.min(98, Math.max(20, cell.humidity + (sp.rainfall || 0) * 0.2 - (sp.temperature || 0) * 2));

        // Soil moisture
        cell.s_soilMoisture = Math.max(0, Math.min(100,
            cell.soilMoisture + (sp.soilMoisture || 0) + (sp.rainfall || 0) * 0.3
        ));

        // NDVI adjusted
        cell.s_ndvi = Math.max(0, Math.min(1, cell.ndvi + (sp.rainfall || 0) * 0.002 - (sp.temperature || 0) * 0.02));

        // Scenario drought SPI
        const clim = this.getMonthlyClimatology(cell.lat, cell.lon, time.month);
        const normalRain = clim.rainfall;
        if (normalRain > 0) {
            cell.s_droughtSpi = (cell.s_rainfall - normalRain) / Math.max(normalRain * 0.5, 1);
            cell.s_droughtSpi = Math.max(-3, Math.min(3, cell.s_droughtSpi));
        }

        // Scenario flood risk
        cell.s_floodRisk = Math.min(4, Math.max(0, (cell.s_rainfall - 50) / 30));
    }

    // ─── Update Weather Stations ────────────────────────────
    updateStations(time, timeSeed) {
        for (const station of this.stations) {
            const clim = this.getMonthlyClimatology(station.lat, station.lon, time.month);
            const noise = this.fractalNoise(station.lat * 0.5, station.lon * 0.5, 2, timeSeed);
            const diurnal = Math.sin((time.hourOfDay - 6) * Math.PI / 12) * 5;
            
            const elev = station.elevation || 100;
            station.currentTemp = clim.temperature + diurnal + (noise - 0.5) * 3 - elev * 0.0065;
            station.currentRain = Math.max(0, clim.rainfall + (noise - 0.5) * 15);
            station.currentHumidity = Math.min(98, Math.max(20, clim.humidity + (noise - 0.5) * 10));
            station.currentWind = 5 + noise * 15;
            station.currentPressure = 1013 - elev * 0.12 + (noise - 0.5) * 3;
            station.lastUpdate = new Date(this.simTime).toISOString();
            
            // Station status
            if (station.currentRain > 60) station.status = 'severe';
            else if (station.currentTemp > 42 || station.currentRain > 30) station.status = 'warning';
            else station.status = 'normal';
        }
    }

    // ─── Update Reservoirs ──────────────────────────────────
    updateReservoirs(time) {
        for (const res of this.reservoirs) {
            // Seasonal variation: fill during monsoon, deplete otherwise
            const monthFactor = [0.92, 0.88, 0.84, 0.80, 0.78, 0.82, 0.90, 0.95, 0.98, 0.96, 0.94, 0.93];
            const seasonalLevel = res.current_pct * monthFactor[time.month] / monthFactor[0];
            const noise = this.fractalNoise(res.lat, res.lon, 1, Math.floor(this.simTime / 86400000));
            res.displayLevel = Math.max(15, Math.min(100, seasonalLevel + (noise - 0.5) * 10));
            
            // Days of supply
            const dailyDraw = res.capacity_bcm * 0.002; // 0.2% per day
            res.daysSupply = Math.round(res.displayLevel / 100 * res.capacity_bcm / dailyDraw);
            
            // Status
            if (res.displayLevel < 25) res.status = 'critical';
            else if (res.displayLevel < 40) res.status = 'low';
            else if (res.displayLevel < 70) res.status = 'normal';
            else res.status = 'good';
        }
    }

    // ─── Get Aggregated Statistics ──────────────────────────
    getStatistics() {
        if (!this.grid) return {};

        let totalRain = 0, totalTemp = 0, landCells = 0;
        let maxRain = 0, maxTemp = -100, minTemp = 100;
        let droughtCells = 0, floodCells = 0;
        let s_droughtCells = 0, s_floodCells = 0;

        for (const cell of this.grid.cells) {
            if (!cell.isLand) continue;
            landCells++;
            totalRain += cell.rainfall;
            totalTemp += cell.temperature;
            maxRain = Math.max(maxRain, cell.rainfall);
            maxTemp = Math.max(maxTemp, cell.temperature);
            minTemp = Math.min(minTemp, cell.temperature);
            if (cell.droughtSpi < -1) droughtCells++;
            if (cell.floodRisk >= 2) floodCells++;
            if (cell.s_droughtSpi < -1) s_droughtCells++;
            if (cell.s_floodRisk >= 2) s_floodCells++;
        }

        const avgRain = landCells > 0 ? totalRain / landCells : 0;
        const avgTemp = landCells > 0 ? totalTemp / landCells : 0;
        const normalRain = this.getNormalRainfall();
        const rainDeparture = normalRain > 0 ? ((avgRain - normalRain) / normalRain * 100) : 0;

        return {
            avgRainfall: avgRain,
            avgTemperature: avgTemp,
            maxRainfall: maxRain,
            maxTemperature: maxTemp,
            minTemperature: minTemp,
            rainDeparture,
            droughtCells,
            floodCells,
            s_droughtCells,
            s_floodCells,
            landCells,
            totalCells: this.grid.cells.length,
            droughtPct: landCells > 0 ? (droughtCells / landCells * 100) : 0,
            floodPct: landCells > 0 ? (floodCells / landCells * 100) : 0,
            s_droughtPct: landCells > 0 ? (s_droughtCells / landCells * 100) : 0,
            s_floodPct: landCells > 0 ? (s_floodCells / landCells * 100) : 0,
            scenarioDroughtDelta: s_droughtCells - droughtCells,
            scenarioFloodDelta: s_floodCells - floodCells
        };
    }

    getNormalRainfall() {
        const time = this.getTimeInfo();
        const baseRainByMonth = [10, 12, 15, 25, 45, 120, 220, 200, 150, 65, 25, 10];
        return baseRainByMonth[time.month] / 30;
    }

    // ─── Get State-Level Aggregation ────────────────────────
    getStateStats() {
        if (!this.grid) return [];
        const stateMap = {};

        for (const cell of this.grid.cells) {
            if (!cell.isLand || !cell.stateName) continue;
            if (!stateMap[cell.stateName]) {
                stateMap[cell.stateName] = {
                    name: cell.stateName, abbr: cell.state,
                    cells: 0, totalRain: 0, totalTemp: 0,
                    totalSpi: 0, totalFlood: 0,
                    s_totalSpi: 0, s_totalFlood: 0,
                    maxRain: 0
                };
            }
            const s = stateMap[cell.stateName];
            s.cells++;
            s.totalRain += cell.rainfall;
            s.totalTemp += cell.temperature;
            s.totalSpi += cell.droughtSpi;
            s.totalFlood += cell.floodRisk;
            s.s_totalSpi += cell.s_droughtSpi;
            s.s_totalFlood += cell.s_floodRisk;
            s.maxRain = Math.max(s.maxRain, cell.rainfall);
        }

        return Object.values(stateMap).map(s => ({
            ...s,
            avgRain: s.totalRain / s.cells,
            avgTemp: s.totalTemp / s.cells,
            avgSpi: s.totalSpi / s.cells,
            avgFlood: s.totalFlood / s.cells,
            s_avgSpi: s.s_totalSpi / s.cells,
            s_avgFlood: s.s_totalFlood / s.cells,
            spiDelta: (s.s_totalSpi - s.totalSpi) / s.cells
        })).filter(s => s.cells > 2).sort((a, b) => a.avgSpi - b.avgSpi);
    }

    // ─── Get Affected Districts for Impact Report ───────────
    getDroughtAffectedStates(useScenario = false) {
        const stats = this.getStateStats();
        const spiKey = useScenario ? 's_avgSpi' : 'avgSpi';
        return stats.filter(s => s[spiKey] < -1).map(s => ({
            name: s.name,
            severity: s[spiKey] < -2 ? 'Extreme' : s[spiKey] < -1.5 ? 'Severe' : 'Moderate',
            spi: s[spiKey].toFixed(2),
            avgRain: s.avgRain.toFixed(1),
            recommendation: s[spiKey] < -2 
                ? 'URGENT: Activate drought contingency. Deploy water tankers. Distribute drought-resistant seeds.'
                : s[spiKey] < -1.5
                    ? 'Advisory: Delay sowing by 7-10 days. Prepare for crop insurance (PMFBY) activation.'
                    : 'Monitor closely. Advise farmers on water conservation techniques.'
        }));
    }

    getFloodRiskStates(useScenario = false) {
        const stats = this.getStateStats();
        const floodKey = useScenario ? 's_avgFlood' : 'avgFlood';
        return stats.filter(s => s[floodKey] >= 1.5).map(s => ({
            name: s.name,
            riskLevel: s[floodKey] >= 3 ? 'Severe' : s[floodKey] >= 2 ? 'High' : 'Moderate',
            maxRain: s.maxRain.toFixed(0),
            recommendation: s[floodKey] >= 3
                ? 'ALERT: Evacuate low-lying areas. Deploy NDRF teams. Open flood shelters.'
                : 'WARNING: Monitor river levels. Pre-position relief supplies.'
        }));
    }

    // ─── Generate CSV Report ────────────────────────────────
    generateCSVReport(useScenario = false) {
        const stats = this.getStateStats();
        const spiKey = useScenario ? 's_avgSpi' : 'avgSpi';
        const floodKey = useScenario ? 's_avgFlood' : 'avgFlood';
        
        let csv = 'State,Avg Rainfall (mm/day),Avg Temperature (°C),Drought SPI,Drought Severity,Flood Risk Level,Recommendation\n';
        for (const s of stats) {
            const severity = s[spiKey] < -2 ? 'Extreme' : s[spiKey] < -1.5 ? 'Severe' : s[spiKey] < -1 ? 'Moderate' : 'Normal';
            const floodLvl = s[floodKey] >= 3 ? 'Severe' : s[floodKey] >= 2 ? 'High' : s[floodKey] >= 1 ? 'Moderate' : 'Low';
            const rec = severity !== 'Normal' ? 'Monitor and take precautionary measures' : 'No action required';
            csv += `"${s.name}",${s.avgRain.toFixed(1)},${s.avgTemp.toFixed(1)},${s[spiKey].toFixed(2)},${severity},${floodLvl},"${rec}"\n`;
        }
        return csv;
    }

    // ─── Timeline: Get Data for Past/Future ─────────────────
    getTimelineData(hoursOffset = 0) {
        // Generate data points for timeline charts
        const points = [];
        const baseTime = this.simTime;
        
        for (let h = -24; h <= 6; h += 1) {
            const t = new Date(baseTime + h * 3600000);
            const month = t.getMonth();
            const hour = t.getHours();
            const baseRainByMonth = [10, 12, 15, 25, 45, 120, 220, 200, 150, 65, 25, 10];
            const baseRain = baseRainByMonth[month] / 30;
            const noise = Math.sin(h * 0.3) * 0.3 + Math.cos(h * 0.7) * 0.2;
            
            const isForecast = h > 0;
            const uncertainty = isForecast ? Math.abs(h) * 2 : 0;
            
            points.push({
                hour: h,
                time: t.toISOString(),
                label: `${h >= 0 ? '+' : ''}${h}h`,
                rainfall: Math.max(0, baseRain + noise * 10 + (isForecast ? Math.random() * 5 : 0)),
                temperature: 28 + Math.sin((hour + h - 6) * Math.PI / 12) * 5 + noise * 2,
                isForecast,
                uncertaintyLow: isForecast ? -uncertainty : 0,
                uncertaintyHigh: isForecast ? uncertainty : 0
            });
        }
        return points;
    }

    // ─── Data Source Status Simulation ───────────────────────
    getDataSourceStatus() {
        const now = this.simTime;
        return CONFIG.dataSources.map(src => {
            const timeSinceUpdate = Math.floor(Math.random() * src.interval * 0.3);
            const freshness = timeSinceUpdate / src.interval;
            return {
                ...src,
                lastUpdate: timeSinceUpdate,
                lastUpdateStr: timeSinceUpdate < 60 ? `${timeSinceUpdate}s ago` 
                    : timeSinceUpdate < 3600 ? `${Math.floor(timeSinceUpdate/60)}m ago`
                    : `${Math.floor(timeSinceUpdate/3600)}h ago`,
                status: freshness < 0.5 ? 'live' : freshness < 0.8 ? 'delayed' : 'stale',
                recordsPerCycle: Math.floor(50 + Math.random() * 200),
                dataVolume: (Math.random() * 500 + 100).toFixed(0) + ' MB'
            };
        });
    }
}

// Global instance
const simulator = new DataSimulator();
