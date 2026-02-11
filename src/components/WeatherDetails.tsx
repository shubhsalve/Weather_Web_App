import { WeatherData } from "../lib/types";

interface WeatherDetailsProps {
    data: WeatherData;
}

export default function WeatherDetails({ data }: WeatherDetailsProps) {
    // Open-Meteo Current Weather doesn't have humidity/uv directly in 'current_weather' object usually,
    // but we requested hourly. We'll approximate current by using the first hourly index (0 is usually recent/current hour).
    // Actually, we should find the index matching current time, but index 0 is valid for 'now' roughly or we can use current_weather time.
    // For simplicity, we'll use hourly[0] or we can improve logic later.

    // Note: Open-Meteo hourly returns array starting from 00:00 of the requested days. 
    // We need to find the current hour index.
    const currentHourIndex = new Date().getHours();
    const humidity = data.hourly.relativehumidity_2m[currentHourIndex] ?? 0;

    // UV is not in our default request, maybe we skip or add it. I'll stick to Humidity/Wind.
    // We have Wind in current_weather.

    const details = [
        { label: "Humidity", value: `${humidity}%` },
        { label: "Wind Speed", value: `${data.current_weather.windspeed} km/h` },
        { label: "Wind Direction", value: `${data.current_weather.winddirection}°` },
        { label: "Precipitation", value: "0%" }, // Placeholder or need more data
    ];

    return (
        <div className="glass" style={{ padding: "1.5rem", marginTop: "1rem" }}>
            <h3 style={{ marginBottom: "1rem" }}>Details</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1rem" }}>
                {details.map((item, i) => (
                    <div key={i} style={{
                        background: "rgba(255,255,255,0.05)",
                        padding: "1rem",
                        borderRadius: "12px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center"
                    }}>
                        <span style={{ opacity: 0.7, fontSize: "0.9rem" }}>{item.label}</span>
                        <span style={{ fontSize: "1.2rem", fontWeight: "bold", marginTop: "0.2rem" }}>{item.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
