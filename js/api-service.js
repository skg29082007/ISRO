// ═══════════════════════════════════════════════════════════════
// ISRO Climate Digital Twin — API Service (Open-Meteo)
// Fetches real-world meteorological data for stations
// ═══════════════════════════════════════════════════════════════

class ApiService {
    constructor() {
        this.stationData = new Map(); // stationId -> hourly data
        this.timeArray = []; // Array of ISO timestamps
        this.initialized = false;
        this.isFetching = false;
    }

    async fetchRealData(stations) {
        if (this.isFetching) return;
        this.isFetching = true;
        
        try {
            console.log(`[API] Fetching real weather data for ${stations.length} stations...`);
            
            // Open-Meteo has a limit on how many coordinates can be in a single URL.
            // We can batch them, but let's try all 55 stations in one request first.
            // (Open-Meteo supports up to 100 locations per request)
            const lats = stations.map(s => s.lat).join(',');
            const lons = stations.map(s => s.lon).join(',');
            
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&hourly=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,cloud_cover&past_days=1&forecast_days=1&timezone=Asia%2FKolkata`;
            
            const response = await fetch(url);
            if (!response.ok) throw new Error('API fetch failed');
            
            const data = await response.json();
            
            // data is an array of responses if multiple coordinates were passed
            // If only one, it's a single object. Since we pass arrays, it returns an array of locations.
            const results = Array.isArray(data) ? data : [data];
            
            if (results.length > 0 && results[0].hourly) {
                // Time array is identical for all stations
                this.timeArray = results[0].hourly.time.map(t => new Date(t).getTime());
            }

            stations.forEach((station, index) => {
                const stationData = results[index];
                if (stationData && stationData.hourly) {
                    this.stationData.set(station.id, {
                        temp: stationData.hourly.temperature_2m,
                        humidity: stationData.hourly.relative_humidity_2m,
                        rain: stationData.hourly.precipitation,
                        wind: stationData.hourly.wind_speed_10m,
                        cloud: stationData.hourly.cloud_cover
                    });
                }
            });

            this.initialized = true;
            console.log('[API] Data fetch complete.');
            
        } catch (e) {
            console.error('[API] Error fetching Open-Meteo data:', e);
            // Fallback to simulated data gracefully if API fails
        } finally {
            this.isFetching = false;
        }
    }

    // Get interpolated station data for a specific timestamp
    getStationDataAtTime(stationId, timestamp) {
        if (!this.initialized || !this.stationData.has(stationId)) return null;

        const data = this.stationData.get(stationId);
        
        // Find closest hour indices
        let idx = 0;
        for (let i = 0; i < this.timeArray.length; i++) {
            if (this.timeArray[i] > timestamp) {
                idx = Math.max(0, i - 1);
                break;
            }
        }
        
        // If at the exact index or end
        if (idx >= this.timeArray.length - 1) {
            idx = this.timeArray.length - 1;
            return {
                temp: data.temp[idx],
                humidity: data.humidity[idx],
                rain: data.rain[idx],
                wind: data.wind[idx],
                cloud: data.cloud[idx]
            };
        }

        // Linear interpolation between the two closest hours
        const t0 = this.timeArray[idx];
        const t1 = this.timeArray[idx + 1];
        let ratio = (timestamp - t0) / (t1 - t0);
        if (ratio < 0) ratio = 0;
        if (ratio > 1) ratio = 1;

        const interpolate = (arr) => {
            const v0 = arr[idx] ?? 0;
            const v1 = arr[idx + 1] ?? v0;
            return v0 + (v1 - v0) * ratio;
        };

        return {
            temp: interpolate(data.temp),
            humidity: interpolate(data.humidity),
            rain: interpolate(data.rain),
            wind: interpolate(data.wind),
            cloud: interpolate(data.cloud)
        };
    }
}

// Global Instance
window.apiService = new ApiService();
