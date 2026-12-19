const searchBox = document.querySelector(".search-box")
const searchBtn = document.querySelector(".search-btn")
const temperature = document.querySelector(".temperature")
const weather = document.querySelector(".weather")
const city = document.querySelector(".city")
const humidity = document.querySelector(".humidity")
const windSpeed = document.querySelector(".wind-speed")
const pressure = document.querySelector(".pressure")
const celsiusBtn = document.querySelector(".celsius-btn")
const fahrenheitBtn = document.querySelector(".fahrenheit-btn")
const key = "54c13bab020b80d98efe1ecae08bb44e" // don't know how to hide this for now :(, but will try to figure out later. Please don't use this key for your own project, get your own key from openweathermap.org

async function checkWeather(cityName = "Patna") {
    let url = `https://api.openweathermap.org/data/2.5/weather?units=metric&q=${cityName}&appid=${key}`
    const response = await fetch(url)
    let data = await response.json()
    console.log(data)
    temperature.innerHTML = Math.round(data.main.temp) + "°C"
    city.innerHTML = data.name
    weather.innerHTML = `${data.weather[0].main} ${Math.round(data.main.temp_min) - 1}° / ${Math.round(data.main.temp_max) + 1}°`
    humidity.innerHTML = data.main.humidity + "%"
    windSpeed.innerHTML = data.wind.speed + " km/h"
    pressure.innerHTML = data.main.pressure + " mb"
}

checkWeather()

fahrenheitBtn.addEventListener("click", () => {
    let tempText = temperature.innerHTML
    let currTemp = parseInt(tempText.slice(0, -2))
    const digPattern = /[-]?\d{1,}/g
    let minTemp = parseInt(weather.innerHTML.match(digPattern)[0])
    let maxTemp = parseInt(weather.innerHTML.match(digPattern)[1])
    const weatherPattern = /[A-Za-z\s]+/
    let weatherCondition = weather.innerHTML.match(weatherPattern)[0]
    if (tempText.includes("°C")) {
        const fahrenheit = t => Math.round((t * 9 / 5) + 32)
        temperature.innerHTML = fahrenheit(currTemp) + "°F"
        weather.innerHTML = `${weatherCondition} ${fahrenheit(minTemp)}° / ${fahrenheit(maxTemp)}°` 
    }
})

celsiusBtn.addEventListener("click", () => {
    let tempText = temperature.innerHTML
    let currTemp = parseInt(tempText.slice(0, -2))
    const digPattern = /[-]?\d{1,}/g
    let minTemp = parseInt(weather.innerHTML.match(digPattern)[0])
    let maxTemp = parseInt(weather.innerHTML.match(digPattern)[1])
    const weatherPattern = /[A-Za-z\s]+/
    let weatherCondition = weather.innerHTML.match(weatherPattern)[0]
    if (tempText.includes("°F")) {
        const celsius = t => Math.round((t - 32) * 5 / 9)
        temperature.innerHTML = celsius(currTemp) + "°C"
         weather.innerHTML = `${weatherCondition} ${celsius(minTemp)}° / ${celsius(maxTemp)}°` 
    }
})

searchBox.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        checkWeather(searchBox.value)
    }
})

searchBtn.addEventListener("click", () => {
    checkWeather(searchBox.value)
})




