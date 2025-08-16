const axios = require('axios');
require('dotenv').config();

const getPollutionData = async (lat, lon) => {
  const API_KEY = process.env.POLLUTION_API_KEY;
  const url = `http://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
  
  const response = await axios.get(url);
  const aqi = response.data.list[0].main.aqi;
  
  // Convert AQI to readable format
  const aqiLevels = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
  return {
    aqi: aqi,
    level: aqiLevels[aqi - 1],
    components: response.data.list[0].components
  };
};

module.exports = { getPollutionData };