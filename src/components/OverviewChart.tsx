"use client";

import { useMemo, useState, useEffect } from "react";
import { getHistoricalWeather } from "../lib/weather";

interface OverviewChartProps {
    lat: number;
    lon: number;
}

type Tab = "Humidity" | "Rainfall" | "Windspeed";

export default function OverviewChart({ lat, lon }: OverviewChartProps) {
    const [activeTab, setActiveTab] = useState<Tab>("Humidity");
    const [viewDate, setViewDate] = useState(new Date());
    const [chartData, setChartData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hoveredPoint, setHoveredPoint] = useState<any | null>(null);

    const formatDate = (d: Date) => d.toISOString().split('T')[0];

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                const end = new Date(viewDate);
                const start = new Date(viewDate);
                start.setDate(end.getDate() - 29);

                const data = await getHistoricalWeather(lat, lon, formatDate(start), formatDate(end));

                if (data && data.daily) {
                    const processed = data.daily.time.map((t: string, i: number) => {
                        let val = 0;
                        let label = new Date(t).toLocaleDateString("en-US", { day: 'numeric', month: 'short' });

                        if (activeTab === "Rainfall") {
                            val = data.daily.precipitation_sum[i];
                        } else if (activeTab === "Windspeed") {
                            val = data.daily.windspeed_10m_max[i];
                        } else if (activeTab === "Humidity") {
                            if (data.hourly && data.hourly.relativehumidity_2m) {
                                const dayStart = t;
                                const hourlyIndices = data.hourly.time
                                    .map((ht: string, idx: number) => ht.startsWith(dayStart) ? idx : -1)
                                    .filter((idx: number) => idx !== -1);

                                if (hourlyIndices.length > 0) {
                                    const sum = hourlyIndices.reduce((acc: number, idx: number) => acc + data.hourly.relativehumidity_2m[idx], 0);
                                    val = sum / hourlyIndices.length;
                                }
                            }
                        }

                        return { date: t, label, value: val };
                    });
                    setChartData(processed);
                }
            } catch (e) {
                console.error("Overview fetch error", e);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [lat, lon, viewDate, activeTab]);

    const prevMonth = () => {
        const d = new Date(viewDate);
        d.setDate(d.getDate() - 30);
        setViewDate(d);
    };

    const nextMonth = () => {
        const d = new Date(viewDate);
        const today = new Date();
        if (d >= today) return;
        d.setDate(d.getDate() + 30);
        if (d > today) setViewDate(today);
        else setViewDate(d);
    };

    const width = 800;
    const height = 250;
    const padding = 40;

    const svgPath = useMemo(() => {
        if (chartData.length === 0) return "";
        const maxVal = Math.max(...chartData.map(d => d.value), 10);

        const points = chartData.map((d, i) => {
            const x = (i / (chartData.length - 1)) * (width - padding * 2) + padding;
            const y = height - padding - ((d.value) / (maxVal * 1.2)) * (height - padding * 2);
            return [x, y];
        });

        const bezierCommand = (point: number[], i: number, a: number[][]): string => {
            const [cpsX, cpsY] = controlPoint(a[i - 1], a[i - 2], point);
            const [cpeX, cpeY] = controlPoint(point, a[i - 1], a[i + 1], true);
            return `C ${cpsX},${cpsY} ${cpeX},${cpeY} ${point[0]},${point[1]}`;
        };

        const controlPoint = (current: number[], previous: number[], next: number[], reverse?: boolean) => {
            const p = previous || current;
            const n = next || current;
            const smoothing = 0.15;
            const o = line(p, n);
            const angle = o.angle + (reverse ? Math.PI : 0);
            const length = o.length * smoothing;
            const x = current[0] + Math.cos(angle) * length;
            const y = current[1] + Math.sin(angle) * length;
            return [x, y];
        };

        const line = (pointA: number[], pointB: number[]) => {
            const lengthX = pointB[0] - pointA[0];
            const lengthY = pointB[1] - pointA[1];
            return {
                length: Math.sqrt(Math.pow(lengthX, 2) + Math.pow(lengthY, 2)),
                angle: Math.atan2(lengthY, lengthX)
            };
        };

        return points.reduce((acc, e, i, a) => {
            if (i === 0) return `M ${e[0]},${e[1]}`;
            return `${acc} ${bezierCommand(e, i, a)}`;
        }, "");
    }, [chartData]);

    const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
        if (!chartData || chartData.length === 0) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left - padding;
        const totalWidth = width - padding * 2;
        let index = Math.round((x / totalWidth) * (chartData.length - 1));
        if (index < 0) index = 0;
        if (index >= chartData.length) index = chartData.length - 1;
        setHoveredPoint({ ...chartData[index], index });
    };

    return (
        <div style={{
            background: "rgba(30, 41, 59, 0.4)", // Darker, simpler background
            backdropFilter: "blur(12px)",
            borderRadius: "24px",
            padding: "1.5rem 1.5rem 2.5rem 1.5rem",
            color: "white",
            flex: "1",
            display: "flex", // Keep display flex but remove flex 1 if it's causing issues inside the grid
            flexDirection: "column",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
            minHeight: "350px",
            position: "relative"
        }}>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <div>
                    <h2 style={{ fontSize: "1.25rem", fontWeight: "600", color: "#f3f4f6" }}>Overview</h2>
                    <div style={{ fontSize: "0.8rem", color: "#9ca3af", display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
                        <button onClick={prevMonth} style={{ background: "none", border: "none", color: "#60a5fa", cursor: "pointer", fontSize: "1.2rem", padding: 0 }}>&larr;</button>
                        <span style={{ fontWeight: 500 }}>
                            {chartData.length > 0 ? `${chartData[0].label} - ${chartData[chartData.length - 1].label}` : "Loading..."}
                        </span>
                        <button onClick={nextMonth} style={{ background: "none", border: "none", color: "#60a5fa", cursor: "pointer", fontSize: "1.2rem", padding: 0 }}>&rarr;</button>
                    </div>
                </div>

                {/* Tabs */}
                <div style={{
                    background: "rgba(0,0,0,0.2)",
                    borderRadius: "12px",
                    padding: "4px",
                    display: "flex",
                    gap: "4px"
                }}>
                    {(["Humidity", "Rainfall", "Windspeed"] as Tab[]).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            style={{
                                background: activeTab === tab ? "rgba(255,255,255,0.1)" : "transparent",
                                color: activeTab === tab ? "#ffff" : "#9ca3af",
                                border: "none",
                                borderRadius: "8px",
                                padding: "6px 12px",
                                fontSize: "0.8rem",
                                fontWeight: "500",
                                cursor: "pointer",
                                transition: "all 0.2s"
                            }}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Chart Area */}
            <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "flex-end" }}>
                {loading && (
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15, 23, 42, 0.5)", zIndex: 10, borderRadius: "12px" }}>
                        <span style={{ fontSize: "0.9rem", color: "#9ca3af" }}>Updating Data...</span>
                    </div>
                )}

                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    style={{ width: "100%", height: "100%", overflow: "visible", cursor: "crosshair" }}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={() => setHoveredPoint(null)}
                >
                    {/* Definitions for Gradient */}
                    <defs>
                        <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                        </linearGradient>
                    </defs>

                    {/* Grid Lines */}
                    <line x1={padding} y1={height * 0.25} x2={width - padding} y2={height * 0.25} stroke="rgba(255,255,255,0.05)" strokeDasharray="5,5" />
                    <line x1={padding} y1={height * 0.5} x2={width - padding} y2={height * 0.5} stroke="rgba(255,255,255,0.05)" strokeDasharray="5,5" />
                    <line x1={padding} y1={height * 0.75} x2={width - padding} y2={height * 0.75} stroke="rgba(255,255,255,0.05)" strokeDasharray="5,5" />

                    {/* Gradient Fill */}
                    <path d={`${svgPath} L ${width - padding} ${height - padding} L ${padding} ${height - padding} Z`} fill="url(#chartGradient)" stroke="none" />

                    {/* Main Line */}
                    <path d={svgPath} fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px rgba(56, 189, 248, 0.4))" }} />

                    {/* X-Axis Labels (Inside SVG for perfect alignment) */}
                    {chartData.map((d, i) => {
                        if (i % 5 !== 0) return null;
                        const x = (i / (chartData.length - 1)) * (width - padding * 2) + padding;
                        return (
                            <text
                                key={i}
                                x={x}
                                y={height + 15}
                                textAnchor="middle"
                                fill="#9ca3af"
                                fontSize="10"
                                style={{ fontWeight: 500 }}
                            >
                                {d.label}
                            </text>
                        );
                    })}


                    {/* Hover Effect */}
                    {hoveredPoint && (
                        <>
                            <line
                                x1={(hoveredPoint.index / (chartData.length - 1)) * (width - padding * 2) + padding}
                                y1={height - padding}
                                x2={(hoveredPoint.index / (chartData.length - 1)) * (width - padding * 2) + padding}
                                y2={padding}
                                stroke="rgba(255,255,255,0.1)"
                                strokeDasharray="4,4"
                            />
                            <circle
                                cx={(hoveredPoint.index / (chartData.length - 1)) * (width - padding * 2) + padding}
                                cy={height - padding - ((hoveredPoint.value) / (Math.max(...chartData.map(d => d.value), 10) * 1.2)) * (height - padding * 2)}
                                r="6"
                                fill="#0f172a"
                                stroke="#38bdf8"
                                strokeWidth="2"
                            />
                            <foreignObject
                                x={Math.min(Math.max((hoveredPoint.index / (chartData.length - 1)) * (width - padding * 2) + padding - 60, 0), width - 120)}
                                y={0}
                                width="120"
                                height="60"
                            >
                                <div style={{
                                    background: "rgba(15, 23, 42, 0.9)",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    color: "#f3f4f6",
                                    padding: "8px",
                                    borderRadius: "8px",
                                    textAlign: "center",
                                    fontSize: "0.8rem",
                                    fontWeight: "500",
                                    backdropFilter: "blur(4px)"
                                }}>
                                    <div>{Math.round(hoveredPoint.value * 10) / 10} <span style={{ color: "#9ca3af", fontSize: "0.7rem" }}>{activeTab === "Humidity" ? "%" : (activeTab === "Rainfall" ? "mm" : "km/h")}</span></div>
                                    <div style={{ fontSize: "0.7rem", color: "#9ca3af", marginTop: "2px" }}>{hoveredPoint.label}</div>
                                </div>
                            </foreignObject>
                        </>
                    )}
                </svg>


            </div>
        </div>
    );
}
