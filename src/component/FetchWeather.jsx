import { useEffect, useState } from "react";
import "./FetchWeather.css";

const API_KEY = "023bd9c799bacb1752a394d693a7f79a";

const FetchWeather = () => {
  const [city, setCity] = useState("");
  const [cities, setCities] = useState(
    JSON.parse(localStorage.getItem("cities")) || []
  );
  const [favorites, setFavorites] = useState(
    JSON.parse(localStorage.getItem("favorites")) || []
  );
  const [unit, setUnit] = useState("C");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* ---------------- FETCH WEATHER ---------------- */
  const fetchCityWeather = async (cityNameOrUrl) => {
    try {
      setLoading(true);
      setError("");

      let url = cityNameOrUrl;
      if (!cityNameOrUrl.startsWith("http")) {
        const trimmedCity = cityNameOrUrl.trim();
        if (!trimmedCity) return;
        url = `https://api.openweathermap.org/data/2.5/weather?q=${trimmedCity}&appid=${API_KEY}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (res.status !== 200 || (data.cod && data.cod !== 200)) {
        throw new Error(data.message || "City not found");
      }

      if (!cities.some((c) => c.id === data.id)) {
        setCities((prev) => [...prev, data]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- SEARCH CITY ---------------- */
  const searchCity = () => {
    fetchCityWeather(city);
    setCity("");
  };

  /* ---------------- AUTO LOCATION ---------------- */
  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      fetchCityWeather(
        `https://api.openweathermap.org/data/2.5/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&appid=${API_KEY}`
      );
    });
  }, []);

  /* ---------------- LOCAL STORAGE ---------------- */
  useEffect(() => {
    localStorage.setItem("cities", JSON.stringify(cities));
  }, [cities]);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  /* ---------------- FAVORITES ---------------- */
  const toggleFavorite = (name) => {
    favorites.includes(name)
      ? setFavorites(favorites.filter((f) => f !== name))
      : setFavorites([...favorites, name]);
  };

  /* ---------------- TEMP CONVERSION ---------------- */
  const formatTemp = (k) =>
    unit === "C"
      ? `${(k - 273.15).toFixed(1)}°C`
      : `${(((k - 273.15) * 9) / 5 + 32).toFixed(1)}°F`;

  /* ---------------- ICON ---------------- */
  const icon = (type) =>
    ({
      Clear: "☀️",
      Clouds: "☁️",
      Rain: "🌧️",
      Snow: "❄️",
      Haze: "🌫️",
    }[type] || "🌤️");

  /* ---------------- CLEAR DASHBOARD ---------------- */
  const clearDashboard = () => {
    setCities([]);
    localStorage.removeItem("cities");
  };

  return (
    <div className="app">
      {/* NAVBAR */}
      <header className="navbar">
        <h2>WeatherNow</h2>

        <input
          placeholder="Search city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && searchCity()}
        />

        <div className="unit">
          <span
            className={unit === "C" ? "active" : ""}
            onClick={() => setUnit("C")}
          >
            °C
          </span>
          <span
            className={unit === "F" ? "active" : ""}
            onClick={() => setUnit("F")}
          >
            °F
          </span>
        </div>

        <button className="clear-btn" onClick={clearDashboard}>
          Clear Dashboard
        </button>
      </header>

      {loading && <p className="status">Loading...</p>}
      {error && <p className="error">{error}</p>}

      {/* DASHBOARD */}
      <main className="dashboard">
        {cities.map((c) => (
          <div className="city-card" key={c.id}>
            {/* Favorite button */}
            <button className="fav" onClick={() => toggleFavorite(c.name)}>
              {favorites.includes(c.name) ? "★" : "☆"}
            </button>

            <h2>{c.name}</h2>
            <div className="icon">{icon(c.weather[0].main)}</div>

            <h3>{formatTemp(c.main.temp)}</h3>
            <p className="desc">{c.weather[0].description}</p>

            <div className="stats">
              <span>💧 {c.main.humidity}%</span>
              <span>Wind {c.wind.speed} m/s</span>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
};

export default FetchWeather;
