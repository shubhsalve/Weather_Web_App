import { WeatherData } from "../lib/types";

interface HighlightGridProps {
    data: WeatherData;
}

export default function HighlightGrid({ data }: HighlightGridProps) {
    const current = data.current_weather;
    const todayDaily = data.daily;
    const hourly = data.hourly;
    const currentHourIndex = new Date().getHours();

    const humidity = hourly.relativehumidity_2m[currentHourIndex];
    const visibility = hourly.visibility[currentHourIndex] ? (hourly.visibility[currentHourIndex] / 1000).toFixed(1) : "N/A"; // km
    const feelsLike = hourly.apparent_temperature[currentHourIndex];
    const uvIndex = todayDaily.uv_index_max[0];

    // Time formatting
    const formatTime = (isoString: string) => new Date(isoString).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const sunriseTime = formatTime(todayDaily.sunrise[0]);
    const sunsetTime = formatTime(todayDaily.sunset[0]);

    // Sun Position Logic
    const now = new Date().getTime();
    const sunrise = new Date(todayDaily.sunrise[0]).getTime();
    const sunset = new Date(todayDaily.sunset[0]).getTime();
    const dayLength = sunset - sunrise;
    const elapsed = now - sunrise;
    // progress 0 to 1, clamped
    let sunProgress = 0;
    if (elapsed > 0 && elapsed < dayLength) {
        sunProgress = elapsed / dayLength;
    } else if (elapsed >= dayLength) {
        sunProgress = 1;
    }

    // Wind Chart Data (Past 3 hours + Current + Next 4 hours = 8 points)
    // Ensure index bounds
    const startIdx = Math.max(0, currentHourIndex - 3);
    const endIdx = Math.min(hourly.time.length, currentHourIndex + 5);
    const windData = hourly.windspeed_10m.slice(startIdx, endIdx);

    // Generate smooth SVG path for wind
    const points = windData.map((speed, i) => {
        const x = (i / (windData.length - 1)) * 100;
        // Normalize speed for height (assuming max around 30km/h for scaling visually, clamp it)
        const y = 50 - Math.min((speed / 40) * 40, 40);
        return `${x},${y}`;
    }).join(" ");

    // Curving logic (simple bezier approximation or just polyline) - using polyline for reliability first, or simple cubic bezier manually
    // Actually, distinct points for a "wave" look might need a library, but polyline with round join is okay. 
    // Let's try to make a simple curve string.
    let pathD = `M 0,${50 - Math.min((windData[0] / 40) * 40, 40)}`;
    for (let i = 0; i < windData.length - 1; i++) {
        const x1 = (i / (windData.length - 1)) * 100;
        const y1 = 50 - Math.min((windData[i] / 40) * 40, 40);
        const x2 = ((i + 1) / (windData.length - 1)) * 100;
        const y2 = 50 - Math.min((windData[i + 1] / 40) * 40, 40);
        const xc = (x1 + x2) / 2;
        const yc = (y1 + y2) / 2; // Simple midpoints
        pathD += ` Q ${x1},${y1} ${xc},${yc} T ${x2},${y2}`; // Attempting smooth curve
    }

    // Dew Point estimation (simple approximation: T - (100 - RH)/5)
    const dewPoint = (current.temperature - (100 - humidity) / 5).toFixed(0);

    const getVisibilityDescription = (km: string) => {
        const val = parseFloat(km);
        if (val > 10) return "It's perfectly clear right now.";
        if (val > 5) return "Haze is affecting visibility.";
        return "Poor visibility expected.";
    };

    const getFeelsLikeDescription = (feels: number, actual: number) => {
        if (feels > actual) return "Humidity is making it feel hotter.";
        if (feels < actual) return "Wind is making it feel cooler.";
        return "Similar to the actual temperature.";
    };


    return (
        <div style={{ marginTop: "0", color: "white" }}>
            <h3 style={{ marginBottom: "1rem", fontSize: "1.2rem", fontWeight: "600" }}>Today's Highlight</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "0.75rem", width: "100%" }}>

                {/* Wind Status */}
                <div className="highlight-card" style={{ padding: "1rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ color: "#9ca3af", fontSize: "0.9rem", fontWeight: "500" }}>Wind Status</div>

                    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                        <svg viewBox="0 0 100 50" style={{ width: "100%", height: "100%", overflow: "visible" }} preserveAspectRatio="none">
                            <defs>
                                <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.5" />
                                    <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            <path d="M0,35 C20,30 25,10 50,25 S80,40 100,20" fill="none" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M0,35 C20,30 25,10 50,25 S80,40 100,20 V 50 H 0 Z" fill="url(#windGradient)" />
                        </svg>
                    </div>

                    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: "0.5rem" }}>
                        <div style={{ fontSize: "1.8rem", fontWeight: "400", fontFamily: "sans-serif" }}>
                            {current.windspeed} <span style={{ fontSize: "0.9rem", color: "#9ca3af" }}>km/h</span>
                        </div>
                        <div style={{ color: "#9ca3af", fontSize: "0.8rem" }}>{formatTime(new Date().toISOString())}</div>
                    </div>
                </div>

                {/* UV Index */}
                <div className="highlight-card" style={{ padding: "1rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ color: "#9ca3af", fontSize: "0.9rem", fontWeight: "500" }}>UV Index</div>

                    <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg viewBox="0 0 100 60" style={{ width: "85%", overflow: "visible" }}>
                            <defs>
                                <linearGradient id="uvGaugeGradient" x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0%" stopColor="#3b82f6" />
                                    <stop offset="100%" stopColor="#f59e0b" />
                                </linearGradient>
                            </defs>
                            <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#374151" strokeWidth="8" strokeLinecap="round" />
                            <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="url(#uvGaugeGradient)" strokeWidth="8" strokeLinecap="round"
                                strokeDasharray="125.6"
                                strokeDashoffset={125.6 * (1 - Math.min(uvIndex || 0, 12) / 12)}
                                style={{ transition: "stroke-dashoffset 1s ease-out" }}
                            />
                        </svg>
                        <div style={{ position: "absolute", bottom: "0", left: "0", right: "0", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                            <div style={{ fontSize: "1.8rem", fontWeight: "400", lineHeight: "1.2" }}>{uvIndex?.toFixed(1) ?? "0"}</div>
                            <div style={{ fontSize: "0.8rem", color: "#9ca3af" }}>UV</div>
                        </div>
                    </div>
                </div>

                {/* Sunrise & Sunset */}
                <div className="highlight-card" style={{ padding: "1rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ color: "#9ca3af", fontSize: "0.9rem", fontWeight: "500" }}>Sunrise & Sunset</div>

                    <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg viewBox="0 0 120 60" style={{ width: "100%", overflow: "visible" }}>
                            <path d="M 10,50 A 50,50 0 0,1 110,50" fill="none" stroke="#4b5563" strokeWidth="2" strokeDasharray="6 6" />
                            {(() => {
                                const p = Math.max(0, Math.min(1, sunProgress));
                                const angle = Math.PI * (1 - p);
                                const r = 50;
                                const cx = 60;
                                const cy = 50;
                                const x = cx + r * Math.cos(angle);
                                const y = cy - r * Math.sin(angle);
                                return (
                                    <g>
                                        <path d={`M 10,50 A 50,50 0 0,1 ${x},${y}`} fill="none" stroke="#fbbf24" strokeWidth="3" />
                                        <g transform={`translate(${x}, ${y})`}>
                                            <circle r="6" fill="#fbbf24" stroke="#1b1b25" strokeWidth="2" />
                                            <circle r="10" fill="#fbbf24" opacity="0.2" />
                                        </g>
                                    </g>
                                );
                            })()}
                            <line x1="5" y1="55" x2="115" y2="55" stroke="#374151" strokeWidth="1" />
                            <rect x="5" y="48" width="10" height="14" fill="#fbbf24" rx="2" />
                            <rect x="105" y="48" width="10" height="14" fill="#4b5563" rx="2" />
                        </svg>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                        <div>
                            <div style={{ fontSize: "0.7rem", color: "#9ca3af" }}>Sunrise</div>
                            <div style={{ fontSize: "0.9rem", fontWeight: "500" }}>{sunriseTime}</div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                            <div style={{ fontSize: "0.7rem", color: "#9ca3af" }}>Sunset</div>
                            <div style={{ fontSize: "0.9rem", fontWeight: "500" }}>{sunsetTime}</div>
                        </div>
                    </div>
                </div>

                {/* Humidity */}
                <div className="highlight-card" style={{ padding: "1rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div style={{ color: "#9ca3af", fontSize: "0.9rem", fontWeight: "500" }}>Humidity</div>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" /></svg>
                    </div>
                    <div style={{ marginTop: "auto" }}>
                        <div style={{ fontSize: "2rem", fontWeight: "400" }}>{humidity}<span style={{ fontSize: "1rem", verticalAlign: "top" }}>%</span></div>
                    </div>
                </div>

                {/* Visibility */}
                <div className="highlight-card" style={{ padding: "1rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div style={{ color: "#9ca3af", fontSize: "0.9rem", fontWeight: "500" }}>Visibility</div>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                    </div>
                    <div style={{ marginTop: "auto" }}>
                        <div style={{ fontSize: "2rem", fontWeight: "400" }}>{visibility} <span style={{ fontSize: "1rem", verticalAlign: "top" }}>km</span></div>
                    </div>
                </div>



            </div>
        </div>
    );
}
