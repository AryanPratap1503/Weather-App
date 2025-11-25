const apiKey = "ea4af039b8b1927b5e466991843bc0e4";

// AUTO DETECT LOCATION WEATHER
function getLocationWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            getWeatherByCoords(position.coords.latitude, position.coords.longitude);
        });
    } else {
        alert("Geolocation not supported.");
    }
}

async function getWeatherByCoords(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    const res = await fetch(url);
    const data = await res.json();

    document.getElementById("city").value = data.name;
    getWeather();
    getAQI(lat, lon);

}

// MAIN WEATHER FUNCTION
async function getWeather() {
    const city = document.getElementById("city").value;
    const result = document.getElementById("result");
    const forecastBox = document.getElementById("forecast");

    if (!city) return;

    addSearchHistory(city);

    const currentURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    const res = await fetch(currentURL);
    const data = await res.json();

    if (data.cod === "404") {
        result.innerHTML = "<p>City not found.</p>";
        return;
    }

    setBackground(data.weather[0].main);
    setOverlayAnimation(data.weather[0].main);

    result.innerHTML = `
        <h3>${data.name}</h3>
        <p>Temperature: ${data.main.temp}°C</p>
        <p>Weather: ${data.weather[0].description}</p>
        <p>Humidity: ${data.main.humidity}%</p>
    `;
    let currentTime = Date.now() / 1000;
    let sunrise = data.sys.sunrise;
    let sunset = data.sys.sunset;

    let isNight = currentTime < sunrise || currentTime > sunset;

    setOverlayAnimation(data.weather[0].main, isNight);

    // Call AQI using coordinates
    getAQI(data.coord.lat, data.coord.lon);


    // FORECAST
    const fRes = await fetch(forecastURL);
    const fData = await fRes.json();

    forecastBox.innerHTML = "";
    for (let i = 0; i < fData.list.length; i += 8) {
        let day = fData.list[i];
        let date = new Date(day.dt_txt).toLocaleDateString("en-IN", {
            weekday: "short",
            month: "short",
            day: "numeric"
        });

        forecastBox.innerHTML += `
            <div class="forecast-card">
                <h4>${date}</h4>
                <i class="wi wi-${getIcon(day.weather[0].main)} weather-icon"></i>
                <p>${day.main.temp}°C</p>
                <p>${day.weather[0].description}</p>
            </div>
        `;
    }
}

// WEATHER ICON MAP
function getIcon(condition) {
    const icons = {
        Clear: "day-sunny",
        Clouds: "cloudy",
        Rain: "rain",
        Drizzle: "showers",
        Thunderstorm: "thunderstorm",
        Snow: "snow",
        Mist: "fog",
        Haze: "day-haze",
        Fog: "fog"
    };
    return icons[condition] || "day-cloudy";
}

// BACKGROUND CHANGER
function setBackground(condition) {
    const bg = document.getElementById("background");

    const images = {
        Clear: "url('https://i.imgur.com/qZ7eJ4K.jpg')",
        Clouds: "url('https://i.imgur.com/fy9ZsS4.jpg')",
        Rain: "url('https://i.imgur.com/UxGqXkG.gif')",
        Thunderstorm: "url('https://i.imgur.com/48i9nCk.gif')",
        Snow: "url('https://i.imgur.com/rZQw1h2.jpg')",
        Mist: "url('https://i.imgur.com/NmyFDx4.jpg')",
        Haze: "url('https://i.imgur.com/NmyFDx4.jpg')"
    };

    bg.style.backgroundImage = images[condition] || images.Clouds;
}

