// Home page — orchestrates search, weather display, and forecast
import React, { useState, useCallback } from 'react';
import SearchBar from '../components/SearchBar';
import WeatherCard from '../components/WeatherCard';
import ForecastCard from '../components/ForecastCard';
import {
  fetchCurrentWeather,
  fetchForecast,
  fetchWeatherByCoords,
  processDailyForecast,
} from '../services/weatherApi';

const Home = () => {
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [units, setUnits] = useState('metric');
  const [lastCity, setLastCity] = useState('');

  const handleSearch = useCallback(async (city) => {
    setLoading(true);
    setError('');
    setLastCity(city);
    try {
      const [weatherData, forecastData] = await Promise.all([
        fetchCurrentWeather(city, units),
        fetchForecast(city, units),
      ]);
      setCurrentWeather(weatherData);
      setForecast(processDailyForecast(forecastData.list));
    } catch (err) {
      setError(err.message);
      setCurrentWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  }, [units]);

  const handleGeolocate = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { weather, forecast: forecastData } = await fetchWeatherByCoords(
            coords.latitude, coords.longitude, units
          );
          setCurrentWeather(weather);
          setForecast(processDailyForecast(forecastData.list));
          setLastCity(weather.name);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError('Unable to retrieve your location. Please allow location access.');
        setLoading(false);
      }
    );
  }, [units]);

  const toggleUnits = async () => {
    const newUnits = units === 'metric' ? 'imperial' : 'metric';
    setUnits(newUnits);
    if (lastCity) {
      setLoading(true);
      setError('');
      try {
        const [weatherData, forecastData] = await Promise.all([
          fetchCurrentWeather(lastCity, newUnits),
          fetchForecast(lastCity, newUnits),
        ]);
        setCurrentWeather(weatherData);
        setForecast(processDailyForecast(forecastData.list));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <main className="home">
      {/* Hero search section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Know Your <em>Weather.</em>
          </h1>
          <p className="hero-subtitle">
            Real-time forecasts for any city in the world — no sign-up needed.
          </p>
          <SearchBar
            onSearch={handleSearch}
            onGeolocate={handleGeolocate}
            loading={loading}
          />
        </div>
      </section>

      {/* Unit toggle */}
      {currentWeather && (
        <div className="unit-toggle-wrapper">
          <button
            className={`unit-btn ${units === 'metric' ? 'unit-btn--active' : ''}`}
            onClick={() => units !== 'metric' && toggleUnits()}
          >
            °C / m/s
          </button>
          <button
            className={`unit-btn ${units === 'imperial' ? 'unit-btn--active' : ''}`}
            onClick={() => units !== 'imperial' && toggleUnits()}
          >
            °F / mph
          </button>
        </div>
      )}

      {/* Loading spinner */}
      {loading && (
        <div className="loading-wrapper">
          <div className="spinner"></div>
          <p className="loading-text">Fetching weather data…</p>
        </div>
      )}

      {/* Error message */}
      {error && !loading && (
        <div className="error-card">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {/* Weather display */}
      {!loading && currentWeather && (
        <section className="results-section">
          <WeatherCard data={currentWeather} units={units} />

          {forecast.length > 0 && (
            <div className="forecast-section">
              <h2 className="forecast-title">5-Day Forecast</h2>
              <div className="forecast-grid">
                {forecast.map((day) => (
                  <ForecastCard key={day.date} day={day} units={units} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Empty state */}
      {!loading && !currentWeather && !error && (
        <div className="empty-state">
          <div className="empty-illustration">🌤️</div>
          <h3>Search for a city to get started</h3>
          <p>Try "Mumbai", "London", or "New York"</p>
          <div className="quick-searches">
            {['Mumbai', 'London', 'Tokyo', 'New York', 'Paris'].map((city) => (
              <button
                key={city}
                className="quick-city-btn"
                onClick={() => handleSearch(city)}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
};

export default Home;
