# ⛅ Weather Forecast App

A premium, production-ready React weather application powered by **Open-Meteo** — completely free, no API key, no sign-up required.

## ✨ Features

- 🔍 Search weather by city name (worldwide)
- 📍 Detect current location automatically
- 🌤️ Current weather: temperature, feels like, humidity, wind, pressure, visibility, sunrise/sunset
- 📅 5-day forecast with min/max temps
- 🌙 Dark / Light mode (persisted in localStorage)
- 🕐 Recent search history dropdown
- 🌡️ Toggle between °C / m/s and °F / mph
- 📱 Fully responsive — mobile, tablet, desktop
- ⚡ Glassmorphism UI with weather-based gradient cards

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

**That's it — no API key needed!**

## 🌐 APIs Used (all free, no key)

| API | Purpose |
|-----|---------|
| [Open-Meteo](https://open-meteo.com) | Weather & forecast data |
| [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | City name → coordinates |
| [Nominatim (OpenStreetMap)](https://nominatim.org) | Reverse geocoding (coords → city name) |

## 📁 Project Structure

```
weather-app/
├── src/
│   ├── components/
│   │   ├── Header.jsx        # Navigation + dark mode toggle
│   │   ├── Footer.jsx        # Links + social icons
│   │   ├── SearchBar.jsx     # City search + history + geolocation
│   │   ├── WeatherCard.jsx   # Current weather display
│   │   └── ForecastCard.jsx  # Single day forecast card
│   ├── pages/
│   │   └── Home.jsx          # Main page orchestration
│   ├── services/
│   │   └── weatherApi.js     # API calls + data processing
│   ├── App.jsx               # Root + theme management
│   ├── App.css               # Full premium stylesheet
│   └── main.jsx              # React entry point
├── index.html
├── vite.config.js
└── package.json
```

## 🛠️ Tech Stack

- **React 18** with hooks
- **Vite** for fast dev/build
- **Axios** for HTTP requests
- **Open-Meteo API** (free, no key)
- **CSS Custom Properties** for theming
- **localStorage** for persistence

## 🎨 Design Highlights

- Glassmorphism cards with backdrop blur
- Dynamic gradient backgrounds based on weather (sunny, rainy, stormy, snow, fog)
- Syne + DM Sans font pairing
- Smooth CSS animations and hover transitions
- Animated floating icon on empty state
- Fully responsive grid layout
