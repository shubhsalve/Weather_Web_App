"use client";

import { useState, useEffect } from "react";
import CurrentWeather from "../components/CurrentWeather";
import HighlightGrid from "../components/HighlightGrid";
import ForecastList from "../components/ForecastList";
import OverviewChart from "../components/OverviewChart";

import { getWeatherData } from "../lib/weather";
import { WeatherData, GeocodingResult } from "../lib/types";

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [city, setCity] = useState<GeocodingResult | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWeather = async (lat: number, lon: number) => {
    setLoading(true);
    try {
      setLoading(true);
      const data = await getWeatherData(lat, lon);
      setWeather(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadDefaultCity = () => {
    const defaultCity = {
      id: 4155751,
      name: "Florida",
      latitude: 27.6648,
      longitude: -81.5158,
      country: "United States",
      admin1: "Florida"
    };
    setCity(defaultCity);
    fetchWeather(defaultCity.latitude, defaultCity.longitude);
  };

  useEffect(() => {
    // 1. Try Browser Geolocation
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const { reverseGeocode } = await import("../lib/weather");
            const cityData = await reverseGeocode(latitude, longitude);

            if (cityData) {
              setCity(cityData);
              fetchWeather(cityData.latitude, cityData.longitude);
            } else {
              // Fallback: Use coords with generic name
              setCity({ id: 0, name: "Current Location", latitude, longitude, country: "" });
              fetchWeather(latitude, longitude);
            }
          } catch (error) {
            console.error(error);
            tryIpLocation();
          }
        },
        (error) => {
          console.warn("Geolocation denied/failed, trying IP location...", error);
          tryIpLocation();
        }
      );
    } else {
      tryIpLocation();
    }
  }, []);

  const tryIpLocation = async () => {
    try {
      const { getIpLocation } = await import("../lib/weather");
      const cityData = await getIpLocation();
      if (cityData) {
        setCity(cityData);
        fetchWeather(cityData.latitude, cityData.longitude);
      } else {
        loadDefaultCity();
      }
    } catch (e) {
      console.error(e);
      loadDefaultCity();
    }
  };

  if (loading || !weather || !city) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>

      <main style={{
        flex: 1,
        padding: "1.5rem",
        height: "100vh",
        overflowY: "auto", // Allow scrolling
        overflowX: "hidden",
        display: "flex",
        gap: "1.5rem",
        maxWidth: "1800px",
        margin: "0 auto",
        alignItems: "flex-start" // Alignment change
      }}>

        {/* Left Column */}
        <div style={{ flex: "1", display: "flex", flexDirection: "column", gap: "1.5rem", minWidth: "0" }}>

          {/* Current Weather */}
          <div style={{ flex: "0 0 auto" }}>
            <CurrentWeather
              data={weather}
              city={city}
              onLocationSelect={(newCity) => {
                setCity(newCity);
                fetchWeather(newCity.latitude, newCity.longitude);
              }}
            />
          </div>

          {/* Forecast List - Fills remaining space */}
          <div style={{ flex: "1", minHeight: "0", overflow: "hidden" }}>
            <ForecastList data={weather} />
          </div>

        </div>

        {/* Right Column */}
        <div style={{ flex: "2.5", display: "flex", flexDirection: "column", gap: "1.5rem", minWidth: "0" }}>

          {/* Overview Chart */}
          <div style={{ flex: "0 0 auto" }}>
            <OverviewChart lat={city.latitude} lon={city.longitude} />
          </div>

          {/* Highlights */}
          <div style={{ flex: "1", minHeight: "0", display: "flex", flexDirection: "column" }}>
            <HighlightGrid data={weather} />
          </div>

        </div>

      </main>
    </div>
  );
}
