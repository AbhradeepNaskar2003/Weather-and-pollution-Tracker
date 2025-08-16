document.addEventListener('DOMContentLoaded', () => {
  const searchBtn = document.getElementById('searchBtn');
  const cityInput = document.getElementById('cityInput');

  // Event listeners
  searchBtn.addEventListener('click', handleSearch);
  cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
  });

  // Initial load with default city
  fetchWeatherData('London');

  async function handleSearch() {
    const city = cityInput.value.trim();
    if (!city) {
      showError('Please enter a city name', 'weatherData');
      return;
    }
    await fetchWeatherData(city);
  }

  async function fetchWeatherData(city) {
    showLoading('weatherData', 'Fetching weather data...');
    clearData('pollutionData');

    try {
      // Fetch weather data with timeout
      const weatherResponse = await Promise.race([
        fetch(`/api/weather?city=${encodeURIComponent(city)}`),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Request timeout')), 8000)
        )
      ]);

      if (!weatherResponse.ok) {
        const error = await weatherResponse.json().catch(() => ({}));
        throw new Error(error.message || `HTTP Error: ${weatherResponse.status}`);
      }

      const weatherData = await weatherResponse.json();

      if (!weatherData?.temperature) {
        throw new Error('Received incomplete weather data');
      }

      displayWeatherData(weatherData, city);
      await fetchPollutionData(weatherData.coord);

    } catch (error) {
      console.error('Weather Fetch Error:', error);
      showError(
        `Failed to get weather data: ${error.message}`,
        'weatherData'
      );
    }
  }

  async function fetchPollutionData(coords) {
    if (!coords?.lat || !coords?.lon) {
      showError('No coordinates available for pollution data', 'pollutionData');
      return;
    }

    showLoading('pollutionData', 'Fetching pollution data...');

    try {
      const pollutionResponse = await fetch(
        `/api/pollution?lat=${coords.lat}&lon=${coords.lon}`
      );

      if (!pollutionResponse.ok) {
        const error = await pollutionResponse.json().catch(() => ({}));
        throw new Error(error.message || `HTTP Error: ${pollutionResponse.status}`);
      }

      const pollutionData = await pollutionResponse.json();

      if (!pollutionData?.aqi) {
        throw new Error('Received incomplete pollution data');
      }

      displayPollutionData(pollutionData);

    } catch (error) {
      console.error('Pollution Fetch Error:', error);
      showError(
        `Failed to get pollution data: ${error.message}`,
        'pollutionData'
      );
    }
  }

  function displayWeatherData(data, city) {
    const weatherHTML = `
      <div class="data-item">
        <strong>Location:</strong> ${city}
      </div>
      <div class="data-item">
        <strong>Temperature:</strong> ${Math.round(data.temperature)}°C
      </div>
      <div class="data-item">
        <strong>Humidity:</strong> ${data.humidity}%
      </div>
      <div class="data-item">
        <strong>Wind Speed:</strong> ${data.windSpeed} m/s
      </div>
      <div class="data-item">
        <strong>Conditions:</strong> ${data.conditions}
        <img src="https://openweathermap.org/img/wn/${data.icon}@2x.png" 
             alt="${data.conditions}" 
             class="weather-icon">
      </div>
    `;
    document.getElementById('weatherData').innerHTML = weatherHTML;
  }

  function displayPollutionData(data) {
    const aqiLevel = data.level || 'Unknown';
    const aqiClass = `aqi-${aqiLevel.toLowerCase().replace(' ', '-')}`;

    const pollutionHTML = `
      <div class="data-item">
        <strong>Air Quality Index:</strong>
        <span class="aqi-indicator ${aqiClass}">${data.aqi} (${aqiLevel})</span>
      </div>
      <div class="data-item">
        <strong>Pollutants:</strong>
      </div>
      <div class="data-item">
        <strong>CO:</strong> ${data.components.co} μg/m³
      </div>
      <div class="data-item">
        <strong>NO2:</strong> ${data.components.no2} μg/m³
      </div>
      <div class="data-item">
        <strong>O3:</strong> ${data.components.o3} μg/m³
      </div>
      <div class="data-item">
        <strong>PM2.5:</strong> ${data.components.pm2_5} μg/m³
      </div>
      <div class="data-item">
        <strong>PM10:</strong> ${data.components.pm10} μg/m³
      </div>
    `;
    document.getElementById('pollutionData').innerHTML = pollutionHTML;
  }

  function showLoading(elementId, message) {
    document.getElementById(elementId).innerHTML = `
      <p class="loading-message">${message}</p>
    `;
  }

  function showError(message, elementId) {
    document.getElementById(elementId).innerHTML = `
      <p class="error-message">${message}</p>
      <p class="error-help">Please try again or check the console for details</p>
    `;
  }

  function clearData(elementId) {
    document.getElementById(elementId).innerHTML = '';
  }
});
