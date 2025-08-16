const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public")); // serve your frontend (index.html, script.js, etc.)

const PORT = process.env.PORT || 3000;

// Weather route
app.get("/api/weather", async (req, res) => {
  const city = req.query.city;
  if (!city) {
    return res.status(400).json({ message: "City is required" });
  }

  try {
    const apiKey = process.env.WEATHER_API_KEY;
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

    const response = await axios.get(url);
    const data = response.data;

    // reshape data for frontend
    res.json({
      temperature: data.main.temp,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      conditions: data.weather[0].main,
      icon: data.weather[0].icon,
      coord: data.coord,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Failed to fetch weather data" });
  }
});

// Pollution route
app.get("/api/pollution", async (req, res) => {
  const { lat, lon } = req.query;
  if (!lat || !lon) {
    return res.status(400).json({ message: "Latitude and longitude are required" });
  }

  try {
    const apiKey = process.env.POLLUTION_API_KEY || process.env.WEATHER_API_KEY;
    const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

    const response = await axios.get(url);
    const data = response.data.list[0];

    const aqiMap = {
      1: "Good",
      2: "Fair",
      3: "Moderate",
      4: "Poor",
      5: "Very Poor",
    };

    res.json({
      aqi: data.main.aqi,
      level: aqiMap[data.main.aqi],
      components: data.components,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Failed to fetch pollution data" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
