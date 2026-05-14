// ForecastCard — single day in 5-day forecast
import React from 'react';
import { getIconUrl } from '../services/weatherApi';

const ForecastCard = ({ day, units }) => {
  const tempUnit = units === 'metric' ? '°C' : '°F';

  const dateObj = new Date(day.date + 'T12:00:00');
  const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
  const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const isToday = day.date === new Date().toISOString().split('T')[0];

  return (
    <div className={`forecast-card ${isToday ? 'forecast-card--today' : ''}`}>
      <div className="forecast-day">
        <strong>{isToday ? 'Today' : dayName}</strong>
        <span className="forecast-date">{dateStr}</span>
      </div>

      <img
        src={getIconUrl(day.icon, '2x')}
        alt={day.description}
        className="forecast-icon"
      />

      <p className="forecast-condition">
        {day.description.charAt(0).toUpperCase() + day.description.slice(1)}
      </p>

      <div className="forecast-temps">
        <span className="temp-max">{day.maxTemp}{tempUnit}</span>
        <span className="temp-separator">/</span>
        <span className="temp-min">{day.minTemp}{tempUnit}</span>
      </div>
    </div>
  );
};

export default ForecastCard;
