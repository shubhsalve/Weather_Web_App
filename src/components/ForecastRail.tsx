import { WeatherData } from "../lib/types";
import { getWeatherCondition } from "../lib/weather";

interface ForecastRailProps {
    data: WeatherData;
}

export default function ForecastRail({ data }: ForecastRailProps) {
    const daily = data.daily;
    const days = daily.time.map((t, i) => ({
        time: t,
        max: daily.temperature_2m_max[i],
        min: daily.temperature_2m_min[i],
        code: daily.weathercode[i],
    })).slice(0, 5); // Next 5 days

    return (
        <div className="glass" style={{ padding: "1.5rem", marginTop: "1rem" }}>
            <h3 style={{ marginBottom: "1rem" }}>5-Day Forecast</h3>
            <div style={{ display: "flex", overflowX: "auto", gap: "1rem", paddingBottom: "0.5rem" }}>
                {days.map((day, i) => {
                    const date = new Date(day.time);
                    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
                    const condition = getWeatherCondition(day.code);

                    return (
                        <div key={i} style={{
                            minWidth: "120px",
                            textAlign: "center",
                            padding: "1rem",
                            background: "rgba(255,255,255,0.05)",
                            borderRadius: "12px"
                        }}>
                            <div style={{ fontWeight: "bold", marginBottom: "0.5rem" }}>{dayName}</div>
                            <div style={{ fontSize: "0.9rem", marginBottom: "0.5rem", height: "40px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                {condition}
                            </div>
                            <div style={{ fontWeight: "bold" }}>{Math.round(day.max)}° <span style={{ opacity: 0.6, fontSize: "0.9rem" }}>{Math.round(day.min)}°</span></div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
