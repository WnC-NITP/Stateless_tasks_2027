
const search_form = document.getElementById("search-form");

search_form.addEventListener("submit",async (e)=>{
    const container = document.getElementById("weather-results");
    try{
        e.preventDefault();
        container.replaceChildren();
        let location = document.getElementById("location-input").value;
        if (!location) {
            container.innerHTML = `<p>Please enter a location.</p>`;
            return;
        }
        
        // locations is array having geographical data of all locations having same name as 
        // submitted by user
        const locations = await geo_info(location);
        // invalid location
        if (locations.length === 0){
            container.innerHTML=`<p>Invalid location.</p>`;
            return;
        }
    
        // iterate over all the matching locations
        for (const place of locations){
            // result is array JSON of weather data variables
            const result = await weather_data(place.latitude, place.longitude);

            // display the result in appropriate format in the same page by DOM manipulation and 
            // adding HTML elements in the div
            display(result, place);
        }
    } catch (error) {
        container.innerHTML=`<p>Something went wrong. Please check your internet connection and try again.</p>`
        console.error("Error:", error);
    }
})

// returns the weather data as JSON by processing a weather api
async function weather_data(latitude, longitude){

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error("API request failed");
    }
    const data = await response.json();
    return data;
}

// returns the geographical info of the location as an array using an api
async function geo_info(location){
    // get the latitude and longitude of the location given using a separate api
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=10&language=en&format=json`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error("API request failed");
    }
    const data = await response.json();

    const results = data.results || [];
    const exactMatch = results.filter(place=>
        place.name.toLowerCase() == location.trim().toLowerCase()
    );
    return exactMatch;

}

function display(result, place){
    const container = document.getElementById("weather-results");

    const location = document.createElement("h2")
    location.textContent = place.name;
    container.appendChild(location);

    const stateCountry = document.createElement("h3");
    const admin = place.admin1;
    if (admin!=undefined){
        stateCountry.textContent = `${place.admin1}, ${place.country}`;
    }else{
        stateCountry.textContent = `${place.country}`;
    }
    container.appendChild(stateCountry);

    const weather = document.createElement("h4");
    weather.textContent = weatherCode(`${result.current.weather_code}`);
    container.appendChild(weather);

    const temperature = document.createElement("h1");
    temperature.textContent =`${result.current.temperature_2m} ${result.current_units.temperature_2m}`;
    container.appendChild(temperature);

    const humidity = document.createElement("p");
    humidity.textContent = `Humidity: ${result.current.relative_humidity_2m}${result.current_units.relative_humidity_2m}`;
    container.appendChild(humidity);

    const windspeed = document.createElement("p");
    windspeed.textContent = `Wind Speed: ${result.current.wind_speed_10m}${result.current_units.wind_speed_10m}`;
    container.appendChild(windspeed);

    const hr = document.createElement("hr");
    container.appendChild(hr);
}

// convert the weather code into the corresponding weather condition
function weatherCode(code) {
    switch (Number(code)) {
        case 0:
            return "Clear sky";

        case 1:
            return "Mainly clear";
        case 2:
            return "Partly cloudy";
        case 3:
            return "Overcast";

        case 45:
            return "Fog";
        case 48:
            return "Depositing rime fog";

        case 51:
            return "Light drizzle";
        case 53:
            return "Moderate drizzle";
        case 55:
            return "Dense drizzle";

        case 56:
            return "Light freezing drizzle";
        case 57:
            return "Dense freezing drizzle";

        case 61:
            return "Slight rain";
        case 63:
            return "Moderate rain";
        case 65:
            return "Heavy rain";

        case 66:
            return "Light freezing rain";
        case 67:
            return "Heavy freezing rain";

        case 71:
            return "Slight snowfall";
        case 73:
            return "Moderate snowfall";
        case 75:
            return "Heavy snowfall";
        case 77:
            return "Snow grains";

        case 80:
            return "Slight rain showers";
        case 81:
            return "Moderate rain showers";
        case 82:
            return "Violent rain showers";

        case 85:
            return "Slight snow showers";
        case 86:
            return "Heavy snow showers";

        case 95:
            return "Thunderstorm";
        case 96:
            return "Thunderstorm with slight hail";
        case 99:
            return "Thunderstorm with heavy hail";

        default:
            return "Unknown weather condition";
    }
}