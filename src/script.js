// Import API endpoints from config.js
import { API_URLS } from "./config.js";

// Select HTML Elements

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");

const statusMessage = document.getElementById("status-message");
const weatherResult = document.getElementById("weather-result");

//Handle Form Submission

searchForm.addEventListener("submit", async (e) => {
  // Prevent the browser from refreshing the page
  e.preventDefault();

  // Get the city name and remove unnecessary spaces
  const city = cityInput.value.trim();

  // Validate the city input
  if (!city) {
    statusMessage.textContent = "Please enter a city name";
    return;
  }

  try {
    // Clear previous results and status messages
    weatherResult.innerHTML = "";
    statusMessage.innerHTML = "";
    cityInput.value = "";

    // Disable the search button while fetching data
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    // Geocoding API Request

    // Build the URL using the entered city name
    const url = `${API_URLS.GEOCODING}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    // Send request to the Geocoding API
    const response = await fetch(url);

    // Check whether the HTTP request was successful
    if (!response.ok) {
      throw new Error("Unable to fetch city information");
    }

    // Convert the API response into a JavaScript object
    const data = await response.json();

    // Check whether the API returned any matching city
    if (!data.results || data.results.length === 0) {
      throw new Error("City not found! Please try another city");
    }

    // Extract Location Information
    // Get the first matching city from the results
    const location = data.results[0];

    // Extract the required location details
    const { name, longitude, latitude } = location;

    // Weather API Request

    // Build the Weather API URL using city coordinates
    const weatherUrl = `${API_URLS.WEATHER}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`;

    // Send request to the Weather API
    const weatherResponse = await fetch(weatherUrl);

    // Check whether the weather request was successful
    if (!weatherResponse.ok) {
      throw new Error("Unable to fetch weather information");
    }

    // Convert the weather response into a JavaScript object
    const weatherData = await weatherResponse.json();

    // Extract Current Weather Data

    // Extract required weather information using destructuring
    const {
      temperature_2m,
      relative_humidity_2m,
      apparent_temperature,
      weather_code,
      wind_speed_10m,
    } = weatherData.current;

    // Display Weather Information

    // Dynamically display the weather information on the webpage
    weatherResult.innerHTML = `
    <div class="weather-card">

        <div class="weather-header">
            <h2>${name}</h2>
            <p>${getWeatherDescription(weather_code)}</p>
        </div>

        <div class="weather-temperature">
            <h1>${temperature_2m}°C</h1>
            <p>Feels like ${apparent_temperature}°C</p>
        </div>

        <div class="weather-details">

            <div class="weather-item">
                <h3>Humidity</h3>
                <p>${relative_humidity_2m}%</p>
            </div>

            <div class="weather-item">
                <h3>Wind Speed</h3>
                <p>${wind_speed_10m} km/h</p>
            </div>

        </div>

    </div>
`;
  } catch (error) {
    // Display an error message if any operation fails
    statusMessage.textContent = error.message;
  } finally {
    // Re-enable the search button regardless of success or failure
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
});

// Convert Weather Codes
// Convert Open-Meteo weather codes into readable descriptions
const getWeatherDescription = (code) => {
  const weatherConditions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Freezing drizzle",
    57: "Heavy freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };

  return weatherConditions[code] || "Unknown weather";
};
