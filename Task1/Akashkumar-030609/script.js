
// =================================
// 1. Getting HTML elements
// =================================

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");

const errorMessage = document.getElementById("error-message");
const loadingMessage = document.getElementById("loading-message");

const welcomeSection = document.getElementById("welcome-section");
const weatherSection = document.getElementById("weather-section");


// =================================
// 2. Variables
// =================================

let weatherData = null;

let isFahrenheit = false;
let isMph = false;


// =================================
// 3. Search button
// =================================

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        showError("Please enter a city name.");
        return;
    }

    searchCity(city);

});


// =================================
// 4. Search for city
// =================================

async function searchCity(city) {

    showLoading("Searching for city...");
    clearError();

    try {

        const url =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to search for city.");
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            throw new Error("City not found. Please try again.");
        }

        const location = data.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        const cityName = location.name;
        const country = location.country || "";

        await getWeather(latitude, longitude, cityName, country);

    }

    catch (error) {

        showError(error.message);
        hideLoading();

    }

}


// =================================
// 5. Get weather information
// =================================

async function getWeather(latitude, longitude, city, country) {

    showLoading("Loading weather information...");

    try {

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=5`;

        const aqiURL =
            `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi&timezone=auto`;

        // Fetch weather and AQI together

        const responses = await Promise.allSettled([
            fetch(weatherURL),
            fetch(aqiURL)
        ]);

        if (responses[0].status !== "fulfilled") {
            throw new Error("Weather service is unavailable.");
        }

        const weatherResponse = responses[0].value;

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather information.");
        }

        const data = await weatherResponse.json();

        if (!data.current || !data.daily || !data.hourly) {
            throw new Error("Weather information is unavailable.");
        }

        // AQI is optional

        let aqi = null;

        if (responses[1].status === "fulfilled") {

            const aqiResponse = responses[1].value;

            if (aqiResponse.ok) {

                const aqiResult = await aqiResponse.json();

                if (aqiResult.current) {
                    aqi = aqiResult.current.us_aqi;
                }

            }

        }

        weatherData = {
            city: city,
            country: country,
            data: data,
            aqi: aqi
        };

        displayWeather();

        hideLoading();
        clearError();

    }

    catch (error) {

        showError(
            "Unable to fetch weather. Please check your internet connection."
        );

        hideLoading();

    }

}


// =================================
// 6. Weather condition and icons
// =================================

function getWeatherInfo(code) {

    if (code === 0) {
        return ["Clear Sky", "☀️"];
    }

    if (code === 1 || code === 2) {
        return ["Partly Cloudy", "🌤️"];
    }

    if (code === 3) {
        return ["Cloudy", "☁️"];
    }

    if (code >= 45 && code <= 48) {
        return ["Foggy", "🌫️"];
    }

    if (code >= 51 && code <= 67) {
        return ["Rainy", "🌧️"];
    }

    if (code >= 71 && code <= 77) {
        return ["Snowy", "❄️"];
    }

    if (code >= 80 && code <= 82) {
        return ["Rain Showers", "🌦️"];
    }

    if (code >= 85 && code <= 86) {
        return ["Snow Showers", "🌨️"];
    }

    if (code >= 95) {
        return ["Thunderstorm", "⛈️"];
    }

    return ["Unknown", "🌤️"];

}


// =================================
// 7. Display weather information
// =================================

function displayWeather() {

    const data = weatherData.data;

    const current = data.current;
    const daily = data.daily;

    const info = getWeatherInfo(current.weather_code);

    welcomeSection.classList.add("hidden");

    weatherSection.classList.remove("hidden");

    document.getElementById("location").textContent =
        weatherData.city + ", " + weatherData.country;

    document.getElementById("weather-icon").textContent = info[1];

    document.getElementById("temperature").textContent =
        convertTemperature(current.temperature_2m);

    document.getElementById("condition").textContent = info[0];

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("wind-speed").textContent =
        convertWind(current.wind_speed_10m);

    document.getElementById("feels-like").textContent =
        convertTemperature(current.apparent_temperature);

    document.getElementById("min-temp").textContent =
        convertTemperature(daily.temperature_2m_min[0]);

    document.getElementById("max-temp").textContent =
        convertTemperature(daily.temperature_2m_max[0]);

    document.getElementById("sunrise").textContent =
        formatTime(daily.sunrise[0]);

    document.getElementById("sunset").textContent =
        formatTime(daily.sunset[0]);

    if (weatherData.aqi !== null) {

        document.getElementById("aqi").textContent =
            weatherData.aqi + " (" +
            getAQICondition(weatherData.aqi) + ")";

    } else {

        document.getElementById("aqi").textContent = "Unavailable";

    }

    document.getElementById("weather-time").textContent =
        "Updated: " + formatTime(current.time);

    displayDailyForecast();
    displayHourlyForecast();

}


// =================================
// 8. Temperature conversion
// =================================

function convertTemperature(celsius) {

    if (isFahrenheit) {

        const fahrenheit = (celsius * 9 / 5) + 32;

        return fahrenheit.toFixed(1) + "°F";

    }

    return celsius.toFixed(1) + "°C";

}


// Temperature button

document.getElementById("temp-unit-btn")
.addEventListener("click", function() {

    isFahrenheit = !isFahrenheit;

    this.textContent = isFahrenheit
        ? "Switch to °C"
        : "Switch to °F";

    if (weatherData) {
        displayWeather();
    }

});


// =================================
// 9. Wind speed conversion
// =================================

function convertWind(speed) {

    if (isMph) {

        return (speed * 0.621371).toFixed(1) + " mph";

    }

    return speed.toFixed(1) + " km/h";

}


// Wind button

document.getElementById("wind-unit-btn")
.addEventListener("click", function() {

    isMph = !isMph;

    this.textContent = isMph
        ? "Switch to km/h"
        : "Switch to mph";

    if (weatherData) {
        displayWeather();
    }

});


// =================================
// 10. Five-day forecast
// =================================

function displayDailyForecast() {

    const daily = weatherData.data.daily;

    const container =
        document.getElementById("daily-forecast");

    container.innerHTML = "";

    for (let i = 0; i < 5; i++) {

        const info = getWeatherInfo(daily.weather_code[i]);

        const day = new Date(daily.time[i] + "T12:00:00")
            .toLocaleDateString("en-US", {
                weekday: "short"
            });

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${day}</h3>

            <div class="forecast-icon">${info[1]}</div>

            <p>${info[0]}</p>

            <p>Max: ${convertTemperature(daily.temperature_2m_max[i])}</p>

            <p>Min: ${convertTemperature(daily.temperature_2m_min[i])}</p>
        `;

        container.appendChild(card);

    }

}


