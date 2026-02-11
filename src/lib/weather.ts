import { GeocodingResult, WeatherData } from "./types";

const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

export async function searchCity(query: string): Promise<GeocodingResult[]> {
    if (!query) return [];
    const res = await fetch(`${GEOCODING_API}?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
    const data = await res.json();
    return data.results || [];
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeocodingResult | null> {
    try {
        // Use local proxy to avoid CORS
        const res = await fetch(`/api/location?lat=${lat}&lon=${lon}`);
        if (!res.ok) return null;
        const data = await res.json();
        if (data.results && data.results.length > 0) {
            return data.results[0];
        }
        return null;
    } catch (error) {
        console.warn("Reverse geocoding failed:", error);
        return null;
    }
}

export async function getIpLocation(): Promise<GeocodingResult | null> {
    try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        if (data.latitude && data.longitude) {
            return {
                id: 0, // Placeholder
                name: data.city,
                latitude: data.latitude,
                longitude: data.longitude,
                country: data.country_name,
                admin1: data.region
            };
        }
        return null;
    } catch (error) {
        console.error("IP Location failed", error);
        return null;
    }
}

export async function getWeatherData(lat: number, lon: number): Promise<WeatherData> {
    const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        current_weather: "true",
        hourly: "temperature_2m,relativehumidity_2m,windspeed_10m,visibility,apparent_temperature,precipitation",
        daily: "temperature_2m_max,temperature_2m_min,weathercode,sunrise,sunset,uv_index_max",
        timezone: "auto",
    });

    const res = await fetch(`${WEATHER_API}?${params.toString()}`);
    if (!res.ok) {
        throw new Error("Failed to fetch weather data");
    }
    return res.json();
}

export async function getHistoricalWeather(lat: number, lon: number, start: string, end: string): Promise<any> {
    // If range includes "today" or future, use Forecast API with past_days (up to 92 days)
    // If range is purely past, use Archive API. 
    // For simplicity in this "Month Overview", let's try using Archive for everything past, and Forecast for "Last 30 Days".

    // Check if end date is today or in future (or very recent)
    const endDateObj = new Date(end);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isRecent = endDateObj >= today;

    if (isRecent) {
        // Use Forecast API
        // We need to calculate past_days. 
        // Approx: Difference between today and start date
        const diffTime = Math.abs(today.getTime() - new Date(start).getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const past_days = Math.min(diffDays, 92); // Max 92

        const params = new URLSearchParams({
            latitude: lat.toString(),
            longitude: lon.toString(),
            hourly: "temperature_2m,relativehumidity_2m,visibility",
            daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max,weathercode", // Ensure weathercode is here
            timezone: "auto",
            past_days: past_days.toString(),
            forecast_days: Math.max(1, Math.min(16, Math.ceil((endDateObj.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) + 2)).toString()
        });
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
        return res.json();
    } else {
        // Use Archive API
        const params = new URLSearchParams({
            latitude: lat.toString(),
            longitude: lon.toString(),
            start_date: start,
            end_date: end,
            hourly: "temperature_2m,relativehumidity_2m,visibility", // Added temperature_2m
            daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max,weathercode",
            timezone: "auto"
        });
        const res = await fetch(`https://archive-api.open-meteo.com/v1/archive?${params.toString()}`);
        return res.json();
    }
}

export function getWeatherCondition(code: number): string {
    // WMO Weather interpretation codes (WW)
    // https://open-meteo.com/en/docs
    if (code === 0) return "Clear sky";
    if (code === 1 || code === 2 || code === 3) return "Partly cloudy";
    if (code >= 45 && code <= 48) return "Fog";
    if (code >= 51 && code <= 55) return "Drizzle";
    if (code >= 61 && code <= 65) return "Rain";
    if (code >= 71 && code <= 77) return "Snow";
    if (code >= 80 && code <= 82) return "Rain showers";
    if (code >= 95 && code <= 99) return "Thunderstorm";
    return "Unknown";
}

export function getWeatherIcon(code: number): string {
    if (code === 0) return "☀️";
    if (code === 1 || code === 2 || code === 3) return "⛅";
    if (code >= 45 && code <= 48) return "🌫️";
    if (code >= 51 && code <= 55) return "forcing";
    if (code >= 61 && code <= 65) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code >= 95 && code <= 99) return "⛈️";
    return "❓";
}
