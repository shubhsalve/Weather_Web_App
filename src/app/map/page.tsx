"use client";

import dynamic from "next/dynamic";

const WeatherMap = dynamic(() => import("../../components/WeatherMap"), {
    ssr: false,
    loading: () => <div style={{ color: "white", display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>Loading Map...</div>
});

export default function MapPage() {
    return (
        <div style={{ padding: "1.5rem", height: "100vh", display: "flex", flexDirection: "column" }}>
            <h1 style={{ marginBottom: "1rem", fontWeight: "600", fontSize: "1.5rem", color: "white" }}>Global Weather Map</h1>
            <div style={{ flex: 1, borderRadius: "24px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.05)", position: "relative" }}>
                <WeatherMap />
                <div style={{ position: "absolute", bottom: "1rem", left: "1rem", right: "1rem", pointerEvents: "none", zIndex: 1000 }}>
                    <div style={{ background: "rgba(0,0,0,0.6)", padding: "0.5rem 1rem", borderRadius: "12px", color: "white", marginBottom: "10px", width: "fit-content", backdropFilter: "blur(4px)" }}>
                        👆 Click anywhere on the map to see the weather
                    </div>
                </div>
            </div>
        </div>
    );
}
