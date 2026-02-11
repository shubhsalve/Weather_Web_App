"use client";

import { useState } from "react";
import { searchCity } from "../lib/weather";
import { GeocodingResult } from "../lib/types";

interface NavbarProps {
    onSelectCity: (city: GeocodingResult) => void;
}

export default function Navbar({ onSelectCity }: NavbarProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<GeocodingResult[]>([]);
    const [loading, setLoading] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;
        setLoading(true);
        try {
            const data = await searchCity(query);
            setResults(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <nav className="glass" style={{ padding: "1rem", margin: "1rem 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: "bold", fontSize: "1.5rem" }}>WeatherApp</div>

            <div style={{ position: "relative" }}>
                <form onSubmit={handleSearch} style={{ display: "flex", gap: "0.5rem" }}>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search city..."
                        style={{
                            background: "rgba(255,255,255,0.2)",
                            border: "none",
                            padding: "0.5rem 1rem",
                            borderRadius: "8px",
                            color: "white",
                            outline: "none",
                            backdropFilter: "blur(5px)"
                        }}
                    />
                    <button
                        type="submit"
                        style={{
                            background: "rgba(255,255,255,0.3)",
                            border: "none",
                            padding: "0.5rem 1rem",
                            borderRadius: "8px",
                            color: "white",
                            cursor: "pointer"
                        }}
                    >
                        {loading ? "..." : "Search"}
                    </button>
                </form>

                {/* Dropdown Results */}
                {results.length > 0 && (
                    <div className="glass" style={{
                        position: "absolute",
                        top: "100%",
                        left: 0,
                        right: 0,
                        marginTop: "0.5rem",
                        background: "rgba(0,0,0,0.8)",
                        zIndex: 50,
                        maxHeight: "200px",
                        overflowY: "auto"
                    }}>
                        {results.map((city) => (
                            <div
                                key={city.id}
                                onClick={() => {
                                    onSelectCity(city);
                                    setResults([]);
                                    setQuery("");
                                }}
                                style={{
                                    padding: "0.5rem 1rem",
                                    cursor: "pointer",
                                    borderBottom: "1px solid rgba(255,255,255,0.1)"
                                }}
                            >
                                {city.name}, {city.country}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </nav>
    );
}
