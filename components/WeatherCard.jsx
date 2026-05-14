// WeatherCard — displays current weather conditions
import React from 'react';
import { getIconUrl, formatTime } from '../services/weatherApi';

const WeatherCard = ({ data, units }) => {
  if (!data) return null;

  const tempUnit = units === 'metric' ? '°C' : '°F';
  const speedUnit = units === 'metric' ? 'm/s' : 'mph';

  const { name, sys, main, weather, wind, visibility, _sunriseStr, _sunsetStr } = data;
  const condition = weather[0];

  // Format sunrise/sunset from ISO strings (Open-Meteo gives "2024-01-15T06:32")
  const fmtTime = (isoStr) => {
    if (!isoStr) return '--:--';
    const d = new Date(isoStr);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const sunrise = _sunriseStr ? fmtTime(_sunriseStr) : formatTime(sys.sunrise);
  const sunset  = _sunsetStr  ? fmtTime(_sunsetStr)  : formatTime(sys.sunset);

  // Weather-condition-based gradient
  const getGradient = (id) => {
    if ([95, 96, 99].includes(id)) return 'gradient-storm';
    if ([51,53,55,61,63,65,80,81,82].includes(id)) return 'gradient-rain';
    if ([71,73,75,77,85,86].includes(id)) return 'gradient-snow';
    if ([45, 48].includes(id)) return 'gradient-fog';
    if (id === 0) return 'gradient-clear';
    return 'gradient-cloudy';
  };

  return (
    <div className={`weather-card ${getGradient(condition.id)}`}>
      {/* Location & Date */}
      <div className="weather-card-top">
        <div className="weather-location">
          <h2 className="weather-city">
            {name}
            {sys.country && <span className="weather-country">, {sys.country}</span>}
          </h2>
          <p className="weather-date">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            })}
          </p>
        </div>

        {/* Main temp + icon */}
        <div className="weather-main">
          {/* Try OWM icon first, fall back to emoji */}
          {condition.icon ? (
            <img
              src={getIconUrl(condition.icon, '4x')}
              alt={condition.description}
              className="weather-icon-large"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'block';
              }}
            />
          ) : null}
          <span
            className="weather-emoji-icon"
            style={{ display: condition.icon ? 'none' : 'block' }}
          >
            {condition.emoji || '🌡️'}
          </span>

          <div className="weather-temp-block">
            <span className="weather-temp">
              {Math.round(main.temp)}<sup>{tempUnit}</sup>
            </span>
            <span className="weather-condition">
              {condition.description}
            </span>
            <span className="weather-feels">
              Feels like {Math.round(main.feels_like)}{tempUnit}
            </span>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="weather-stats">
        <div className="stat-item">
          <span className="stat-icon">💧</span>
          <span className="stat-label">Humidity</span>
          <span className="stat-value">{main.humidity}%</span>
        </div>
        <div className="stat-item">
          <span className="stat-icon">💨</span>
          <span className="stat-label">Wind</span>
          <span className="stat-value">{wind.speed} {speedUnit}</span>
        </div>
        <div className="stat-item">
          <span className="stat-icon">🌡️</span>
          <span className="stat-label">Pressure</span>
          <span className="stat-value">{main.pressure} hPa</span>
        </div>
        <div className="stat-item">
          <span className="stat-icon">👁️</span>
          <span className="stat-label">Visibility</span>
          <span className="stat-value">{((visibility ?? 10000) / 1000).toFixed(1)} km</span>
        </div>
        <div className="stat-item">
          <span className="stat-icon">🌅</span>
          <span className="stat-label">Sunrise</span>
          <span className="stat-value">{sunrise}</span>
        </div>
        <div className="stat-item">
          <span className="stat-icon">🌇</span>
          <span className="stat-label">Sunset</span>
          <span className="stat-value">{sunset}</span>
        </div>
      </div>

      {/* High / Low */}
      <div className="weather-range">
        <span>⬆️ {Math.round(main.temp_max)}{tempUnit}</span>
        <div className="range-divider"></div>
        <span>⬇️ {Math.round(main.temp_min)}{tempUnit}</span>
      </div>
    </div>
  );
};

export default WeatherCard;
