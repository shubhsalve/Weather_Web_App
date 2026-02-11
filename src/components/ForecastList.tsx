import { WeatherData } from "../lib/types";
import { getWeatherCondition } from "../lib/weather";

interface ForecastListProps {
    data: WeatherData;
}

export default function ForecastList({ data }: ForecastListProps) {
    const daily = data.daily;
    // Use first 7 days
    const days = daily.time.map((t, i) => ({
        time: t,
        max: daily.temperature_2m_max[i],
        min: daily.temperature_2m_min[i],
        code: daily.weathercode[i],
    })).slice(0, 7);

    return (
        <div className="glass" style={{ padding: "1rem", height: "100%", display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                <h3 style={{ fontSize: "1rem", fontWeight: "600" }}>7 Days Forecast</h3>
            </div>

            <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                flex: 1,
                overflowY: "auto",
                // Hide scrollbar
                scrollbarWidth: "none",
                msOverflowStyle: "none",
            }}
                className="hide-scroll"
            >
                <style jsx>{`
                    .hide-scroll::-webkit-scrollbar {
                        display: none;
                    }
                `}</style>
                {days.map((day, i) => {
                    const date = new Date(day.time);
                    const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
                    const dateStr = date.toLocaleDateString("en-US", { day: "numeric", month: "long" });
                    const condition = getWeatherCondition(day.code);
                    const icon = condition.includes("Rain") ? "⛈" : condition.includes("Cloud") ? "☁️" : "☀️";

                    return (
                        <div key={i} style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "0.5rem 0.75rem", // Increased padding
                            borderRadius: "12px", // Rounded corners
                            transition: "background 0.2s ease",
                            cursor: "default",
                            fontSize: "0.95rem"
                        }}
                            onMouseEnter={e => e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)"}
                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", width: "110px" }}>
                                <span style={{ fontSize: "1.2rem" }}>{icon}</span>
                                <span style={{ fontWeight: "700" }}>{Math.round(day.max)}°</span>
                                <span style={{ opacity: 0.5, fontSize: "0.85rem" }}>/{Math.round(day.min)}°</span>
                            </div>

                            <div style={{ opacity: 0.6, fontSize: "0.85rem", flex: 1, textAlign: "right", paddingRight: "1rem" }}>
                                {dateStr}
                            </div>

                            <div style={{ width: "80px", textAlign: "right", fontWeight: "600", color: "#f3f4f6" }}>
                                {dayName}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
