
let search = document.querySelector("#search");
let city = document.querySelector("#city");
let form = document.querySelector("#form");
let cname = document.querySelector("#cname");
let t = document.querySelector("#temp");
let wcode = document.querySelector("#type");
let humidity = document.querySelector("#h4val");
let wind = document.querySelector("#w4val");
let forecast = document.querySelector("#forecast"); // NEW

form.addEventListener("submit", (event) => {
    event.preventDefault();
    getWeather();
});
city.value = "Patna";
getWeather();

function getWeatherInfo(code) {
    if (code === 0) return { icon: "fa-sun", text: "Clear" };
    else if (code === 1) return { icon: "fa-sun", text: "Mainly Clear" };
    else if (code === 2) return { icon: "fa-cloud-sun", text: "Partly Cloudy" };
    else if (code === 3) return { icon: "fa-cloud", text: "Overcast" };
    else if (code < 50) return { icon: "fa-smog", text: "Fog" };
    else if (code < 70) return { icon: "fa-cloud-rain", text: "Rain" };
    else if (code < 80) return { icon: "fa-snowflake", text: "Snow" };
    else if (code <= 82) return { icon: "fa-cloud-showers-heavy", text: "Rain Shower" };
    else if (code < 90) return { icon: "fa-snowflake", text: "Snow Shower" };
    return { icon: "fa-cloud-bolt", text: "Thunderstorm" };
}

function showForecast(daily) {
    forecast.innerHTML = "";

    for (let i = 0; i < 7; i++) {
        let info = getWeatherInfo(daily.weather_code[i]);
        let day;
        if(i==0){
            day="Monday";
        }
        else if(i==1){
            day="Tuesday";
        }
        else if(i==2){
            day="Wednesday";
        }
        else if(i==3){
            day="Thursday";
        }
        else if(i==4){
            day=="Friday";
        }
        else if(i==5){
            day="Saturday"
        }
        else if(i==6)[
            day="Sunday"
        ]
        forecast.innerHTML += `
            <div class="day">
                <p>${day}</p>
                <i class="fa-solid ${info.icon}"></i>
                <p>${info.text}</p>
                <p>${daily.temperature_2m_max[i]}° / ${daily.temperature_2m_min[i]}°</p>
            </div>`;
    }
}

async function getWeather() {
    try {
        let URL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.value)}&count=10&language=en&format=json`;
        let response = await fetch(URL);

        if (!response.ok) {
            throw new Error("Geocoding API failed");
        }

        let data = await response.json();

        if (data.results && data.results.length > 0) {
            let latitude = data.results[0].latitude;
            let longitude = data.results[0].longitude;

            let WURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
            let weatherResponse = await fetch(WURL);

            if (!weatherResponse.ok) {
                throw new Error("Weather API failed");
            }

            let wdata = await weatherResponse.json();

            cname.innerHTML = data.results[0].name;
            t.innerHTML = wdata.current.temperature_2m;
            let info = getWeatherInfo(wdata.current.weather_code);
            wcode.innerHTML = `<i class="fa-solid ${info.icon}"></i> ${info.text}`;
            humidity.innerHTML = wdata.current.relative_humidity_2m;
            wind.innerHTML = wdata.current.wind_speed_10m;

            showForecast(wdata.daily); // NEW
        } else {
            alert("Enter a valid city name");
        }
    } catch (error) {
        console.log("Error:", error);
        alert("Unable to fetch weather. Please try again later.");
    }
}