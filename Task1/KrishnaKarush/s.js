
let search = document.querySelector("#search");
let city = document.querySelector("#city");
let form = document.querySelector("#form");
let cname = document.querySelector("#cname");
let t=document.querySelector("#temp");
let wcode=document.querySelector("#type");
let humidity=document.querySelector("#h4val")
let wind=document.querySelector("#w4val")

form.addEventListener("submit", (event) => {
    event.preventDefault();
    getWeather();
});
city.value="Patna";
getWeather();
async function getWeather() {
    let URL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.value)}&count=10&language=en&format=json`;

    let response = await fetch(URL);
    let data = await response.json();
    console.log(data);
    if(data.results){
    let latitude = data.results[0].latitude;
    let longitude = data.results[0].longitude;
    let WURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
    let weatherResponse = await fetch(WURL);
    let wdata = await weatherResponse.json();
    console.log(wdata);
    let cityn=data.results[0].name;
    cname.innerHTML=cityn;
    let datatemp=wdata.current.temperature_2m;
    t.innerHTML=datatemp;
    let weathercode=wdata.current.weather_code;
    if(weathercode===0){
        wcode.innerHTML=`<i class="fa-regular fa-cloud"></i>Clear`;
    }
    else if(weathercode===1){
        wcode.innerHTML=`<i class="fa-regular fa-cloud"></i>Mainly Clear`
    }
    else if(weathercode===2){
        wcode.innerHTML=`<i class="fa-solid fa-cloud-sun"></i>Partly Cloudy`
    }
    else if(weathercode===3){
        wcode.innerHTML=`<i class="fa-solid fa-cloud"></i>Overcast`
    }
    else if(weathercode<50){
        wcode.innerHTML=`'<i class="fa-solid fa-smog"></i>Fog`;
    }
    else if(weathercode<70){
        wcode.innerHTML=`<i class="fa-solid fa-cloud-rain"></i>Rain`;
    }
    else if(weathercode<90){
        wcode.innerHTML=`<i class="fa-solid fa-snowflake"></i>Snow`;
    }
    else if(weathercode<100){
        wcode.innerHTML=`<i class="fa-solid fa-cloud-bolt"></i>Thunderstorm`;
    }
    let hum=wdata.current.relative_humidity_2m;
    humidity.innerHTML=hum;
    let speed=wdata.current.wind_speed_10m;
    wind.innerHTML=speed;

    }
    else{
        alert("Enter the correct city name");
    }

}
