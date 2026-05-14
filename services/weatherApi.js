// Weather API service using Open-Meteo + Open-Meteo Geocoding
// ✅ 100% FREE — No API key, no sign-up, no limits
// Geocoding: https://geocoding-api.open-meteo.com
// Weather:   https://api.open-meteo.com

import axios from 'axios';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// WMO Weather interpretation codes → description + icon emoji
const WMO_CODES = {
  0:  { description: 'Clear sky',            icon: '☀️',  owIcon: '01d' },
  1:  { description: 'Mainly clear',         icon: '🌤️', owIcon: '02d' },
  2:  { description: 'Partly cloudy',        icon: '⛅',  owIcon: '03d' },
  3:  { description: 'Overcast',             icon: '☁️',  owIcon: '04d' },
  45: { description: 'Fog',                  icon: '🌫️', owIcon: '50d' },
  48: { description: 'Icy fog',              icon: '🌫️', owIcon: '50d' },
  51: { description: 'Light drizzle',        icon: '🌦️', owIcon: '09d' },
  53: { description: 'Drizzle',              icon: '🌦️', owIcon: '09d' },
  55: { description: 'Heavy drizzle',        icon: '🌧️', owIcon: '09d' },
  61: { description: 'Slight rain',          icon: '🌧️', owIcon: '10d' },
  63: { description: 'Moderate rain',        icon: '🌧️', owIcon: '10d' },
  65: { description: 'Heavy rain',           icon: '🌧️', owIcon: '10d' },
  71: { description: 'Slight snow',          icon: '🌨️', owIcon: '13d' },
  73: { description: 'Moderate snow',        icon: '❄️',  owIcon: '13d' },
  75: { description: 'Heavy snow',           icon: '❄️',  owIcon: '13d' },
  77: { description: 'Snow grains',          icon: '🌨️', owIcon: '13d' },
  80: { description: 'Slight showers',       icon: '🌦️', owIcon: '09d' },
  81: { description: 'Moderate showers',     icon: '🌧️', owIcon: '09d' },
  82: { description: 'Violent showers',      icon: '🌧️', owIcon: '09d' },
  85: { description: 'Slight snow showers',  icon: '🌨️', owIcon: '13d' },
  86: { description: 'Heavy snow showers',   icon: '❄️',  owIcon: '13d' },
  95: { description: 'Thunderstorm',         icon: '⛈️',  owIcon: '11d' },
  96: { description: 'Thunderstorm w/ hail', icon: '⛈️',  owIcon: '11d' },
  99: { description: 'Thunderstorm w/ hail', icon: '⛈️',  owIcon: '11d' },
};

const getWmo = (code) =>
  WMO_CODES[code] || { description: 'Unknown', icon: '🌡️', owIcon: '01d' };

/**
 * Geocode a city name → { lat, lon, name, country, timezone }
 */
const geocodeCity = async (city) => {
  const res = await axios.get(GEO_URL, {
    params: { name: city, count: 1, language: 'en', format: 'json' },
  });
  if (!res.data.results?.length) {
    throw new Error('City not found. Please check the spelling and try again.');
  }
  const r = res.data.results[0];
  return {
    lat: r.latitude,
    lon: r.longitude,
    name: r.name,
    country: r.country_code?.toUpperCase() || '',
    timezone: r.timezone || 'auto',
  };
};

/**
 * Fetch raw weather data from Open-Meteo for given coords
 */
const fetchRawWeather = async (lat, lon, timezone = 'auto', units = 'metric') => {
  const tempUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';
  const windUnit = units === 'imperial' ? 'mph' : 'ms';

  const res = await axios.get(WEATHER_URL, {
    params: {
      latitude: lat,
      longitude: lon,
      timezone,
      temperature_unit: tempUnit,
      wind_speed_unit: windUnit,
      current: [
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'weather_code',
        'wind_speed_10m',
        'surface_pressure',
        'visibility',
        'is_day',
      ].join(','),
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'sunrise',
        'sunset',
      ].join(','),
      forecast_days: 5,
    },
  });
  return res.data;
};

/**
 * Main: fetch current weather by city name
 */
