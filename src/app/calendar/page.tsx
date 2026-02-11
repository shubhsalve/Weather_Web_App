"use client";

import CalendarWidget from "../../components/CalendarWidget";

export default function CalendarPage() {
    return (
        <div style={{
            height: "100vh",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem"
        }}>
            <CalendarWidget />
        </div>
    );
}
