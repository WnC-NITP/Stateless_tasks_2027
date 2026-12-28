
const cityInput = document.getElementById("cityInput");

const searchBtn = document.getElementById("searchBtn");

const weatherData = document.getElementById("weatherData");


// Function to search weather

async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        weatherData.innerText = "Please enter a city name!";
        return;
    }

    weatherData.innerText = "Searching for weather...";

    try {

        // STEP 1: Find city coordinates

        const geoURL =
        "https://geocoding-api.open-meteo.com/v1/search?name="
        + encodeURIComponent(city)
        + "&count=1&language=en&format=json";

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // STEP 2: Get weather information

        const weatherURL =
        "https://api.open-meteo.com/v1/forecast?latitude="
        + latitude
        + "&longitude="
        + longitude
        + "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto";

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather service is unavailable.");
        }

        const weather = await weatherResponse.json();

        const current = weather.current;

        // STEP 3: Display weather

        weatherData.innerHTML = `
            <h2>${location.name}, ${location.country}</h2>

            <h1>${current.temperature_2m} °C</h1>

            <p>Humidity: ${current.relative_humidity_2m}%</p>

            <p>Wind Speed: ${current.wind_speed_10m} km/h</p>

            <p>Weather Code: ${current.weather_code}</p>
        `;

    }

    catch (error) {

        weatherData.innerText = error.message;

    }

}


// STEP 4: Connect button to function

searchBtn.addEventListener("click", getWeather);