// =================================
// 11. Hourly forecast
// =================================

function displayHourlyForecast() {

    const hourly = weatherData.data.hourly;

    const container =
        document.getElementById("hourly-forecast");

    container.innerHTML = "";

    const currentHour =
        weatherData.data.current.time.slice(0, 13);

    let startIndex = hourly.time.findIndex(function(time) {

        return time.startsWith(currentHour);

    });

    if (startIndex === -1) {
        startIndex = 0;
    }

    for (let i = startIndex; i < startIndex + 8; i++) {

        if (i >= hourly.time.length) {
            break;
        }

        const info = getWeatherInfo(hourly.weather_code[i]);

        const time = hourly.time[i].slice(11, 16);

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${time}</h3>

            <div class="forecast-icon">${info[1]}</div>

            <p>${convertTemperature(hourly.temperature_2m[i])}</p>

            <p>Rain: ${hourly.precipitation_probability[i]}%</p>
        `;

        container.appendChild(card);

    }

}


// =================================
// 12. AQI condition
// =================================

function getAQICondition(aqi) {

    if (aqi <= 50) return "Good";

    if (aqi <= 100) return "Moderate";

    if (aqi <= 150) return "Unhealthy for Sensitive Groups";

    if (aqi <= 200) return "Unhealthy";

    if (aqi <= 300) return "Very Unhealthy";

    return "Hazardous";

}


// =================================
// 13. Format date and time
// =================================

function formatTime(time) {

    return new Date(time).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });

}


// =================================
// 14. Current location
// =================================

document.getElementById("location-btn")
.addEventListener("click", function() {

    if (!navigator.geolocation) {

        showError("Your browser does not support location.");

        return;

    }

    showLoading("Finding your location...");
    clearError();

    navigator.geolocation.getCurrentPosition(

        // Runs when the user allows location
        async function(position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            // Default values, used if the name lookup fails
            let city = "Your Location";
            let country = "";

            try {

                // Turn coordinates into a city and country name
                const response = await fetch(
                    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
                );

                if (response.ok) {

                    const place = await response.json();

                    city = place.city || place.locality || city;
                    country = place.countryName || "";

                }

            }

            catch (error) {

                console.log("Could not find the city name.");

            }

            getWeather(latitude, longitude, city, country);

        },

        // Runs when the location cannot be read
        function() {

            hideLoading();

            showError("Please allow location permission.");

        }

    );

});

// =================================
// 15. Dark mode
// =================================

document.getElementById("dark-mode-btn")
.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {

        this.textContent = "Light Mode";

    } else {

        this.textContent = "Dark Mode";

    }

});


// =================================
// 16. Error messages
// =================================

function showError(message) {

    errorMessage.textContent = message;

}

function clearError() {

    errorMessage.textContent = "";

}

function showLoading(message) {

    loadingMessage.textContent = message;

}

function hideLoading() {

    loadingMessage.textContent = "";

}
