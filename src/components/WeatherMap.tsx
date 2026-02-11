"use client";

import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { getWeatherData, reverseGeocode, getWeatherCondition } from "../lib/weather";
import { WeatherData, GeocodingResult } from "../lib/types";

// Fix for Leaflet default icon not loading in Next.js
// We'll use a custom icon or ensure the default one loads, 
// for simplicity we'll try to rely on CDN or inline SVG, 
// but patching the prototype is a common fix.
const DefaultIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function LocationMarker() {
    const [position, setPosition] = useState<L.LatLng | null>(null);
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [city, setCity] = useState<GeocodingResult | null>(null);
    const [loading, setLoading] = useState(false);
    const markerRef = useRef<L.Marker>(null);

    const map = useMapEvents({
        click: async (e) => {
            const { lat, lng } = e.latlng;
            setPosition(e.latlng);
            setLoading(true);
            setWeather(null); // Reset while loading
            setCity(null);

            // Fly to location
            map.flyTo(e.latlng, map.getZoom());

            try {
                // Fetch weather first (Priority)
                try {
                    const weatherData = await getWeatherData(lat, lng);
                    setWeather(weatherData);
                } catch (e) {
                    console.error("Weather fetch failed", e);
                }

                // Fetch location second (Non-critical)
                try {
                    const cityData = await reverseGeocode(lat, lng);
                    setCity(cityData || { name: "Unknown Location", latitude: lat, longitude: lng, country: "", id: 0 });
                } catch (e) {
                    console.warn("Geocoding failed", e);
                    setCity({ name: "Location", latitude: lat, longitude: lng, country: "", id: 0 });
                }

            } catch (err) {
                console.error("Unexpected map error", err);
            } finally {
                setLoading(false);
            }
        },
    });

    useEffect(() => {
        if (position && markerRef.current) {
            markerRef.current.openPopup();
        }
    }, [position]);

    useEffect(() => {
        if (weather && markerRef.current) {
            markerRef.current.openPopup();
        }
    }, [weather]);

    return position === null ? null : (
        <Marker position={position} ref={markerRef}>
            <Popup minWidth={220} autoPan={false} className="weather-popup-dark">
                <div style={{ fontFamily: "'Inter', sans-serif" }}>
                    {loading ? (
                        <div style={{ padding: "20px", textAlign: "center", fontSize: "0.9rem", color: "rgba(255,255,255,0.8)" }}>
                            Applying satellite data...
                        </div>
                    ) : (
                        <div style={{ padding: "16px" }}>
                            {/* Header: Location */}
                            {city && (
                                <div style={{ marginBottom: "12px", borderBottom: "1px solid rgba(255,255,255,0.2)", paddingBottom: "8px" }}>
                                    <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: "700" }}>{city.name}</h3>
                                    {city.country && <div style={{ fontSize: "0.8rem", opacity: 0.8 }}>{city.country}</div>}
                                </div>
                            )}

                            {weather && (
                                <div>

                                    {/* Main: Temp & Icon */}
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                                        <div style={{ display: "flex", flexDirection: "column" }}>
                                            <span style={{ fontSize: "2.5rem", fontWeight: "700", lineHeight: "1" }}>
                                                {Math.round(weather.current_weather.temperature)}°
                                            </span>
                                            <span style={{ fontSize: "0.9rem", opacity: 0.9, marginTop: "4px" }}>
                                                {getWeatherCondition(weather.current_weather.weathercode)}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: "3rem" }}>
                                            {(() => {
                                                const c = getWeatherCondition(weather.current_weather.weathercode);
                                                return c.includes("Rain") ? "⛈" : c.includes("Cloud") ? "☁️" : "☀️";
                                            })()}
                                        </div>
                                    </div>

                                    {/* Details Grid */}
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", fontSize: "0.85rem", background: "rgba(255,255,255,0.05)", borderRadius: "8px", padding: "10px" }}>
                                        {/* Wind */}
                                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                            <span>💨</span>
                                            <div>
                                                <div style={{ opacity: 0.7, fontSize: "0.7rem" }}>Wind</div>
                                                <div style={{ fontWeight: "600" }}>{weather.current_weather.windspeed} km/h</div>
                                            </div>
                                        </div>

                                        {/* Humidity - Approx from Hourly */}
                                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                            <span>💧</span>
                                            <div>
                                                <div style={{ opacity: 0.7, fontSize: "0.7rem" }}>Humidity</div>
                                                <div style={{ fontWeight: "600" }}>
                                                    {/* Attempt to match hour or use index 0 roughly */}
                                                    {weather.hourly.relativehumidity_2m[new Date().getHours()] ?? "-"}%
                                                </div>
                                            </div>
                                        </div>

                                        {/* Visibility */}
                                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                            <span>👁️</span>
                                            <div>
                                                <div style={{ opacity: 0.7, fontSize: "0.7rem" }}>Visibility</div>
                                                <div style={{ fontWeight: "600" }}>
                                                    {weather.hourly.visibility ? (weather.hourly.visibility[new Date().getHours()] / 1000).toFixed(1) + " km" : "N/A"}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Coords */}
                                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                            <span>📍</span>
                                            <div>
                                                <div style={{ opacity: 0.7, fontSize: "0.7rem" }}>Coords</div>
                                                <div style={{ fontWeight: "600" }}>
                                                    {weather.latitude.toFixed(1)}, {weather.longitude.toFixed(1)}
                                                </div>
                                            </div>
                                        </div>

                                    </div>

                                </div>
                            )}

                            {!loading && !weather && <div>No weather data available</div>}
                        </div>
                    )}
                </div>
            </Popup>
        </Marker>
    );
}

export default function WeatherMap() {
    // Bounds to constrain the map to one world view
    // Relax latitude to 85 to match Web Mercator limits
    const corner1 = L.latLng(-85, -180);
    const corner2 = L.latLng(85, 180);
    const bounds = L.latLngBounds(corner1, corner2);

    return (
        <MapContainer
            center={[20, 0]}
            zoom={2}
            minZoom={1.5} // Allow zooming out further to avoid "stuck" feeling
            maxBounds={bounds}
            maxBoundsViscosity={0.8} // Smoother bounce back
            scrollWheelZoom={true}
            zoomAnimation={false}
            markerZoomAnimation={false}
            style={{ height: "100%", width: "100%", borderRadius: "inherit", background: "#b8d5e9" }}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                noWrap={true}
                detectRetina={true} // High quality tiles for sharp rendering
            />
            <LocationMarker />
        </MapContainer>
    );
}