export const fetchCurrentWeather = async (city, units = 'metric') => {
  const geo = await geocodeCity(city);
  const raw = await fetchRawWeather(geo.lat, geo.lon, geo.timezone, units);
  return buildWeatherObject(raw, geo, units);
};

/**
 * Fetch 5-day forecast by city name
 */
export const fetchForecast = async (city, units = 'metric') => {
  const geo = await geocodeCity(city);
  const raw = await fetchRawWeather(geo.lat, geo.lon, geo.timezone, units);
  return { list: buildForecastList(raw), geo };
};

/**
 * Fetch weather + forecast by coordinates (geolocation)
 */
export const fetchWeatherByCoords = async (lat, lon, units = 'metric') => {
  let geo = { lat, lon, name: 'Your Location', country: '', timezone: 'auto' };
  try {
    const res = await axios.get('https://nominatim.openstreetmap.org/reverse', {
      params: { lat, lon, format: 'json' },
      headers: { 'Accept-Language': 'en' },
    });
    const addr = res.data.address;
    geo.name = addr.city || addr.town || addr.village || addr.county || 'Your Location';
    geo.country = addr.country_code?.toUpperCase() || '';
  } catch (_) { /* use default name */ }

  const raw = await fetchRawWeather(lat, lon, 'auto', units);
  return {
    weather: buildWeatherObject(raw, geo, units),
    forecast: { list: buildForecastList(raw), geo },
  };
};

/* ──────────────────────────────────────── */
/*  Internal builders                       */
/* ──────────────────────────────────────── */

const buildWeatherObject = (raw, geo, units) => {
  const c = raw.current;
  const daily = raw.daily;
  const wmo = getWmo(c.weather_code);
  const isDay = c.is_day === 1;

  const sunriseStr = daily?.sunrise?.[0] || '';
  const sunsetStr  = daily?.sunset?.[0]  || '';

  return {
    name: geo.name,
    sys: {
      country: geo.country,
      sunrise: sunriseStr ? new Date(sunriseStr).getTime() / 1000 : 0,
      sunset:  sunsetStr  ? new Date(sunsetStr).getTime()  / 1000 : 0,
    },
    main: {
      temp:       Math.round(c.temperature_2m),
      feels_like: Math.round(c.apparent_temperature),
      humidity:   c.relative_humidity_2m,
      pressure:   Math.round(c.surface_pressure),
      temp_max:   Math.round(daily?.temperature_2m_max?.[0] ?? c.temperature_2m),
      temp_min:   Math.round(daily?.temperature_2m_min?.[0] ?? c.temperature_2m),
    },
    weather: [{
      id:          c.weather_code,
      description: wmo.description,
      icon:        isDay ? wmo.owIcon : wmo.owIcon.replace('d', 'n'),
      emoji:       wmo.icon,
    }],
    wind:       { speed: c.wind_speed_10m },
    visibility: c.visibility ?? 10000,
    timezone:   0,
    _sunriseStr: sunriseStr,
    _sunsetStr:  sunsetStr,
    _isDay: isDay,
  };
};

const buildForecastList = (raw) => {
  const daily = raw.daily;
  if (!daily?.time) return [];
  return daily.time.map((date, i) => ({
    dt_txt: `${date} 12:00:00`,
    main: {
      temp:     daily.temperature_2m_max[i],
      temp_min: daily.temperature_2m_min[i],
      temp_max: daily.temperature_2m_max[i],
    },
    weather: [{
      description: getWmo(daily.weather_code[i]).description,
      icon:        getWmo(daily.weather_code[i]).owIcon,
    }],
  }));
};

/* ──────────────────────────────────────── */
/*  Helpers used by components              */
/* ──────────────────────────────────────── */

export const processDailyForecast = (forecastList) =>
  forecastList.map((item) => ({
    date:        item.dt_txt.split(' ')[0],
    minTemp:     Math.round(item.main.temp_min),
    maxTemp:     Math.round(item.main.temp_max),
    icon:        item.weather[0].icon,
    description: item.weather[0].description,
  }));

export const formatTime = (unix) => {
  if (!unix) return '--:--';
  return new Date(unix * 1000).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', hour12: false,
  });
};

export const getIconUrl = (icon, size = '2x') =>
  `https://openweathermap.org/img/wn/${icon}@${size}.png`;