// FLOATING CLOUDS / RAIN DROPS
function setOverlayAnimation(condition, isNight) {
    const overlay = document.getElementById("overlay");
    overlay.innerHTML = "";

    /* 🌟 Night stars */
    if (isNight) {
        for (let i = 0; i < 40; i++) {
            let star = document.createElement("div");
            star.classList.add("star");
            star.style.top = Math.random() * 100 + "vh";
            star.style.left = Math.random() * 100 + "vw";
            star.style.animationDuration = (1 + Math.random() * 3) + "s";
            overlay.appendChild(star);
        }
    }

    /* ☀ Sun rays */
    if (condition === "Clear" && !isNight) {
        let sun = document.createElement("div");
        sun.classList.add("sun-rays");
        overlay.appendChild(sun);
    }

    /* ☁ Multi-layer clouds */
    if (condition === "Clouds" || condition === "Mist" || condition === "Haze" || condition === "Fog") {
        for (let i = 0; i < 5; i++) {
            let c1 = document.createElement("div");
            c1.classList.add("cloud-layer");
            c1.style.top = (20 * i) + "vh";
            overlay.appendChild(c1);
        }

        for (let i = 0; i < 4; i++) {
            let c2 = document.createElement("div");
            c2.classList.add("cloud-layer", "cloud-mid");
            c2.style.top = (10 + 20 * i) + "vh";
            overlay.appendChild(c2);
        }

        for (let i = 0; i < 3; i++) {
            let c3 = document.createElement("div");
            c3.classList.add("cloud-layer", "cloud-far");
            c3.style.top = (5 + 25 * i) + "vh";
            overlay.appendChild(c3);
        }
    }

    /* 🌧 Rain overlay */
    if (condition === "Rain" || condition === "Thunderstorm") {
        for (let i = 0; i < 180; i++) {
            let drop = document.createElement("div");
            drop.classList.add("rain");
            drop.style.left = Math.random() * 100 + "vw";
            drop.style.animationDuration = (0.3 + Math.random()) + "s";
            overlay.appendChild(drop);
        }
    }

    /* 🌫 Fog layers */
    if (condition === "Mist" || condition === "Fog" || condition === "Haze") {
        ["fog-top", "fog-mid", "fog-bottom"].forEach((pos) => {
            let fog = document.createElement("div");
            fog.classList.add("fog-layer", pos);
            overlay.appendChild(fog);
        });
    }
}


// SEARCH HISTORY SYSTEM
function addSearchHistory(city) {
    let history = JSON.parse(localStorage.getItem("history") || "[]");

    if (!history.includes(city)) {
        history.push(city);
        localStorage.setItem("history", JSON.stringify(history));
    }

    displayHistory();
}

function displayHistory() {
    const box = document.getElementById("history");
    let history = JSON.parse(localStorage.getItem("history") || "[]");

    box.innerHTML = "";
    history.slice(-10).reverse().forEach(city => {
        let item = document.createElement("div");
        item.classList.add("history-item");
        item.textContent = city;
        item.onclick = () => {
            document.getElementById("city").value = city;
            getWeather();
        };
        box.appendChild(item);
    });
}

displayHistory();
async function getAQI(lat, lon) {
    const aqiURL = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

    const res = await fetch(aqiURL);
    const data = await res.json();

    const aqi = data.list[0].main.aqi;
    const comp = data.list[0].components;

    const meanings = {
        1: { text: "Good", class: "aqi-good" },
        2: { text: "Fair", class: "aqi-fair" },
        3: { text: "Moderate", class: "aqi-moderate" },
        4: { text: "Poor", class: "aqi-poor" },
        5: { text: "Very Poor", class: "aqi-very-poor" }
    };

    const aqiBox = document.getElementById("aqi-box");

    aqiBox.innerHTML = `
        <h3>Air Quality Index (AQI)</h3>
        <p class="${meanings[aqi].class}">Level: ${aqi} — ${meanings[aqi].text}</p>

        <p><b>PM2.5:</b> ${comp.pm2_5}</p>
        <p><b>PM10:</b> ${comp.pm10}</p>
        <p><b>CO:</b> ${comp.co}</p>
        <p><b>NO₂:</b> ${comp.no2}</p>
        <p><b>SO₂:</b> ${comp.so2}</p>
        <p><b>O₃:</b> ${comp.o3}</p>
    `;
}
