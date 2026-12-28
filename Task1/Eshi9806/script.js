const cityInput=document.getElementById("city-input");
const weatherForm=document.getElementById("weather-form");
const errorMessage=document.getElementById("error-message");
const weatherInfo=document.getElementById("weather-info");
const cityName=document.getElementById("city-name");
const country=document.getElementById("country");
const temperature=document.getElementById("temperature");
const description=document.getElementById("description");
const humidity=document.getElementById("humidity");
const windSpeed=document.getElementById("wind-speed");

weatherForm.addEventListener("submit", function (event) {
    // 1. Stop the browser from reloading the page
    event.preventDefault();

    // 2. Read what the user typed (and remove extra spaces)
    const city = cityInput.value.trim();

    // 3. Check if it's empty
    if (city === "") {
        errorMessage.textContent = "Please enter a city name.";
        errorMessage.classList.remove("hidden");
        weatherInfo.classList.add("hidden");
        return;
    }

    getWeather(city);
});

async function getWeather(city) {
    try {
        // Step 1: Turn city name into coordinates
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Could not connect to geocoding service.");
        }

        const geoData = await geoResponse.json();

        // Handle invalid city names
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please check the spelling.");
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // Step 2: Fetch the weather using latitude & longitude
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`;
        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Could not fetch weather data.");
        }

        const weatherData = await weatherResponse.json();
        displayWeather(name, country, weatherData.current);

    } catch (error) {
        errorMessage.textContent = error.message;
        errorMessage.classList.remove("hidden");
        weatherInfo.classList.add("hidden");
    }
}

function getWeatherDescription(code) {
    if (code === 0) return "Clear sky";
    if (code >= 1 && code <= 3) return "Partly cloudy";
    if (code === 45 || code === 48) return "Foggy";
    if (code >= 51 && code <= 67) return "Rain / Drizzle";
    if (code >= 71 && code <= 77) return "Snow";
    if (code >= 80 && code <= 82) return "Rain showers";
    if (code >= 95) return "Thunderstorm";
    return "Unknown";
}

function displayWeather(name, countryText, current) {
    cityName.textContent = name;
    country.textContent = countryText ? `Country: ${countryText}` : "Country: Unknown";
    temperature.textContent = `Temperature: ${current.temperature_2m} °C`;
    description.textContent = `Condition: ${getWeatherDescription(current.weather_code)}`;
    humidity.textContent = `Humidity: ${current.relative_humidity_2m}%`;
    windSpeed.textContent = `Wind Speed: ${current.wind_speed_10m} km/h`;

    errorMessage.classList.add("hidden");
    weatherInfo.classList.remove("hidden");

    cityInput.blur();
}


