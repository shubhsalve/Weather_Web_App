import { useState, useEffect } from "react";
import { WeatherData, GeocodingResult } from "../lib/types";
import { getWeatherCondition, searchCity } from "../lib/weather";

interface CurrentWeatherProps {
    data: WeatherData;
    city: GeocodingResult;
    onLocationSelect?: (city: GeocodingResult) => void;
}

export default function CurrentWeather({ data, city, onLocationSelect }: CurrentWeatherProps) {
    const current = data?.current_weather;

    // Fallback for historical data (if current_weather is missing)
    let temp = 0;
    let condition = "Unknown";

    if (current) {
        temp = Math.round(current.temperature);
        condition = getWeatherCondition(current.weathercode);
    } else if (data?.hourly && data.hourly.temperature_2m && data.hourly.temperature_2m.length > 0) {
        // Use noon temperature or max for the day as proxy
        // Assuming hourly data covers the day
        const midIndex = Math.floor(data.hourly.temperature_2m.length / 2);
        temp = Math.round(data.hourly.temperature_2m[midIndex]);
        // Try to find weather code in daily or hourly
        if (data.daily && data.daily.weathercode && data.daily.weathercode.length > 0) {
            condition = getWeatherCondition(data.daily.weathercode[0]);
        }
    } else {
        // No data available
        temp = 0; // Or handle as "--"
    }

    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<GeocodingResult[]>([]);
    const [loading, setLoading] = useState(false);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.trim().length > 2) {
                setLoading(true);
                try {
                    const cities = await searchCity(query);
                    setResults(cities);
                } catch (error) {
                    console.error("Search error", error);
                } finally {
                    setLoading(false);
                }
            } else {
                setResults([]);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [query]);

    const handleSelect = (selectedCity: GeocodingResult) => {
        if (onLocationSelect) {
            onLocationSelect(selectedCity);
        }
        setIsSearchOpen(false);
        setQuery("");
        setResults([]);
    };

    return (
        <div className="glass" style={{
            padding: "1.2rem", // Reduced padding
            position: "relative",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "linear-gradient(135deg, rgba(40,48,72,0.6) 0%, rgba(133,147,152,0.1) 100%)",
            minHeight: "300px" // Reduced min-height
        }}>
            <div style={{ position: "absolute", top: "1rem", right: "1rem", zIndex: 10 }}>
                {isSearchOpen ? (
                    <div style={{ width: "220px", position: "absolute", right: 0, top: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", background: "#1f2937", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.1)", padding: "0.2rem 0.5rem" }}>
                            <span style={{ cursor: "pointer", padding: "0.4rem", fontSize: "0.9rem" }}>🔍</span>
                            <input
                                autoFocus
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search city..."
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "white",
                                    outline: "none",
                                    width: "100%",
                                    fontSize: "0.8rem",
                                    padding: "0.2rem"
                                }}
                            />
                            <button onClick={() => setIsSearchOpen(false)} style={{ background: "none", border: "none", color: "#9ca3af", cursor: "pointer", fontSize: "1rem", padding: "0 0.5rem" }}>×</button>
                        </div>

                        {/* Results Dropdown */}
                        {(results.length > 0 || loading) && (
                            <div style={{
                                marginTop: "0.5rem",
                                background: "#1f2937",
                                borderRadius: "12px",
                                border: "1px solid rgba(255,255,255,0.1)",
                                maxHeight: "200px",
                                overflowY: "auto",
                                boxShadow: "0 4px 20px rgba(0,0,0,0.5)"
                            }}>
                                {loading && <div style={{ padding: "0.5rem", color: "#9ca3af", fontSize: "0.8rem", textAlign: "center" }}>Searching...</div>}
                                {!loading && results.map((result) => (
                                    <div
                                        key={result.id}
                                        onClick={() => handleSelect(result)}
                                        style={{
                                            padding: "0.5rem",
                                            borderBottom: "1px solid rgba(255,255,255,0.05)",
                                            cursor: "pointer",
                                            fontSize: "0.8rem",
                                            transition: "background 0.2s"
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
                                        onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                    >
                                        <div style={{ fontWeight: "500" }}>{result.name}</div>
                                        <div style={{ fontSize: "0.7rem", color: "#9ca3af" }}>{result.admin1 ? `${result.admin1}, ` : ""}{result.country}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div
                        onClick={() => setIsSearchOpen(true)}
                        style={{
                            background: "rgba(255,255,255,0.1)",
                            borderRadius: "50%",
                            width: "32px",
                            height: "32px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            transition: "background 0.3s"
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.2)"}
                        onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
                    >
                        <span style={{ fontSize: "0.9rem" }}>🔍</span>
                    </div>
                )}
            </div>

            <div>
                {/* Weather Icon */}
                <div style={{ fontSize: "3.5rem", marginBottom: "0.25rem" }}>
                    {condition.includes("Rain") ? "⛈" : condition.includes("Cloud") ? "☁️" : "☀️"}
                </div>

                <div style={{ fontSize: "3.5rem", fontWeight: "bold", lineHeight: "1.0" }}>
                    {temp}°c
                </div>
                <div style={{ fontSize: "1rem", marginTop: "0.25rem", opacity: 0.9 }}>
                    {condition}
                </div>
            </div>

            <div style={{ marginTop: "1.5rem", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                    <span>📍</span>
                    <span style={{ fontSize: "0.9rem", fontWeight: "500" }}>{city.name}, {city.country}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", opacity: 0.7, fontSize: "0.8rem" }}>
                    <span>📅</span>
                    <span>{new Date().toLocaleString('en-US', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: 'numeric' })}</span>
                </div>
            </div>
        </div>
    );
}
