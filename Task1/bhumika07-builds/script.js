const API_KEY = "48aaa74822f40ca60d446d197b3936bf";

const searchBtn = document.getElementById("searchBtn");

searchBtn.addEventListener("click", getWeather);

async function getWeather() {

    const city = document.getElementById("cityInput").value.trim();

    const message = document.getElementById("message");

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    message.textContent = "Loading weather...";

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

    try {

       const response = await fetch(url);

const data = await response.json();

if (!response.ok) {
    throw new Error(data.message || "Something went wrong!");
}
        document.getElementById("cityName").textContent =
            data.name;

        document.getElementById("temperature").textContent =
            data.main.temp + "°C";

        document.getElementById("condition").textContent =
            data.weather[0].description;

        document.getElementById("humidity").textContent =
            data.main.humidity;

        document.getElementById("wind").textContent =
            data.wind.speed;

        message.textContent = "";

    }

    catch (error) {

        message.textContent = error.message;

    }
}