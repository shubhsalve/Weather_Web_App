"use client";

import { useState, useEffect } from "react";
import { getWeatherData, searchCity } from "../../lib/weather";
import { GeocodingResult, WeatherData } from "../../lib/types";

interface SavedCity extends GeocodingResult {
    weather?: WeatherData;
    temp?: number;
    condition?: string;
    humidity?: number;
    windSpeed?: number;
    feelsLike?: number;
}

export default function SavedPage() {
    const [savedCities, setSavedCities] = useState<SavedCity[]>([]);
    const [loading, setLoading] = useState(true);

    // Search State
    const [isAdding, setIsAdding] = useState(false);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<GeocodingResult[]>([]);
    const [searchLoading, setSearchLoading] = useState(false);

    useEffect(() => {
        loadSavedCities();
    }, []);

    const loadSavedCities = async () => {
        setLoading(true);
        const stored = localStorage.getItem("savedLocations");
        if (stored) {
            let cities: SavedCity[] = JSON.parse(stored);

            // Allow initial render with stored data, then refresh in background
            setSavedCities(cities);
            setLoading(false);

            // Fetch updated weather for all
            const updatedCities = await Promise.all(cities.map(async (city) => {
                try {
                    const data = await getWeatherData(city.latitude, city.longitude);
                    return {
                        ...city,
                        weather: data,
                        temp: Math.round(data.current_weather.temperature),
                        condition: getConditionText(data.current_weather.weathercode),
                        humidity: calculateHumidity(data),
                        windSpeed: data.current_weather.windspeed,
                        feelsLike: data.hourly.apparent_temperature[0] // Approximation from first hourly
                    };
                } catch (e) {
                    return city;
                }
            }));
            setSavedCities(updatedCities);
            localStorage.setItem("savedLocations", JSON.stringify(updatedCities));
        } else {
            setLoading(false);
        }
    };

    // Helper functions (reused logic)
    const getConditionText = (code: number) => {
        if (code === 0) return "Clear Sky";
        if (code === 1 || code === 2 || code === 3) return "Partly Cloudy";
        if (code >= 45 && code <= 48) return "Foggy";
        if (code >= 51 && code <= 67) return "Rainy";
        if (code >= 71 && code <= 77) return "Snowy";
        if (code >= 95) return "Thunderstorm";
        return "Unknown";
    };

    const calculateHumidity = (data: WeatherData) => {
        // Simple approximation or extraction logic if available, similar to other components
        if (data.hourly && data.hourly.relativehumidity_2m) {
            return data.hourly.relativehumidity_2m[0]; // Take current hour
        }
        return 0;
    };

    // Search Logic
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.trim().length > 2) {
                setSearchLoading(true);
                try {
                    const cities = await searchCity(query);
                    setResults(cities);
                } catch (error) {
                    console.error("Search error", error);
                } finally {
                    setSearchLoading(false);
                }
            } else {
                setResults([]);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [query]);

    const handleAddCity = async (city: GeocodingResult) => {
        // Avoid duplicates
        if (savedCities.some(c => c.id === city.id)) {
            setIsAdding(false);
            setQuery("");
            return;
        }

        setIsAdding(false);
        setQuery("");

        // Optimistic add with loading state placeholder? 
        // Or fetch first. fetching first is better UX for data completeness.

        try {
            const data = await getWeatherData(city.latitude, city.longitude);
            const newCity: SavedCity = {
                ...city,
                weather: data,
                temp: Math.round(data.current_weather.temperature),
                condition: getConditionText(data.current_weather.weathercode),
                humidity: calculateHumidity(data),
                windSpeed: data.current_weather.windspeed,
                feelsLike: data.hourly.apparent_temperature[0]
            };

            const updated = [...savedCities, newCity];
            setSavedCities(updated);
            localStorage.setItem("savedLocations", JSON.stringify(updated));
        } catch (e) {
            console.error("Failed to add city", e);
        }
    };

    const handleDeleteCity = (e: React.MouseEvent, id: number) => {
        e.stopPropagation(); // Prevent card click if we make cards clickable later
        const updated = savedCities.filter(c => c.id !== id);
        setSavedCities(updated);
        localStorage.setItem("savedLocations", JSON.stringify(updated));
    };

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "var(--background)", color: "white" }}>
            <main style={{ flex: 1, padding: "2rem", overflowY: "auto", height: "100vh" }}>
                <h1 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1.5rem" }}>Saved Locations</h1>

                {/* Add Modal */}
                {isAdding && (
                    <div style={{
                        position: "fixed", inset: 0,
                        background: "rgba(0,0,0,0.7)",
                        zIndex: 200,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backdropFilter: "blur(4px)"
                    }} onClick={() => setIsAdding(false)}>
                        <div style={{
                            background: "#1e293b",
                            padding: "2rem",
                            borderRadius: "24px",
                            width: "400px",
                            maxWidth: "90%",
                            border: "1px solid rgba(255,255,255,0.1)",
                            boxShadow: "0 20px 50px rgba(0,0,0,0.5)"
                        }} onClick={e => e.stopPropagation()}>
                            <h3 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "1rem" }}>Add Location</h3>
                            <input
                                autoFocus
                                type="text"
                                placeholder="Search city..."
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                style={{
                                    width: "100%",
                                    padding: "1rem",
                                    borderRadius: "12px",
                                    background: "rgba(0,0,0,0.3)",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    color: "white",
                                    outline: "none",
                                    marginBottom: "1rem"
                                }}
                            />

                            <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                                {searchLoading && <div style={{ color: "#9ca3af", textAlign: "center" }}>Searching...</div>}
                                {results.map(city => (
                                    <div key={city.id} onClick={() => handleAddCity(city)} style={{
                                        padding: "1rem",
                                        borderBottom: "1px solid rgba(255,255,255,0.05)",
                                        cursor: "pointer",
                                        transition: "background 0.2s",
                                        borderRadius: "8px"
                                    }}
                                        onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                    >
                                        <div style={{ fontWeight: "500" }}>{city.name}</div>
                                        <div style={{ fontSize: "0.8rem", color: "#9ca3af" }}>{city.country}</div>
                                    </div>
                                ))}
                            </div>

                            <button onClick={() => setIsAdding(false)} style={{
                                marginTop: "1rem",
                                width: "100%",
                                padding: "0.75rem",
                                borderRadius: "12px",
                                border: "none",
                                background: "rgba(255,255,255,0.1)",
                                color: "white",
                                cursor: "pointer"
                            }}>
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
                    {savedCities.map((city) => (
                        <div key={city.id} className="glass" style={{
                            padding: "1.5rem",
                            borderRadius: "24px",
                            background: "linear-gradient(135deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.8) 100%)",
                            border: "1px solid rgba(255,255,255,0.05)",
                            display: "flex",
                            flexDirection: "column",
                            gap: "1rem",
                            transition: "all 0.3s ease",
                            position: "relative",
                            minHeight: "220px"
                        }}>
                            {/* Delete Button */}
                            <button onClick={(e) => handleDeleteCity(e, city.id)} style={{
                                position: "absolute",
                                top: "1rem",
                                right: "1rem",
                                background: "rgba(0,0,0,0.2)",
                                border: "none",
                                borderRadius: "50%",
                                width: "32px",
                                height: "32px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                color: "#ef4444",
                                opacity: 0.7,
                                transition: "opacity 0.2s"
                            }}
                                onMouseEnter={e => e.currentTarget.style.opacity = "1"}
                                onMouseLeave={e => e.currentTarget.style.opacity = "0.7"}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>

                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                <div>
                                    <h3 style={{ fontSize: "1.5rem", fontWeight: "700" }}>{city.name}</h3>
                                    <p style={{ color: "#9ca3af", fontSize: "0.9rem" }}>{city.country}</p>
                                </div>
                                <div style={{ fontSize: "2.5rem" }}>
                                    {city.condition?.includes("Rain") ? "⛈" : city.condition?.includes("Cloud") ? "☁️" : "☀️"}
                                </div>
                            </div>

                            <div style={{ marginTop: "auto" }}>
                                <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
                                    <div style={{ fontSize: "3.5rem", fontWeight: "bold", lineHeight: 1 }}>{city.temp}°</div>
                                    <span style={{ fontSize: "1rem", color: "#9ca3af" }}>{city.condition}</span>
                                </div>

                                {/* Info Grid */}
                                <div style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr 1fr",
                                    gap: "10px",
                                    marginTop: "1.5rem",
                                    paddingTop: "1rem",
                                    borderTop: "1px solid rgba(255,255,255,0.1)"
                                }}>
                                    <div>
                                        <div style={{ fontSize: "0.75rem", color: "#9ca3af" }}>Humidity</div>
                                        <div style={{ fontWeight: "500" }}>{city.humidity}%</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: "0.75rem", color: "#9ca3af" }}>Wind</div>
                                        <div style={{ fontWeight: "500" }}>{city.windSpeed} <span style={{ fontSize: "0.7rem" }}>km/h</span></div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: "0.75rem", color: "#9ca3af" }}>Feels Like</div>
                                        <div style={{ fontWeight: "500" }}>{city.feelsLike ? Math.round(city.feelsLike) : city.temp}°</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Add New Button */}
                    <div
                        onClick={() => setIsAdding(true)}
                        className="glass"
                        style={{
                            padding: "1.5rem",
                            borderRadius: "24px",
                            background: "rgba(255, 255, 255, 0.02)",
                            border: "2px dashed rgba(255,255,255,0.1)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            minHeight: "220px",
                            transition: "background 0.2s"
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)"}
                        onMouseLeave={e => e.currentTarget.style.background = "rgba(255, 255, 255, 0.02)"}
                    >
                        <div style={{ textAlign: "center", color: "#6b7280" }}>
                            <div style={{
                                fontSize: "3rem",
                                marginBottom: "0.5rem",
                                background: "rgba(255,255,255,0.05)",
                                width: "60px",
                                height: "60px",
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                margin: "0 auto 1rem auto"
                            }}>+</div>
                            <div style={{ fontWeight: "500" }}>Add Location</div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
