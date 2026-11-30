import React, { useState } from "react";
import axios from "axios";
import "./Weather.css";

const API_KEY = "fde802360659b863b41cad1e120d23e8";
const QUICK_CITIES = ["Pondicherry", "Chennai", "Bengaluru", "Mumbai"];

const formatTime = (unixSeconds, timezoneOffsetSeconds) => {
  if (!unixSeconds && unixSeconds !== 0) return "--";
  const localDate = new Date((unixSeconds + timezoneOffsetSeconds) * 1000);
  return localDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
};

function Weather() {
  const [city, setCity] = useState("");
  const [unit, setUnit] = useState("metric");
  const [weatherData, setWeatherData] = useState(null);
  const [recentCities, setRecentCities] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const runWeatherQuery = async (targetCity, targetUnit = unit) => {
    const cleanedCity = targetCity.trim();

    if (!cleanedCity) {
      setError("Please enter a city name.");
      setWeatherData(null);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        cleanedCity
      )}&appid=${API_KEY}&units=${targetUnit}`;

      const response = await axios.get(url);
      setWeatherData(response.data);

      setRecentCities((prev) => {
        const filtered = prev.filter(
          (item) => item.toLowerCase() !== response.data.name.toLowerCase()
        );
        return [response.data.name, ...filtered].slice(0, 5);
      });
    } catch (err) {
      setWeatherData(null);
      if (err.response?.status === 404) {
        setError(`No weather data found for "${cleanedCity}". Check the spelling and try again.`);
      } else if (err.response?.status === 401) {
        setError(
          "Invalid API key. Newly created OpenWeatherMap keys can take up to a couple of hours to activate."
        );
      } else {
        setError("Network or server error while fetching weather data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runWeatherQuery(city, unit);
  };

  const handleUnitToggle = (nextUnit) => {
    setUnit(nextUnit);
    if (weatherData?.name) {
      runWeatherQuery(weatherData.name, nextUnit);
    }
  };

  const conditionMain = weatherData?.weather?.[0]?.main?.toLowerCase() || "default";
  const tempSymbol = unit === "metric" ? "°C" : "°F";
  const windSymbol = unit === "metric" ? "m/s" : "mph";

  return (
    <main className={`skycast-shell theme-${conditionMain}`}>
      <section className="skycast-card">
        <header className="skycast-top">
          <div>
            <h1>SkyCast Live</h1>
            <p>Real-time atmospheric telemetry by city</p>
          </div>

          <div className="unit-switch" role="group" aria-label="Temperature unit">
            <button
              type="button"
              className={unit === "metric" ? "active" : ""}
              onClick={() => handleUnitToggle("metric")}
            >
              °C
            </button>
            <button
              type="button"
              className={unit === "imperial" ? "active" : ""}
              onClick={() => handleUnitToggle("imperial")}
            >
              °F
            </button>
          </div>
        </header>

        <form className="search-row" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Search any city (e.g., Pondicherry)..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="City name"
          />
          <button type="submit" disabled={loading}>
            {loading ? "Fetching..." : "Search"}
          </button>
        </form>

        <div className="quick-chips" aria-label="Quick city shortcuts">
          {QUICK_CITIES.map((presetCity) => (
            <button
              key={presetCity}
              type="button"
              className="chip-btn"
              onClick={() => {
                setCity(presetCity);
                runWeatherQuery(presetCity, unit);
              }}
            >
              {presetCity}
            </button>
          ))}
        </div>

        {recentCities.length > 0 && (
          <div className="recent-strip">
            <span>Recent:</span>
            {recentCities.map((item) => (
              <button
                key={item}
                type="button"
                className="recent-pill"
                onClick={() => {
                  setCity(item);
                  runWeatherQuery(item, unit);
                }}
              >
                {item}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="alert-banner" role="alert">
            {error}
          </div>
        )}

        {weatherData && (
          <article className="forecast-view">
            <div className="place-header">
              <h2>
                {weatherData.name}, {weatherData.sys.country}
              </h2>
              <span className="badge">{weatherData.weather[0].main}</span>
            </div>
            <p className="condition-text">{weatherData.weather[0].description}</p>

            <div className="hero-temp">
              <img
                src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`}
                alt={weatherData.weather[0].description}
              />
              <span className="hero-temp-value">
                {Math.round(weatherData.main.temp)}
                {tempSymbol}
              </span>
            </div>

            <div className="telemetry-grid">
              <div className="tile">
                <span>Feels Like</span>
                <strong>
                  {Math.round(weatherData.main.feels_like)}
                  {tempSymbol}
                </strong>
              </div>
              <div className="tile">
                <span>Humidity</span>
                <strong>{weatherData.main.humidity}%</strong>
              </div>
              <div className="tile">
                <span>Wind Speed</span>
                <strong>
                  {weatherData.wind.speed} {windSymbol}
                </strong>
              </div>
              <div className="tile">
                <span>Pressure</span>
                <strong>{weatherData.main.pressure} hPa</strong>
              </div>
              <div className="tile">
                <span>Sunrise</span>
                <strong>{formatTime(weatherData.sys.sunrise, weatherData.timezone)}</strong>
              </div>
              <div className="tile">
                <span>Sunset</span>
                <strong>{formatTime(weatherData.sys.sunset, weatherData.timezone)}</strong>
              </div>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}

export default Weather;