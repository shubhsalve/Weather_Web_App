"use client";

import Link from "next/link";
import RainbowLogo from "./RainbowLogo";

import { usePathname } from "next/navigation";

export default function Sidebar() {
    const pathname = usePathname();

    const menuItems = [
        { id: "dashboard", icon: <DashboardIcon />, label: "Dashboard", path: "/" },
        { id: "map", icon: <MapIcon />, label: "Map", path: "/map" },
        { id: "saved", icon: <LocationIcon />, label: "Saved", path: "/saved" },
        { id: "calendar", icon: <CalendarIcon />, label: "Calendar", path: "/calendar" },
    ];

    return (
        <div className="glass" style={{
            width: "90px",
            height: "calc(100vh - 3rem)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "2rem 0",
            position: "fixed",
            left: "1.5rem",
            top: "1.5rem",
            zIndex: 100,
            backgroundColor: "#16161f", // Darker opaque background
            borderRadius: "40px",      // Very rounded pill shape
            border: "none",             // Remove default glass border if too strong
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)"
        }}>
            {/* Logo Section */}
            <div style={{ marginBottom: "3rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
                {/* Logo Icon */}
                <div style={{ marginTop: "0.5rem" }}>
                    <RainbowLogo />
                </div>
                <span style={{ fontSize: "0.8rem", fontWeight: "600", letterSpacing: "0.5px" }}>Weathry</span>
            </div>

            {/* Menu Items */}
            <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem", flex: 1, width: "100%", alignItems: "center" }}>
                {menuItems.map((item, i) => {
                    const isActive = pathname === item.path;
                    return (
                        <Link href={item.path} key={i} style={{
                            cursor: "pointer",
                            position: "relative",
                            width: "100%",
                            display: "flex",
                            justifyContent: "center",
                            opacity: isActive ? 1 : 0.4,
                            color: isActive ? "white" : "#a1a1aa",
                            transition: "all 0.3s ease",
                            textDecoration: "none"
                        }}>
                            {/* Active Indicator Line */}
                            {isActive && (
                                <div style={{
                                    position: "absolute",
                                    left: 0,
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    width: "3px",
                                    height: "20px",
                                    backgroundColor: "white",
                                    borderRadius: "0 4px 4px 0",
                                    boxShadow: "0 0 10px rgba(255,255,255,0.5)"
                                }} />
                            )}

                            {/* Active Glow Background */}
                            {isActive && (
                                <div style={{
                                    position: "absolute",
                                    width: "50px",
                                    height: "50px",
                                    background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)",
                                    borderRadius: "50%",
                                    top: "50%",
                                    left: "50%",
                                    transform: "translate(-50%, -50%)",
                                    pointerEvents: "none"
                                }} />
                            )}

                            <div style={{ transform: isActive ? "scale(1.1)" : "scale(1)" }}>
                                {item.icon}
                            </div>
                        </Link>
                    );
                })}
            </div>


        </div>
    );
}

// Icons (Simple SVG implementations to match style)

function LogoIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        </svg>
    )
}

function DashboardIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="2" />
            <rect x="14" y="3" width="7" height="7" rx="2" />
            <rect x="14" y="14" width="7" height="7" rx="2" />
            <rect x="3" y="14" width="7" height="7" rx="2" />
        </svg>
    );
}

function MapIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 22V2l-6 3v20l6-3zm12-5v-13l-6-3v21l6-5zM9 2l6 3" />
        </svg>
    );
}

function LocationIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
        </svg>
    );
}

function ActivityIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z" />
            <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
            <path d="M12 12h.01" />
        </svg>
    );
}

function CalendarIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
            <path d="M8 14h.01" />
            <path d="M12 14h.01" />
            <path d="M16 14h.01" />
            <path d="M8 18h.01" />
            <path d="M12 18h.01" />
            <path d="M16 18h.01" />
        </svg>
    );
}

function SettingsIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    );
}