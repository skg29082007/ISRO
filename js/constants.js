// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — Configuration & Constants
// All configurable parameters in one place
// ═══════════════════════════════════════════════════════════════

const CONFIG = {
    // ─── Grid Configuration ─────────────────────────────────
    grid: {
        latMin: 6, latMax: 37,
        lonMin: 68, lonMax: 98,
        resolution: 1,        // degrees (standard grid)
        hiResolution: 0.25,   // degrees (super-resolution AI downscaled)
        get latSteps() { return Math.ceil((this.latMax - this.latMin) / this.resolution); },
        get lonSteps() { return Math.ceil((this.lonMax - this.lonMin) / this.resolution); }
    },

    // ─── Map Settings ───────────────────────────────────────
    map: {
        center: [22.5, 82],
        zoom: 5,
        minZoom: 4,
        maxZoom: 12,
        tileUrl: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        attribution: '© <a href="https://carto.com/">CartoDB</a> | Data: ISRO · IMD · NCMRWF · Bhuvan',
        bounds: [[4, 65], [40, 100]]
    },

    // ─── Scientific Color Scales ────────────────────────────
    colorScales: {
        rainfall: {
            name: 'Rainfall', unit: 'mm/day',
            min: 0, max: 200,
            stops: [
                { val: 0,   color: [26, 26, 46, 0] },
                { val: 1,   color: [22, 33, 62, 0.4] },
                { val: 5,   color: [15, 52, 96, 0.6] },
                { val: 10,  color: [26, 115, 232, 0.7] },
                { val: 25,  color: [66, 133, 244, 0.75] },
                { val: 50,  color: [123, 104, 238, 0.8] },
                { val: 80,  color: [147, 112, 219, 0.85] },
                { val: 120, color: [186, 85, 211, 0.9] },
                { val: 160, color: [255, 20, 147, 0.9] },
                { val: 200, color: [255, 0, 64, 0.95] }
            ]
        },
        temperature: {
            name: 'Temperature', unit: '°C',
            min: 0, max: 50,
            stops: [
                { val: 0,  color: [13, 71, 161, 0.8] },
                { val: 8,  color: [25, 118, 210, 0.8] },
                { val: 14, color: [3, 169, 244, 0.75] },
                { val: 20, color: [0, 188, 212, 0.7] },
                { val: 25, color: [76, 175, 80, 0.7] },
                { val: 30, color: [139, 195, 74, 0.75] },
                { val: 35, color: [255, 235, 59, 0.8] },
                { val: 40, color: [255, 152, 0, 0.85] },
                { val: 45, color: [244, 67, 54, 0.9] },
                { val: 50, color: [183, 28, 28, 0.95] }
            ]
        },
        wind: {
            name: 'Wind Speed', unit: 'km/h',
            min: 0, max: 80,
            stops: [
                { val: 0,  color: [200, 200, 200, 0.2] },
                { val: 10, color: [144, 202, 249, 0.5] },
                { val: 20, color: [76, 175, 80, 0.6] },
                { val: 30, color: [139, 195, 74, 0.7] },
                { val: 40, color: [255, 235, 59, 0.75] },
                { val: 50, color: [255, 152, 0, 0.8] },
                { val: 60, color: [244, 67, 54, 0.85] },
                { val: 80, color: [183, 28, 28, 0.9] }
            ]
        },
        sst: {
            name: 'Sea Surface Temp', unit: '°C',
            min: 20, max: 34,
            stops: [
                { val: 20, color: [13, 71, 161, 0.7] },
                { val: 23, color: [25, 118, 210, 0.7] },
                { val: 25, color: [3, 169, 244, 0.7] },
                { val: 27, color: [0, 188, 212, 0.7] },
                { val: 28, color: [76, 175, 80, 0.7] },
                { val: 29, color: [255, 235, 59, 0.75] },
                { val: 30, color: [255, 152, 0, 0.8] },
                { val: 32, color: [244, 67, 54, 0.85] },
                { val: 34, color: [183, 28, 28, 0.9] }
            ]
        },
        ndvi: {
            name: 'NDVI', unit: 'index',
            min: 0, max: 1,
            stops: [
                { val: 0,    color: [139, 90, 43, 0.6] },
                { val: 0.1,  color: [160, 120, 60, 0.6] },
                { val: 0.2,  color: [189, 183, 107, 0.6] },
                { val: 0.3,  color: [154, 205, 50, 0.65] },
                { val: 0.5,  color: [76, 175, 80, 0.7] },
                { val: 0.7,  color: [56, 142, 60, 0.75] },
                { val: 0.85, color: [27, 94, 32, 0.8] },
                { val: 1.0,  color: [0, 77, 0, 0.85] }
            ]
        },
        soilMoisture: {
            name: 'Soil Moisture', unit: '%',
            min: 0, max: 100,
            stops: [
                { val: 0,   color: [183, 28, 28, 0.7] },
                { val: 15,  color: [244, 67, 54, 0.7] },
                { val: 30,  color: [255, 152, 0, 0.7] },
                { val: 45,  color: [255, 235, 59, 0.7] },
                { val: 60,  color: [139, 195, 74, 0.7] },
                { val: 75,  color: [76, 175, 80, 0.75] },
                { val: 90,  color: [0, 150, 136, 0.8] },
                { val: 100, color: [0, 121, 107, 0.85] }
            ]
        },
        cloudCover: {
            name: 'Cloud Cover', unit: '%',
            min: 0, max: 100,
            stops: [
                { val: 0,   color: [255, 255, 255, 0] },
                { val: 20,  color: [255, 255, 255, 0.1] },
                { val: 40,  color: [230, 230, 240, 0.25] },
                { val: 60,  color: [200, 200, 220, 0.4] },
                { val: 80,  color: [180, 180, 200, 0.55] },
                { val: 100, color: [160, 160, 180, 0.7] }
            ]
        },
        droughtSpi: {
            name: 'Drought (SPI)', unit: 'index',
            min: -3, max: 3,
            stops: [
                { val: -3,   color: [120, 0, 0, 0.9] },
                { val: -2,   color: [183, 28, 28, 0.85] },
                { val: -1.5, color: [244, 67, 54, 0.8] },
                { val: -1,   color: [255, 152, 0, 0.7] },
                { val: -0.5, color: [255, 235, 59, 0.5] },
                { val: 0.5,  color: [200, 230, 200, 0.3] },
                { val: 1,    color: [139, 195, 74, 0.6] },
                { val: 1.5,  color: [76, 175, 80, 0.7] },
                { val: 2,    color: [33, 150, 243, 0.75] },
                { val: 3,    color: [13, 71, 161, 0.85] }
            ]
        },
        floodRisk: {
            name: 'Flood Risk', unit: 'level',
            min: 0, max: 4,
            stops: [
                { val: 0, color: [76, 175, 80, 0.3] },
                { val: 1, color: [255, 235, 59, 0.5] },
                { val: 2, color: [255, 152, 0, 0.7] },
                { val: 3, color: [244, 67, 54, 0.8] },
                { val: 4, color: [183, 28, 28, 0.9] }
            ]
        }
    },

    // ─── Animation Timings (ms) ─────────────────────────────
    animation: {
        dataUpdateInterval: 8000,
        mapTransitionDuration: 800,
        pulseInterval: 2000,
        scanLineDuration: 3000,
        inferenceAnimDuration: 4000,
        tourStepDuration: 6000,
        chartUpdateDuration: 1000,
        numberCountUpDuration: 1500,
        pipelineFlowSpeed: 2000,
        particleCount: 30
    },

    // ─── Scenario Parameter Definitions ─────────────────────
    scenario: {
        params: {
            temperature:  { min: -3, max: 3, step: 0.1, default: 0, unit: '°C', label: 'Temperature Offset', icon: '🌡️' },
            rainfall:     { min: -50, max: 50, step: 1, default: 0, unit: '%', label: 'Rainfall Modifier', icon: '🌧️' },
            monsoonDelay: { min: -15, max: 15, step: 1, default: 0, unit: 'days', label: 'Monsoon Onset Delay', icon: '🌀' },
            sstBob:       { min: -1.5, max: 1.5, step: 0.1, default: 0, unit: '°C', label: 'SST Anomaly (Bay of Bengal)', icon: '🌊' },
            sstArabian:   { min: -1.5, max: 1.5, step: 0.1, default: 0, unit: '°C', label: 'SST Anomaly (Arabian Sea)', icon: '🌊' },
            soilMoisture: { min: -40, max: 40, step: 1, default: 0, unit: '%', label: 'Soil Moisture Change', icon: '💧' },
            co2:          { min: 400, max: 600, step: 5, default: 420, unit: 'ppm', label: 'CO₂ Concentration', icon: '🏭' },
            urbanHeat:    { min: 0, max: 4, step: 0.1, default: 0, unit: '°C', label: 'Urban Heat Island', icon: '🏙️' },
            albedo:       { min: -10, max: 10, step: 0.5, default: 0, unit: '%', label: 'Surface Albedo Mod', icon: '🪞' },
            aerosolOD:    { min: 0, max: 1, step: 0.05, default: 0.2, unit: 'AOD', label: 'Aerosol Optical Depth', icon: '🌫️' },
            carbonTax:    { min: 0, max: 200, step: 10, default: 0, unit: '$/t', label: 'Carbon Tax Policy Rate', icon: '💰' }
        },
        presets: {
            'drought2009':     { label: '🏜️ Monsoon Deficit 2009', rainfall: -23, monsoonDelay: 12, sstBob: 0.5, temperature: 1.2 },
            'cycloneAmphan':   { label: '🌊 Cyclone Amphan', rainfall: 40, sstBob: 1.2, sstArabian: 0.3, temperature: -0.5 },
            'heatwave2024':    { label: '🔥 Heatwave 2024', temperature: 3, rainfall: -15, soilMoisture: -30, urbanHeat: 2.5 },
            'laNina':          { label: '💧 La Niña Enhanced', rainfall: 30, sstBob: -0.8, temperature: -0.5 },
            'elNinoDrought':   { label: '☀️ El Niño Drought', rainfall: -25, sstBob: 0.8, temperature: 0.8, soilMoisture: -20 }
        }
    },

    // ─── Data Source Definitions ─────────────────────────────
    dataSources: [
        { id: 'insat',   name: 'INSAT-3D/3DR',  color: '#3b82f6', icon: 'satellite', interval: 1800, type: 'Satellite Imagery' },
        { id: 'imd',     name: 'IMD Stations',   color: '#10b981', icon: 'radio-tower', interval: 10800, type: 'Ground Network' },
        { id: 'oceansat',name: 'Oceansat-3',     color: '#06b6d4', icon: 'waves', interval: 21600, type: 'Scatterometer' },
        { id: 'ncmrwf',  name: 'NCMRWF NCUM',   color: '#8b5cf6', icon: 'monitor', interval: 21600, type: 'Model Forecast' },
        { id: 'bhuvan',  name: 'Bhuvan/NRSC',   color: '#f59e0b', icon: 'map', interval: 86400, type: 'Land Cover' },
        { id: 'megha',   name: 'Megha-Tropiques',color: '#ec4899', icon: 'satellite-dish', interval: 10800, type: 'Microwave' },
        { id: 'scatsat', name: 'SCATSAT-1',      color: '#14b8a6', icon: 'wind', interval: 21600, type: 'Wind Vectors' }
    ],

    // ─── Climate Variable Layer Definitions ─────────────────
    layers: {
        rainfall:     { name: 'Rainfall',       unit: 'mm/day', icon: '🌧️', scale: 'rainfall' },
        temperature:  { name: 'Temperature',    unit: '°C',     icon: '🌡️', scale: 'temperature' },
        wind:         { name: 'Wind Speed',     unit: 'km/h',   icon: '💨', scale: 'wind' },
        windSpeed:    { name: 'Wind Speed',     unit: 'km/h',   icon: '💨', scale: 'wind' },
        humidity:     { name: 'Humidity',        unit: '%',      icon: '💧', scale: 'soilMoisture' },
        sst:          { name: 'Sea Surface Temp',unit: '°C',    icon: '🌊', scale: 'sst' },
        ndvi:         { name: 'Vegetation (NDVI)',unit: 'index', icon: '🌿', scale: 'ndvi' },
        soilMoisture: { name: 'Soil Moisture',  unit: '%',      icon: '💧', scale: 'soilMoisture' },
        cloudCover:   { name: 'Cloud Cover',    unit: '%',      icon: '☁️', scale: 'cloudCover' },
        droughtSpi:   { name: 'Drought Index',  unit: 'SPI',    icon: '🏜️', scale: 'droughtSpi' },
        floodRisk:    { name: 'Flood Risk',     unit: 'level',  icon: '🌊', scale: 'floodRisk' }
    },

    // ─── Drought SPI Classification ─────────────────────────
    droughtClasses: [
        { min: 2.0,   label: 'Extremely Wet',      color: '#0d47a1', severity: 0 },
        { min: 1.5,   label: 'Very Wet',            color: '#2196f3', severity: 0 },
        { min: 1.0,   label: 'Moderately Wet',      color: '#4caf50', severity: 0 },
        { min: -1.0,  label: 'Near Normal',          color: '#c8e6c9', severity: 0 },
        { min: -1.5,  label: 'Moderately Dry',       color: '#ff9800', severity: 1 },
        { min: -2.0,  label: 'Severely Dry',          color: '#f44336', severity: 2 },
        { min: -Infinity, label: 'Extremely Dry',     color: '#780000', severity: 3 }
    ],

    // ─── Guided Tour Steps ──────────────────────────────────
    tourSteps: [
        { target: '#top-bar',         title: 'Welcome',                 text: 'Welcome to India\'s AI-Powered Climate Digital Twin — built with Google Gemini, TensorFlow.js, Earth Engine, and indigenous ISRO/IMD data.', module: null },
        { target: '#data-pipeline',   title: 'Live Data Ingestion',     text: 'Real-time data streams from INSAT-3D satellites, IMD ground stations, and Oceansat scatterometers feed the twin continuously via Google Earth Engine.', module: null },
        { target: '#map',             title: 'Climate State',           text: 'The map shows the current atmospheric state — temperature, rainfall, winds — fused from multiple data sources into a unified grid.', module: 'climate' },
        { target: '#panel-nowcast',   title: 'AI Nowcasting',           text: 'A ConvLSTM neural network (TensorFlow.js) predicts rainfall evolution over the next 6 hours, with confidence intervals from ensemble runs.', module: 'nowcast' },
        { target: '#sr-toggle',       title: 'AI Super-Resolution',     text: 'SRGAN downscales from 25km to 4km resolution — delivering district-level precision from coarse satellite data.', module: 'nowcast' },
        { target: '#panel-impact',    title: 'Sectoral Impact',         text: 'Climate variables are translated into actionable indices: drought severity, flood risk, crop stress, and water availability.', module: 'impact' },
        { target: '#panel-scenario',  title: 'Scenario Studio',         text: 'The What-If engine lets you perturb climate parameters and instantly see cascading impacts across all sectors.', module: 'scenario' },
        { target: '#panel-agents',    title: 'AI Agent System',         text: '4 autonomous agents with chain-of-thought reasoning: Data Agent (Earth Engine), Analysis Agent (Gemini Pro), Advisory Agent (Cloud Functions), Forecast Agent (TensorFlow.js). They reason, decide, and act independently.', module: 'agents' },
        { target: '#panel-architecture', title: 'Architecture',         text: 'The 6-layer architecture processes data from ingestion through AI analytics to decision support, powered by Google Cloud and Indian infrastructure.', module: 'architecture' },
        { target: '#top-bar',         title: 'Atmanirbhar Bharat',      text: 'This digital twin demonstrates India\'s capability to build world-class climate intelligence using Google AI + indigenous satellites and models. 🇮🇳', module: null }
    ]
};

