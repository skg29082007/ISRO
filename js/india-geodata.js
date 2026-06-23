// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — India Geographic Data
// Simplified GeoJSON boundaries, cities, rivers, and climate zones
// ═══════════════════════════════════════════════════════════════

const INDIA_GEO = {
    // ─── Simplified India Outline (~80 points) ──────────────
    outline: [
        [68.2,23.6],[68.5,23.8],[68.8,24.3],[69.2,24.7],[69.7,24.2],
        [70.0,23.5],[70.1,22.5],[70.4,21.5],[70.8,20.7],[71.1,20.1],
        [72.0,19.5],[72.2,19.0],[72.8,18.9],[72.9,18.5],[73.0,17.8],
        [73.3,16.5],[73.7,15.5],[73.9,14.9],[74.3,14.3],[74.5,13.0],
        [74.8,12.3],[74.9,11.8],[75.2,11.2],[75.5,10.0],[76.0,9.4],
        [76.3,8.4],[77.1,8.1],[77.6,8.3],[78.1,8.8],[78.5,9.3],
        [79.0,9.8],[79.3,10.2],[79.8,10.8],[80.2,11.5],[80.3,12.5],
        [80.2,13.2],[80.4,14.0],[80.6,15.0],[81.0,15.8],[81.3,16.3],
        [82.0,16.8],[82.5,17.2],[83.2,17.5],[84.0,18.0],[84.5,18.5],
        [85.0,19.0],[85.5,19.5],[86.0,20.0],[86.5,20.5],[87.0,21.0],
        [87.5,21.5],[88.0,21.8],[88.5,22.0],[89.0,22.0],[89.0,22.5],
        [88.8,23.0],[88.5,23.5],[88.5,24.0],[88.8,24.5],[88.3,25.0],
        [88.5,25.5],[89.0,26.0],[89.5,26.2],[90.0,26.3],[90.5,26.5],
        [91.5,26.8],[92.0,26.8],[92.5,27.0],[93.5,27.5],[94.5,27.5],
        [95.5,28.2],[96.0,28.0],[96.5,27.5],[97.0,27.5],[97.3,27.8],
        [97.0,28.2],[96.5,28.5],[96.0,29.0],[95.0,29.0],[94.5,29.2],
        [93.5,28.5],[92.5,27.8],[91.5,27.8],[90.5,28.0],[89.5,28.2],
        [88.8,27.8],[88.2,27.5],[88.0,28.0],[87.0,27.8],[86.0,28.0],
        [85.0,28.5],[84.0,28.8],[83.5,29.0],[82.5,29.5],[81.5,30.0],
        [80.5,30.5],[80.0,31.0],[79.0,31.5],[78.5,32.0],[77.5,32.5],
        [76.8,33.0],[76.0,34.0],[75.5,34.5],[75.0,34.8],[74.5,35.0],
        [74.0,34.8],[73.8,34.5],[73.5,34.0],[73.5,33.5],[74.0,32.5],
        [74.5,31.8],[74.0,31.0],[73.5,30.5],[72.5,29.5],[71.5,28.5],
        [71.0,27.5],[70.0,26.5],[69.5,25.5],[69.0,24.5],[68.5,24.0],
        [68.2,23.6]
    ],

    // ─── State Centroids & Approximate Bounds ───────────────
    states: [
        { name: 'Jammu & Kashmir', abbr: 'JK', lat: 33.7, lon: 76.5, bounds: [[32,74],[36,79]] },
        { name: 'Ladakh', abbr: 'LA', lat: 34.2, lon: 77.6, bounds: [[32,76],[36,79]] },
        { name: 'Himachal Pradesh', abbr: 'HP', lat: 31.5, lon: 77.0, bounds: [[30.5,75.5],[33,79]] },
        { name: 'Punjab', abbr: 'PB', lat: 31.0, lon: 75.5, bounds: [[29.5,74],[32,77]] },
        { name: 'Uttarakhand', abbr: 'UK', lat: 30.1, lon: 79.0, bounds: [[29,78],[31.5,81]] },
        { name: 'Haryana', abbr: 'HR', lat: 29.0, lon: 76.0, bounds: [[27.5,75],[30.5,77.5]] },
        { name: 'Delhi', abbr: 'DL', lat: 28.6, lon: 77.2, bounds: [[28.4,77],[28.9,77.4]] },
        { name: 'Rajasthan', abbr: 'RJ', lat: 26.5, lon: 73.5, bounds: [[23,69.5],[30,78.5]] },
        { name: 'Uttar Pradesh', abbr: 'UP', lat: 27.0, lon: 80.5, bounds: [[24,77],[30.5,84.5]] },
        { name: 'Bihar', abbr: 'BR', lat: 25.8, lon: 85.5, bounds: [[24,83],[27.5,88.5]] },
        { name: 'Sikkim', abbr: 'SK', lat: 27.5, lon: 88.5, bounds: [[27,88],[28.2,89]] },
        { name: 'Arunachal Pradesh', abbr: 'AR', lat: 27.5, lon: 94.0, bounds: [[26.5,91.5],[29.5,97.5]] },
        { name: 'Nagaland', abbr: 'NL', lat: 26.0, lon: 94.5, bounds: [[25,93.5],[27,95.5]] },
        { name: 'Manipur', abbr: 'MN', lat: 24.8, lon: 93.9, bounds: [[23.8,93],[25.8,94.8]] },
        { name: 'Mizoram', abbr: 'MZ', lat: 23.2, lon: 92.9, bounds: [[21.5,92],[24.5,93.5]] },
        { name: 'Tripura', abbr: 'TR', lat: 23.7, lon: 91.7, bounds: [[23,91],[25,92.5]] },
        { name: 'Meghalaya', abbr: 'ML', lat: 25.5, lon: 91.4, bounds: [[25,89.5],[26,92.5]] },
        { name: 'Assam', abbr: 'AS', lat: 26.3, lon: 92.5, bounds: [[24,89.5],[28,96]] },
        { name: 'West Bengal', abbr: 'WB', lat: 23.0, lon: 87.5, bounds: [[21.5,86],[27.5,89.5]] },
        { name: 'Jharkhand', abbr: 'JH', lat: 23.6, lon: 85.3, bounds: [[22,83.5],[25,87.5]] },
        { name: 'Odisha', abbr: 'OD', lat: 20.5, lon: 84.0, bounds: [[18,81.5],[22.5,87.5]] },
        { name: 'Chhattisgarh', abbr: 'CG', lat: 21.3, lon: 81.5, bounds: [[18,80],[24.5,84]] },
        { name: 'Madhya Pradesh', abbr: 'MP', lat: 23.5, lon: 78.5, bounds: [[21,74.5],[26.5,82.5]] },
        { name: 'Gujarat', abbr: 'GJ', lat: 22.5, lon: 71.5, bounds: [[20,68.5],[25,74.5]] },
        { name: 'Maharashtra', abbr: 'MH', lat: 19.5, lon: 75.5, bounds: [[15.5,72.5],[22,80.5]] },
        { name: 'Goa', abbr: 'GA', lat: 15.4, lon: 74.0, bounds: [[14.8,73.5],[15.8,74.5]] },
        { name: 'Karnataka', abbr: 'KA', lat: 14.5, lon: 76.0, bounds: [[11.5,74],[18.5,78.5]] },
        { name: 'Andhra Pradesh', abbr: 'AP', lat: 15.5, lon: 79.5, bounds: [[12.5,77],[19.5,84.5]] },
        { name: 'Telangana', abbr: 'TG', lat: 17.8, lon: 79.0, bounds: [[15.5,77],[20,81]] },
        { name: 'Tamil Nadu', abbr: 'TN', lat: 11.0, lon: 78.5, bounds: [[8,76.5],[13.5,80.5]] },
        { name: 'Kerala', abbr: 'KL', lat: 10.5, lon: 76.5, bounds: [[8.2,74.5],[12.8,77.5]] }
    ],

    // ─── Major Cities ───────────────────────────────────────
    cities: [
        { name: 'New Delhi', lat: 28.61, lon: 77.21, pop: 'mega' },
        { name: 'Mumbai', lat: 19.08, lon: 72.88, pop: 'mega' },
        { name: 'Kolkata', lat: 22.57, lon: 88.36, pop: 'mega' },
        { name: 'Chennai', lat: 13.08, lon: 80.27, pop: 'mega' },
        { name: 'Bengaluru', lat: 12.97, lon: 77.59, pop: 'mega' },
        { name: 'Hyderabad', lat: 17.39, lon: 78.49, pop: 'mega' },
        { name: 'Ahmedabad', lat: 23.02, lon: 72.57, pop: 'major' },
        { name: 'Pune', lat: 18.52, lon: 73.86, pop: 'major' },
        { name: 'Jaipur', lat: 26.92, lon: 75.79, pop: 'major' },
        { name: 'Lucknow', lat: 26.85, lon: 80.95, pop: 'major' },
        { name: 'Kanpur', lat: 26.45, lon: 80.35, pop: 'major' },
        { name: 'Nagpur', lat: 21.15, lon: 79.09, pop: 'major' },
        { name: 'Patna', lat: 25.61, lon: 85.14, pop: 'major' },
        { name: 'Bhopal', lat: 23.26, lon: 77.41, pop: 'major' },
        { name: 'Surat', lat: 21.17, lon: 72.83, pop: 'major' },
        { name: 'Visakhapatnam', lat: 17.69, lon: 83.22, pop: 'major' },
        { name: 'Kochi', lat: 9.93, lon: 76.27, pop: 'city' },
        { name: 'Guwahati', lat: 26.14, lon: 91.74, pop: 'city' },
        { name: 'Chandigarh', lat: 30.73, lon: 76.78, pop: 'city' },
        { name: 'Thiruvananthapuram', lat: 8.52, lon: 76.94, pop: 'city' },
        { name: 'Srinagar', lat: 34.08, lon: 74.80, pop: 'city' },
        { name: 'Bhubaneswar', lat: 20.30, lon: 85.82, pop: 'city' },
        { name: 'Ranchi', lat: 23.34, lon: 85.31, pop: 'city' },
        { name: 'Raipur', lat: 21.25, lon: 81.63, pop: 'city' },
        { name: 'Jodhpur', lat: 26.29, lon: 73.02, pop: 'city' }
    ],

    // ─── Simplified Major Rivers (polyline coordinates) ─────
    rivers: [
        {
            name: 'Ganga', color: '#1e88e5',
            path: [[78.5,30.8],[79.5,29.5],[80.5,28.5],[81.5,27.5],[82.5,26.5],[83.5,25.5],[84.5,25.3],[85.5,25.6],[86.5,25.2],[87.5,24.5],[88.3,22.5],[88.5,21.8]]
        },
        {
            name: 'Brahmaputra', color: '#1565c0',
            path: [[95.5,28.2],[94.5,27.5],[93.0,26.5],[92.0,26.3],[91.0,26.2],[90.0,26.0],[89.5,25.5],[89.0,24.0],[88.5,23.5]]
        },
        {
            name: 'Godavari', color: '#42a5f5',
            path: [[73.7,19.9],[75.0,19.5],[76.5,19.0],[77.5,18.8],[78.5,18.5],[79.5,17.5],[80.5,17.0],[81.5,16.8],[82.0,16.5]]
        },
        {
            name: 'Krishna', color: '#64b5f6',
            path: [[73.9,17.7],[75.0,16.5],[76.0,16.0],[77.0,15.8],[78.0,16.0],[79.0,16.5],[80.5,16.2],[80.8,15.9]]
        },
        {
            name: 'Narmada', color: '#29b6f6',
            path: [[73.5,21.5],[74.5,21.7],[75.5,22.0],[76.5,22.5],[77.5,22.8],[78.5,22.8],[79.5,22.8],[80.5,23.0],[81.0,22.5]]
        },
        {
            name: 'Cauvery', color: '#4fc3f7',
            path: [[75.5,12.4],[76.0,12.3],[76.5,12.0],[77.0,11.5],[77.5,11.5],[78.0,11.0],[78.5,10.8],[79.0,11.0],[79.5,11.2]]
        },
        {
            name: 'Indus', color: '#0d47a1',
            path: [[77.0,34.0],[76.5,33.5],[76.0,33.0],[75.5,32.5],[75.0,32.0],[74.5,31.5],[74.0,31.0],[73.5,30.0],[73.0,29.5],[72.0,28.5],[71.0,27.5],[70.0,26.5]]
        },
        {
            name: 'Mahanadi', color: '#039be5',
            path: [[81.5,21.5],[82.0,21.0],[82.5,20.8],[83.0,20.5],[83.5,20.3],[84.0,20.5],[85.0,20.3],[86.0,20.0]]
        }
    ],

    // ─── Climate Zone Definitions (for data simulation) ─────
    climateZones: {
        himalayan:   { latMin: 29, latMax: 37, lonMin: 73, lonMax: 97, tempAdj: -12, rainMult: 0.6, label: 'Alpine/Himalayan' },
        indoGangetic:{ latMin: 24, latMax: 29, lonMin: 75, lonMax: 88, tempAdj: 0, rainMult: 1.0, label: 'Indo-Gangetic Plain' },
        tharDesert:  { latMin: 23, latMax: 30, lonMin: 68, lonMax: 73, tempAdj: 3, rainMult: 0.15, label: 'Thar Desert' },
        westernGhats:{ latMin: 8,  latMax: 21, lonMin: 73, lonMax: 76, tempAdj: -3, rainMult: 2.5, label: 'Western Ghats' },
        deccanPlateau:{ latMin: 14, latMax: 22, lonMin: 75, lonMax: 80, tempAdj: -1, rainMult: 0.7, label: 'Deccan Plateau' },
        eastCoast:   { latMin: 8,  latMax: 22, lonMin: 79, lonMax: 83, tempAdj: 0, rainMult: 0.8, label: 'East Coast' },
        northeast:   { latMin: 22, latMax: 28, lonMin: 89, lonMax: 97, tempAdj: -2, rainMult: 2.0, label: 'Northeast' },
        centralIndia:{ latMin: 20, latMax: 25, lonMin: 76, lonMax: 84, tempAdj: 1, rainMult: 0.8, label: 'Central India' },
        southPeninsula:{ latMin: 8, latMax: 14, lonMin: 76, lonMax: 80, tempAdj: -1, rainMult: 1.2, label: 'Southern Peninsula' }
    },

    // ─── Land Mask (simplified: 1=land, 0=ocean) ────────────
    // Function to check if a point is approximately on Indian land
    isLand(lat, lon) {
        // Rough bounding checks
        if (lat < 6 || lat > 37 || lon < 68 || lon > 98) return false;
        // Ocean areas
        if (lon < 72 && lat < 20) return false;  // Arabian Sea
        if (lon < 73 && lat < 15) return false;
        if (lon > 85 && lat < 15) return false;  // Bay of Bengal south
        if (lon > 82 && lat < 10) return false;
        if (lon > 89 && lat < 22) return false;  // Bay of Bengal east
        // Sri Lanka gap
        if (lat < 10 && lon > 79 && lon < 82) return false;
        // Lakshadweep sea
        if (lon < 74 && lat < 12) return false;
        // Andaman Sea (except Port Blair approx)
        if (lon > 91 && lat < 14) return false;
        // Northern oceans check not needed
        return true;
    },

    // Check if point is ocean near India
    isOcean(lat, lon) {
        if (lat < 6 || lat > 30 || lon < 65 || lon > 98) return false;
        return !this.isLand(lat, lon);
    },

    // Get state for a lat/lon point (approximate)
    getState(lat, lon) {
        let bestMatch = null;
        let bestDist = Infinity;
        for (const state of this.states) {
            if (lat >= state.bounds[0][0] && lat <= state.bounds[1][0] &&
                lon >= state.bounds[0][1] && lon <= state.bounds[1][1]) {
                const d = Math.hypot(lat - state.lat, lon - state.lon);
                if (d < bestDist) { bestDist = d; bestMatch = state; }
            }
        }
        return bestMatch;
    },

    // Get climate zone for a lat/lon point
    getClimateZone(lat, lon) {
        const zones = this.climateZones;
        // Priority order matters (specific zones first)
        if (lat >= zones.himalayan.latMin && lon >= zones.himalayan.lonMin && lon <= zones.himalayan.lonMax && lat > 29) return zones.himalayan;
        if (lat >= zones.tharDesert.latMin && lon >= zones.tharDesert.lonMin && lon <= zones.tharDesert.lonMax && lat < 30) return zones.tharDesert;
        if (lat >= zones.westernGhats.latMin && lon >= zones.westernGhats.lonMin && lon <= zones.westernGhats.lonMax) return zones.westernGhats;
        if (lat >= zones.northeast.latMin && lon >= zones.northeast.lonMin && lon <= zones.northeast.lonMax) return zones.northeast;
        if (lat >= zones.southPeninsula.latMin && lat <= zones.southPeninsula.latMax && lon >= zones.southPeninsula.lonMin && lon <= zones.southPeninsula.lonMax) return zones.southPeninsula;
        if (lat >= zones.eastCoast.latMin && lat <= zones.eastCoast.latMax && lon >= zones.eastCoast.lonMin) return zones.eastCoast;
        if (lat >= zones.deccanPlateau.latMin && lat <= zones.deccanPlateau.latMax && lon >= zones.deccanPlateau.lonMin && lon <= zones.deccanPlateau.lonMax) return zones.deccanPlateau;
        if (lat >= zones.indoGangetic.latMin && lat <= zones.indoGangetic.latMax && lon >= zones.indoGangetic.lonMin && lon <= zones.indoGangetic.lonMax) return zones.indoGangetic;
        if (lat >= zones.centralIndia.latMin && lat <= zones.centralIndia.latMax && lon >= zones.centralIndia.lonMin) return zones.centralIndia;
        return { tempAdj: 0, rainMult: 0.5, label: 'Other' };
    }
};
