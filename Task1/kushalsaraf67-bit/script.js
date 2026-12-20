const userLocation = document.getElementById("userlocation");
const convertor = document.getElementById("convertor");
const weatherIcon = document.querySelector(".weathericon");
const temperature = document.querySelector(".temperature");
const feelsLike = document.querySelector(".feelsLike");
const description = document.querySelector(".description");
const date = document.querySelector(".date");
const city = document.querySelector(".city");

const HValue = document.getElementById("HValue");
const WValue = document.getElementById("WValue");
const SRValue = document.getElementById("SRValue");
const SSValue = document.getElementById("SSValue");
const CValue = document.getElementById("CValue");
const UVValue = document.getElementById("UVValue");
const PValue = document.getElementById("PValue");
const forecast = document.querySelector(".forecast");
const searchIcon = document.querySelector(".fa-search");

let currentWeather = null;
let forecastData = null;

function formatTemperature(value) {
    const rounded = Math.round(value);
    return convertor.value === "°F"
        ? `${Math.round(value * 9 / 5 + 32)}°F`
        : `${rounded}°C`;
}

function formatTime(timestamp, timezoneOffset) {
    const time = new Date((timestamp + timezoneOffset) * 1000);
    return time.toLocaleTimeString("en-US", {
        timeZone: "UTC",
        hour: "numeric",
        minute: "2-digit"
    });
}

function formatDate(timestamp, timezoneOffset) {
    const localDate = new Date((timestamp + timezoneOffset) * 1000);
    return localDate.toLocaleDateString("en-US", {
        timeZone: "UTC",
        weekday: "long",
        month: "short",
        day: "numeric"
    });
}

function updateTemperatureDisplays() {
    if (!currentWeather) return;

    temperature.textContent = formatTemperature(currentWeather.main.temp);
    feelsLike.textContent = `Feels like ${formatTemperature(currentWeather.main.feels_like)}`;

    forecast.innerHTML = "";
    if (!forecastData) return;

    const dailyForecasts = forecastData.list.filter(item =>
        item.dt_txt.includes("12:00:00")
    ).slice(0, 5);

    if (!dailyForecasts.length) {
        forecast.textContent = "Forecast unavailable";
        return;
    }

    dailyForecasts.forEach(item => {
        const card = document.createElement("div");
        card.className = "forecast-card";

        const day = new Date(item.dt * 1000).toLocaleDateString("en-US", {
            weekday: "short"
        });
        const iconUrl = `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`;

        card.innerHTML = `
            <strong>${day}</strong>
            <img src="${iconUrl}" alt="${item.weather[0].description}">
            <span>${formatTemperature(item.main.temp)}</span>
        `;
        forecast.appendChild(card);
    });
}

async function fetchWeather(location) {
    const query = location.trim();
    if (!query) {
        description.textContent = "Enter a city name";
        return;
    }

    description.textContent = "Loading...";
    weatherIcon.innerHTML = "";

    try {
        const encodedLocation = encodeURIComponent(query);
        const [weatherResponse, forecastResponse] = await Promise.all([
            fetch(`/api/weather?q=${encodedLocation}&units=metric`),
            fetch(`/api/forecast?q=${encodedLocation}&units=metric`)
        ]);

        if (!weatherResponse.ok) {
            const error = await weatherResponse.json();
            throw new Error(error.message || "Weather data unavailable");
        }

        currentWeather = await weatherResponse.json();
        forecastData = forecastResponse.ok ? await forecastResponse.json() : null;

        const weather = currentWeather.weather[0];
        weatherIcon.innerHTML =
            `<img src="https://openweathermap.org/img/wn/${weather.icon}@4x.png" alt="${weather.description}">`;
        description.textContent = weather.description;
        date.textContent = formatDate(currentWeather.dt, currentWeather.timezone);
        city.textContent = `${currentWeather.name}, ${currentWeather.sys.country}`;

        HValue.textContent = `${currentWeather.main.humidity}%`;
        WValue.textContent = `${Math.round(currentWeather.wind.speed * 3.6)} km/h`;
        SRValue.textContent = formatTime(currentWeather.sys.sunrise, currentWeather.timezone);
        SSValue.textContent = formatTime(currentWeather.sys.sunset, currentWeather.timezone);
        CValue.textContent = `${currentWeather.clouds.all}%`;
        UVValue.textContent = "N/A";
        PValue.textContent = `${currentWeather.main.pressure} hPa`;

        updateTemperatureDisplays();
    } catch (error) {
        currentWeather = null;
        forecastData = null;
        temperature.textContent = "";
        description.textContent = error.message;
        forecast.innerHTML = "";
        console.error("Weather API error:", error);
    }
}

function findUserLocation() {
    fetchWeather(userLocation.value || "London");
}

searchIcon.addEventListener("click", findUserLocation);
userLocation.addEventListener("keydown", event => {
    if (event.key === "Enter") findUserLocation();
});
convertor.addEventListener("change", updateTemperatureDisplays);

findUserLocation();
