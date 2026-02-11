"use client";

import { useState, useEffect } from "react";
import { getWeatherData, getIpLocation, getWeatherCondition, getWeatherIcon, getHistoricalWeather } from "../lib/weather";
import { WeatherData } from "../lib/types";

export default function CalendarWidget() {
    // State for viewing the calendar (Month/Year)
    const [viewDate, setViewDate] = useState(new Date());

    // State for the specific selected day (for weather details)
    const [selectedDate, setSelectedDate] = useState(new Date());

    const [weather, setWeather] = useState<any>(null);
    const [locationName, setLocationName] = useState("Locating...");
    const [loading, setLoading] = useState(false);

    // Helper: Normalize date to clear time (for accurate comparisons)
    const normalizeDate = (d: Date) => {
        const n = new Date(d);
        n.setHours(0, 0, 0, 0);
        return n;
    };

    // Calendar Metric Logic based on `viewDate`
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    // Days in current view month
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Day of week the 1st starts on (0=Sun, 1=Mon...)
    const firstDayIndex = new Date(year, month, 1).getDay();
    // We want Monday start? Reference image usually Mon-Sun.
    // 0(Sun) -> 6, 1(Mon) -> 0
    const startOffset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

    const days = [];
    for (let i = 0; i < startOffset; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);

    const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    // Navigation Handlers
    const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
    const nextMonth = () => setViewDate(new Date(year, month + 1, 1));
    const goToToday = () => {
        const now = new Date();
        setViewDate(now);
        setSelectedDate(now);
    };

    // Fetch Data (Refetched when viewDate changes to get the correct month's data)
    useEffect(() => {
        async function loadData() {
            setLoading(true);
            try {
                const loc = await getIpLocation();
                if (loc) {
                    setLocationName(`${loc.name}, ${loc.country}`);

                    // Calculate start and end of the view month
                    // Note: API needs YYYY-MM-DD
                    const start = new Date(year, month, 1);
                    const end = new Date(year, month + 1, 0);

                    // Format as YYYY-MM-DD using proper local adjustments or UTC if consistent
                    // Using "en-CA" gives YYYY-MM-DD locally
                    const startStr = start.toLocaleDateString("en-CA");
                    const endStr = end.toLocaleDateString("en-CA");

                    const w = await getHistoricalWeather(loc.latitude, loc.longitude, startStr, endStr);
                    setWeather(w);
                }
            } catch (e) {
                console.error("Calendar weather error", e);
                setLocationName("Unknown Location");
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [year, month]);

    // Find weather for selectedDate
    const getSelectedDayWeather = () => {
        if (!weather || !weather.daily) return null;

        const selStr = normalizeDate(selectedDate).toISOString().split('T')[0];
        const idx = weather.daily.time.findIndex((t: string) => t === selStr);

        if (idx !== -1) {
            return {
                tempMax: weather.daily.temperature_2m_max[idx],
                tempMin: weather.daily.temperature_2m_min[idx],
                code: weather.daily.weathercode[idx],
                // Attempt to find humidity/wind if available
                humidity: 0, // Not fetched in daily usually, need simple placeholder or robust fetching
                windSpeed: weather.daily.windspeed_10m_max ? weather.daily.windspeed_10m_max[idx] : 0
            };
        }

        // Fallback: If selected date is TODAY, use current weather to be safe
        // BUT weather.current_weather might NOT exist for Archive calls.
        const todayStr = normalizeDate(new Date()).toISOString().split('T')[0];
        if (selStr === todayStr && weather.current_weather) {
            return {
                tempMax: weather.current_weather.temperature,
                tempMin: weather.current_weather.temperature, // best guess
                code: weather.current_weather.weathercode,
                humidity: 0,
                windSpeed: weather.current_weather.windspeed
            };
        }

        return null; // Date out of range
    };

    const selectedWeather = getSelectedDayWeather();
    // Safety: ensure selectedWeather exists before accessing properties
    const displayCondition = selectedWeather ? getWeatherCondition(selectedWeather.code) : "No Data";
    const displayTemp = selectedWeather ? Math.round(selectedWeather.tempMax) : "--";


    return (
        <div style={{
            display: "flex",
            width: "100%",
            maxWidth: "900px",
            height: "500px",
            background: "white",
            borderRadius: "12px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
            overflow: "hidden",
            fontFamily: "'Inter', sans-serif"
        }}>
            {/* Left Side - Weather Panel */}
            <div style={{
                flex: "0 0 35%",
                background: "#0f172a",
                position: "relative",
                color: "white",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "2rem 1rem",
                overflow: "hidden"
            }}>
                {/* Background Decor */}
                <div style={{ position: "absolute", top: "10%", left: "20%", width: "2px", height: "2px", background: "white", borderRadius: "50%", opacity: 0.8 }}></div>
                <div style={{ position: "absolute", top: "15%", right: "30%", width: "3px", height: "3px", background: "white", borderRadius: "50%", opacity: 0.6 }}></div>

                {/* Date Display Loop checking selectedDate */}
                <div style={{ fontSize: "1.2rem", fontWeight: "300", textAlign: "center", width: "100%", marginTop: "10px" }}>
                    {selectedDate.toLocaleDateString("en-US", { weekday: 'long' })}
                    <div style={{ fontSize: "0.9rem", opacity: 0.7 }}>
                        {selectedDate.toLocaleDateString("en-US", { day: 'numeric', month: 'long', year: 'numeric' })}
                    </div>
                </div>


                {/* Icon */}
                <div style={{ position: "relative", width: "100px", height: "100px", margin: "1rem 0" }}>
                    <div style={{
                        width: "60px", height: "60px", background: "#fcd34d", borderRadius: "50%",
                        boxShadow: "0 0 20px rgba(253, 224, 71, 0.5)",
                        margin: "0 auto"
                    }}></div>
                    <div style={{ position: "absolute", bottom: 0, left: -10, fontSize: "4rem", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.3))" }}>
                        {selectedWeather ? getWeatherIcon(selectedWeather.code) : "❓"}
                    </div>
                </div>

                {/* Weather Info */}
                <div style={{ textAlign: "center", zIndex: 10 }}>
                    <div style={{ fontSize: "4rem", fontWeight: "300", lineHeight: 1 }}>
                        {displayTemp}<span style={{ fontSize: "2rem" }}>°c</span>
                    </div>
                    <div style={{ width: "30px", height: "2px", background: "white", margin: "1rem auto", opacity: 0.5 }}></div>
                    <div style={{ textTransform: "capitalize", fontSize: "1.1rem", opacity: 0.9 }}>
                        {displayCondition}
                    </div>
                </div>

                {/* Location */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem", marginTop: "auto", zIndex: 10 }}>
                    <span>📍</span> {locationName}
                </div>

                {/* Hill Decor */}
                <svg viewBox="0 0 1440 320" style={{ position: "absolute", bottom: -20, left: 0, width: "200%", height: "auto", opacity: 0.1, zIndex: 0 }}>
                    <path fill="#ffffff" fillOpacity="1" d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,224C672,245,768,267,864,261.3C960,256,1056,224,1152,197.3C1248,171,1344,149,1392,138.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
                </svg>
            </div>

            {/* Right Side - Calendar */}
            <div style={{ flex: "1", padding: "2.5rem", position: "relative", display: "flex", flexDirection: "column" }}>

                {/* Header with Navigation */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
                    <h2 style={{ color: "#1f2937", fontSize: "1.8rem", fontWeight: "400", margin: 0 }}>
                        {monthNames[month]}, {year}
                    </h2>
                    <div style={{ display: "flex", gap: "10px" }}>
                        <button onClick={prevMonth} style={{ background: "transparent", border: "none", fontSize: "1.5rem", cursor: "pointer", color: "#6b7280" }}>&lt;</button>
                        <button onClick={nextMonth} style={{ background: "transparent", border: "none", fontSize: "1.5rem", cursor: "pointer", color: "#6b7280" }}>&gt;</button>
                    </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "0.5rem", textAlign: "center", flex: 1 }}>
                    {/* Header */}
                    {weekDays.map(d => (
                        <div key={d} style={{ color: "#9ca3af", fontSize: "0.85rem", fontWeight: "600", marginBottom: "0.5rem" }}>{d}</div>
                    ))}

                    {/* Days */}
                    {days.map((d, i) => {
                        // Check if this specific rendered day matches selectedDate
                        const isSelected = d !== null &&
                            selectedDate.getDate() === d &&
                            selectedDate.getMonth() === month &&
                            selectedDate.getFullYear() === year;

                        // Check if this specific rendered day matches TODAY
                        const current = new Date();
                        const isToday = d !== null &&
                            current.getDate() === d &&
                            current.getMonth() === month &&
                            current.getFullYear() === year;

                        return (
                            <div key={i}
                                onClick={() => {
                                    if (d !== null) setSelectedDate(new Date(year, month, d));
                                }}
                                style={{
                                    height: "40px",
                                    width: "40px",
                                    margin: "0 auto",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "0.95rem",
                                    borderRadius: "50%",
                                    cursor: d !== null ? "pointer" : "default",
                                    background: isSelected ? "#1e3c72" : "transparent",
                                    color: isSelected ? "white" : (isToday ? "#1e3c72" : (d !== null ? "#374151" : "transparent")),
                                    fontWeight: isToday ? "bold" : "normal",
                                    border: isToday && !isSelected ? "1px solid #1e3c72" : "none",
                                    transition: "all 0.2s"
                                }}>
                                {d || ""}
                            </div>
                        )
                    })}
                </div>

                <div style={{ textAlign: "center", marginTop: "1rem" }}>
                    <span style={{ fontSize: "0.8rem", color: "#9ca3af", cursor: "pointer" }} onClick={goToToday}>Jump to Today</span>
                </div>

            </div>
        </div>
    );
}
