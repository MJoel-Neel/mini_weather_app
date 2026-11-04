# 🌤️ MINI WEATHER

A full-stack, highly detailed weather dashboard. Built with a modern React (TypeScript) frontend and a Node.js backend, it provides real-time atmospheric conditions, hourly forecasts, and a clean, responsive dark-mode interface.

![MINI WEATHER Screenshot](YOUR_IMAGE_LINK_HERE)

## ✨ Features

- **Comprehensive Current Conditions:** Get a quick summary of the current temperature, location, and weather description.
- **Detailed Metrics Grid:** In-depth data including:
  - Relative Humidity & Apparent Temperature
  - Precipitation, Rain, Showers, and Snowfall
  - Pressure (MSL & Surface) & Cloud Cover
  - Wind Speed, Direction, and Gusts
  - UV Index, Visibility, and Dew Point
- **Hourly Forecast:** Scrollable timeline showing weather conditions for the next 24 hours.
- **Modern UI/UX:** Clean dark mode design, smooth transitions, and a search bar with keyboard shortcut support (`⌘/Ctrl + K`).
- **Monorepo Architecture:** Clean separation of concerns with dedicated frontend and backend directories.

## 🛠️ Tech Stack

**Frontend:**
- [React](https://reactjs.org/) (Vite)
- [TypeScript](https://www.typescriptlang.org/)
- Tailwind CSS *(assumed based on UI)*
- React Router *(for navigation like `/weather/today`)*

**Backend:**
- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/) *(typical for this setup)*
- TypeScript

**Data Source:**
- *[OpenWeatherMap]* for accurate meteorological data.

## 📁 Project Structure

This project is organized as a monorepo:

```text
mini-weather/
├── mini-weather-back/      # Node.js/Express backend API
│   ├── src/
│   ├── .env                # Backend environment variables
│   └── package.json
│
├── mini-weather-front/     # React/Vite frontend
│   ├── src/
│   │   ├── api/            # API fetching logic
│   │   ├── components/     # Reusable UI components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Route pages (Home, Today, etc.)
│   │   ├── store/          # State management
│   │   └── types/          # TypeScript interfaces
│   ├── .env                # Frontend environment variables
│   └── vite.config.ts
└── README.md
```

## 🚀 Getting Started

Follow these steps to run the project locally. You will need to run both the backend and frontend servers.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Setup the Backend

```bash
cd mini-weather-back
npm install
```

Create a `.env` file in the `mini-weather-back` directory and add your API keys (if required by your weather provider):
```env
PORT=5000
WEATHER_API_KEY=your_api_key_here
```

Start the backend server:
```bash
npm run dev
```

### 2. Setup the Frontend

Open a new terminal window:

```bash
cd mini-weather-front
npm install
```

Create a `.env` file in the `mini-weather-front` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:
```bash
npm run dev
```

3. Open your browser and visit `http://localhost:5173`

## 📄 License

This project is licensed under the MIT License.

## 👤 Author

**Your Name**
- GitHub: [@MJoel-Neel](https://github.com/MJoel-Neel)
- LinkedIn: [Marie-joel Allohan](https://linkedin.com/in/joel-allohan)
```