// ─── Utility: Interpolate Color from Scale ──────────────────
function getColorFromScale(value, scaleName) {
    const scale = CONFIG.colorScales[scaleName];
    if (!scale) return 'rgba(0,0,0,0)';
    const stops = scale.stops;
    if (value <= stops[0].val) return `rgba(${stops[0].color.join(',')})`;
    if (value >= stops[stops.length - 1].val) return `rgba(${stops[stops.length - 1].color.join(',')})`;
    
    for (let i = 0; i < stops.length - 1; i++) {
        if (value >= stops[i].val && value <= stops[i + 1].val) {
            const t = (value - stops[i].val) / (stops[i + 1].val - stops[i].val);
            const c1 = stops[i].color, c2 = stops[i + 1].color;
            const r = Math.round(c1[0] + t * (c2[0] - c1[0]));
            const g = Math.round(c1[1] + t * (c2[1] - c1[1]));
            const b = Math.round(c1[2] + t * (c2[2] - c1[2]));
            const a = (c1[3] + t * (c2[3] - c1[3])).toFixed(2);
            return `rgba(${r},${g},${b},${a})`;
        }
    }
    return 'rgba(0,0,0,0)';
}

// ─── Utility: Get Color as Array [r,g,b,a] ────────────────
function getColorArrayFromScale(value, scaleName) {
    const scale = CONFIG.colorScales[scaleName];
    if (!scale) return [0, 0, 0, 0];
    const stops = scale.stops;
    if (value <= stops[0].val) return [...stops[0].color];
    if (value >= stops[stops.length - 1].val) return [...stops[stops.length - 1].color];
    
    for (let i = 0; i < stops.length - 1; i++) {
        if (value >= stops[i].val && value <= stops[i + 1].val) {
            const t = (value - stops[i].val) / (stops[i + 1].val - stops[i].val);
            const c1 = stops[i].color, c2 = stops[i + 1].color;
            return [
                Math.round(c1[0] + t * (c2[0] - c1[0])),
                Math.round(c1[1] + t * (c2[1] - c1[1])),
                Math.round(c1[2] + t * (c2[2] - c1[2])),
                parseFloat((c1[3] + t * (c2[3] - c1[3])).toFixed(2))
            ];
        }
    }
    return [0, 0, 0, 0];
}

// ─── Utility: Format Number with Units ─────────────────────
function formatValue(value, unit) {
    if (typeof value !== 'number' || isNaN(value)) return '--';
    if (unit === '°C' || unit === 'index') return value.toFixed(1) + ' ' + unit;
    if (unit === '%' || unit === 'mm/day' || unit === 'km/h') return value.toFixed(1) + ' ' + unit;
    if (unit === 'ppm') return Math.round(value) + ' ' + unit;
    return value.toFixed(1) + (unit ? ' ' + unit : '');
}
