// Skycast — plain JavaScript weather app
// Live data from Open-Meteo (https://open-meteo.com), no API key needed.

"use strict";

// ---------- Errors ----------

class CityNotFoundError extends Error {
  constructor(city) {
    super(`We couldn't find a place called "${city}". Check the spelling and try again.`);
    this.name = "CityNotFoundError";
  }
}

class WeatherServiceError extends Error {
  constructor() {
    super("The weather service isn't responding right now. Please try again in a moment.");
    this.name = "WeatherServiceError";
  }
}

// ---------- Weather data ----------

/** Turns a WMO weather code into a readable condition and an icon. */
function describeWeatherCode(code, isDay = true) {
  if (code === 0) return { condition: "Clear sky", icon: isDay ? "☀️" : "🌙" };
  if (code === 1) return { condition: "Mostly clear", icon: isDay ? "🌤️" : "☁️" };
  if (code === 2) return { condition: "Partly cloudy", icon: isDay ? "⛅" : "☁️" };
  if (code === 3) return { condition: "Overcast", icon: "☁️" };
  if (code === 45 || code === 48) return { condition: "Fog", icon: "🌫️" };
  if (code >= 51 && code <= 57) return { condition: "Drizzle", icon: "🌦️" };
  if (code >= 61 && code <= 67) return { condition: "Rain", icon: "🌧️" };
  if (code >= 71 && code <= 77) return { condition: "Snow", icon: "🌨️" };
  if (code >= 80 && code <= 82) return { condition: "Rain showers", icon: "🌧️" };
  if (code === 85 || code === 86) return { condition: "Snow showers", icon: "🌨️" };
  if (code >= 95) return { condition: "Thunderstorm", icon: "⛈️" };
  return { condition: "Unknown conditions", icon: "☁️" };
}

async function getJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new WeatherServiceError();
  }
  if (!response.ok) throw new WeatherServiceError();
  try {
    return await response.json();
  } catch {
    throw new WeatherServiceError();
  }
}

const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

/** Looks up a city and returns its current weather and 5-day outlook. */
async function fetchWeather(city) {
  const name = city.trim();
  if (!name) throw new CityNotFoundError(city);

  // 1) City name -> coordinates
  const geo = await getJson(
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(name) +
      "&count=1&language=en&format=json",
  );
  if (!geo || typeof geo !== "object") throw new WeatherServiceError();
  const place = Array.isArray(geo.results) ? geo.results[0] : undefined;
  if (!place) throw new CityNotFoundError(name);
  if (!isNumber(place.latitude) || !isNumber(place.longitude)) throw new WeatherServiceError();

  // 2) Coordinates -> weather
  const forecast = await getJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5",
  );
  const current = forecast && forecast.current;
  const daily = forecast && forecast.daily;
  if (
    !current ||
    !daily ||
    !isNumber(current.temperature_2m) ||
    !isNumber(current.apparent_temperature) ||
    !isNumber(current.relative_humidity_2m) ||
    !isNumber(current.wind_speed_10m) ||
    !isNumber(current.weather_code) ||
    !Array.isArray(daily.time)
  ) {
    throw new WeatherServiceError();
  }

  const days = [];
  daily.time.forEach((date, i) => {
    const code = daily.weather_code?.[i];
    const max = daily.temperature_2m_max?.[i];
    const min = daily.temperature_2m_min?.[i];
    if (!isNumber(code) || !isNumber(max) || !isNumber(min)) return;
    days.push({ date, ...describeWeatherCode(code), max: Math.round(max), min: Math.round(min) });
  });

  return {
    place: String(place.name ?? name),
    region: [place.admin1, place.country].filter((part) => part && part !== place.name).join(", "),
    temperature: Math.round(current.temperature_2m),
    feelsLike: Math.round(current.apparent_temperature),
    humidity: Math.round(current.relative_humidity_2m),
    windSpeed: Math.round(current.wind_speed_10m),
    ...describeWeatherCode(current.weather_code, current.is_day === 1),
    days,
  };
}

// ---------- Page ----------

const $ = (id) => document.getElementById(id);

const form = $("search-form");
const input = $("city");
const inputError = $("input-error");
const views = {
  suggestions: $("suggestions"),
  loading: $("loading"),
  error: $("error"),
  weather: $("weather"),
};

let latestSearch = 0; // ignores answers from older searches

function show(viewName) {
  for (const [name, element] of Object.entries(views)) {
    element.hidden = name !== viewName;
  }
}

function setInputError(visible) {
  inputError.hidden = !visible;
  input.setAttribute("aria-invalid", visible ? "true" : "false");
}

function dayLabel(date, index) {
  if (index === 0) return "Today";
  return new Date(`${date}T12:00:00`).toLocaleDateString("en", { weekday: "short" });
}

function renderWeather(weather) {
  $("place").textContent = weather.place;
  $("region").textContent = weather.region;
  $("region").hidden = !weather.region;
  $("icon").textContent = weather.icon;
  $("temperature").textContent = weather.temperature;
  $("condition").textContent = weather.condition;
  $("humidity").textContent = `${weather.humidity}%`;
  $("wind").textContent = `${weather.windSpeed} km/h`;
  $("feels-like").textContent = `${weather.feelsLike}°C`;

  const list = $("days");
  list.replaceChildren();
  weather.days.forEach((day, i) => {
    const item = document.createElement("li");

    const name = document.createElement("span");
    name.className = "day-name";
    name.textContent = dayLabel(day.date, i);

    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = day.icon;

    const condition = document.createElement("span");
    condition.className = "day-condition";
    condition.textContent = day.condition;

    const temps = document.createElement("span");
    temps.className = "day-temps";
    temps.textContent = `${day.max}° `;
    const min = document.createElement("span");
    min.className = "muted";
    min.textContent = `/ ${day.min}°`;
    temps.append(min);

    item.append(name, icon, condition, temps);
    list.append(item);
  });
  list.parentElement.hidden = weather.days.length === 0;

  show("weather");
}

function renderError(error) {
  const notFound = error instanceof CityNotFoundError;
  $("error-icon").textContent = notFound ? "📍" : "⚠️";
  $("error-title").textContent = notFound ? "City not found" : "Couldn't load the weather";
  $("error-message").textContent =
    error instanceof CityNotFoundError || error instanceof WeatherServiceError
      ? error.message
      : new WeatherServiceError().message;
  $("retry").hidden = notFound;
  show("error");
}

async function search(city) {
  const name = city.trim();
  if (!name) {
    setInputError(true);
    return;
  }
  setInputError(false);
  input.value = name;

  // Keep the city in the address bar so the result can be shared or reloaded.
  const url = new URL(window.location.href);
  url.searchParams.set("city", name);
  history.replaceState(null, "", url);

  const thisSearch = ++latestSearch;
  $("loading-text").textContent = `Looking up ${name}…`;
  show("loading");

  try {
    const weather = await fetchWeather(name);
    if (thisSearch === latestSearch) renderWeather(weather);
  } catch (error) {
    if (thisSearch === latestSearch) renderError(error);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  search(input.value);
});

input.addEventListener("input", () => setInputError(false));

$("retry").addEventListener("click", () => search(input.value));

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => search(chip.dataset.city));
});

// Open straight to a city when the address has ?city=...
const startCity = new URLSearchParams(window.location.search).get("city");
if (startCity && startCity.trim()) search(startCity);
