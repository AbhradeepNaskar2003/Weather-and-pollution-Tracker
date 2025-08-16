const axios = require('axios');
require('dotenv').config();

const getWeatherData = async (city) => {
  try {
    const API_KEY = process.env.WEATHER_API_KEY;
    if (!API_KEY) {
      throw new Error('Weather API key not configured in environment variables');
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
    const response = await axios.get(url, { timeout: 10000 });

    if (response.data.cod && response.data.cod !== 200) {
      throw new Error(response.data.message || `API Error: ${response.data.cod}`);
    }

    if (!response.data.weather || !response.data.main) {
      throw new Error('Incomplete weather data received from API');
    }

    return {
      temperature: response.data.main.temp,
      humidity: response.data.main.humidity,
      windSpeed: response.data.wind.speed,
      conditions: response.data.weather[0].main,
      icon: response.data.weather[0].icon,
      coord: response.data.coord
    };

  } catch (error) {
    let errorMessage = 'Failed to fetch weather data';
    
    if (error.response) {
      // Handle API response errors
      errorMessage = error.response.data?.message || 
                   `API Error: ${error.response.status}`;
    } else if (error.request) {
      // Handle no response errors
      errorMessage = 'No response from weather API server';
    } else {
      // Handle other errors
      errorMessage = error.message || errorMessage;
    }

    console.error('Weather Service Error:', errorMessage);
    throw new Error(errorMessage);
  }
};

module.exports = { getWeatherData };