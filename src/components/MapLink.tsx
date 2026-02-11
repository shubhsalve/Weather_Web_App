
export default function MapLink() {
    return (
        <div className="glass" style={{
            padding: "1.5rem",
            height: "100%",
            position: "relative",
            overflow: "hidden",
            backgroundImage: "url('https://maps.googleapis.com/maps/api/staticmap?center=40.714728,-73.998672&zoom=12&size=600x300&maptype=roadmap&key=YOUR_API_KEY&style=feature:all|element:all|saturation:-100|lightness:-60|gamma:0.5')",
            // Since we don't have a key, we'll use a CSS gradient/placeholder that looks like a dark map
            background: "radial-gradient(circle at 60% 40%, rgba(50,50,50,1) 0%, rgba(20,20,30,1) 100%)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between"
        }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3>Weather condition map</h3>
                {/* Placeholder dropdown */}
                <span style={{ fontSize: "0.9rem", opacity: 0.7 }}>24 hr ▼</span>
            </div>

            {/* Shapes simulating a map interface */}
            <div style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                textAlign: "center"
            }}>
                <span style={{ fontSize: "2rem" }}>🗺️</span>
                <p style={{ marginTop: "0.5rem", opacity: 0.7 }}>Interactive Map Placeholder</p>
            </div>

            {/* Floating location markers simulated */}
            <div style={{ position: "absolute", top: "40%", left: "30%", background: "rgba(0,0,0,0.6)", padding: "0.5rem", borderRadius: "8px", backdropFilter: "blur(4px)" }}>
                🌦 21°
            </div>
            <div style={{ position: "absolute", bottom: "30%", right: "20%", background: "rgba(0,0,0,0.6)", padding: "0.5rem", borderRadius: "8px", backdropFilter: "blur(4px)" }}>
                ☀️ 24°
            </div>

            <div style={{ display: "flex", gap: "1rem", marginTop: "auto" }}>
                {/* Map Controls */}
                <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center" }}>+</div>
                <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center" }}>-</div>
            </div>
        </div>
    );
}
