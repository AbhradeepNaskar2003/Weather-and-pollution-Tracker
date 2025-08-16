const express = require('express');
const router = express.Router();
const axios = require('axios');
const weatherService = require('./services/weatherService');
const pollutionService = require('./services/pollutionService');

// API connectivity test endpoint
router.get('/test-api', async (req, res) => {
  try {
    if (!process.env.WEATHER_API_KEY) {
      return res.status(500).json({
        status: 'API Key Missing',
        error: 'WEATHER_API_KEY not configured in .env'
      });
    }

    const testUrl = `https://api.openweathermap.org/data/2.5/weather?q=London&appid=${process.env.WEATHER_API_KEY}`;
    const response = await axios.get(testUrl, { timeout: 5000 });

    res.json({
      status: 'API Connected Successfully',
      apiStatus: response.data
    });
  } catch (error) {
    console.error('API Test Error:', error.message);
    res.status(500).json({
      status: 'API Connection Failed',
      error: error.message,
      details: error.response?.data || 'No response from API'
    });
  }
});

// Weather data endpoint
router.get('/weather', async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) {
      return res.status(400).json({ 
        error: 'Bad Request',
        message: 'City parameter is required' 
      });
    }

    const weatherData = await weatherService.getWeatherData(city);
    res.json(weatherData);
  } catch (error) {
    console.error('Weather Route Error:', error.message);
    res.status(500).json({ 
      error: 'Weather Data Error',
      message: error.message 
    });
  }
});

// Pollution data endpoint
router.get('/pollution', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ 
        error: 'Bad Request',
        message: 'Latitude and longitude parameters are required' 
      });
    }

    const pollutionData = await pollutionService.getPollutionData(lat, lon);
    res.json(pollutionData);
  } catch (error) {
    console.error('Pollution Route Error:', error.message);
    res.status(500).json({ 
      error: 'Pollution Data Error',
      message: error.message 
    });
  }
});

module.exports = router;