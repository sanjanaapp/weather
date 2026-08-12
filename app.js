const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";

const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";


// --------------------------------------------------
// WEATHER CODE → TEXT + EMOJI
// --------------------------------------------------

function getWeatherInfo(code) {

    const weather = {

        0: ["Clear sky", "☀️"],

        1: ["Mainly clear", "🌤️"],
        2: ["Partly cloudy", "⛅"],
        3: ["Overcast", "☁️"],

        45: ["Fog", "🌫️"],
        48: ["Fog", "🌫️"],

        51: ["Light drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy drizzle", "🌧️"],

        61: ["Light rain", "🌦️"],
        63: ["Rain", "🌧️"],
        65: ["Heavy rain", "🌧️"],

        71: ["Light snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy snow", "❄️"],

        80: ["Rain showers", "🌦️"],
        81: ["Rain showers", "🌧️"],
        82: ["Heavy showers", "🌧️"],

        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm", "⛈️"],
        99: ["Thunderstorm", "⛈️"]

    };

    return weather[code] || ["Unknown", "🌤️"];
}


// --------------------------------------------------
// GET CITY COORDINATES
// --------------------------------------------------

async function getCity(city) {

    const response = await fetch(
        `${GEOCODING_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found");
    }

    return data.results[0];
}


// --------------------------------------------------
// GET WEATHER
// --------------------------------------------------

async function getWeather(latitude, longitude) {

    const url =
        `${WEATHER_API}?latitude=${latitude}` +
        `&longitude=${longitude}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
        `&timezone=auto`;

    const response = await fetch(url);

    return await response.json();
}


// --------------------------------------------------
// SEARCH WEATHER
// --------------------------------------------------

async function searchWeather() {

    const input =
        document.getElementById("cityInput");

    const city =
        input.value.trim();

    if (!city) {
        alert("Please enter a city.");
        return;
    }

    loadCity(city);
}


// --------------------------------------------------
// LOAD CITY
// --------------------------------------------------

async function loadCity(cityName) {

    const card =
        document.getElementById("weatherCard");

    if (card) {

        card.innerHTML =
            `<div class="loading">Loading weather...</div>`;

    }

    try {

        const city =
            await getCity(cityName);

        const weather =
            await getWeather(
                city.latitude,
                city.longitude
            );

        localStorage.setItem(
            "selectedCity",
            JSON.stringify(city)
        );

        if (card) {
            displayWeather(city, weather);
        }

    } catch (error) {

        if (card) {

            card.innerHTML = `
                <div class="loading">
                    ❌ Could not find that city.
                </div>
            `;

        }

        console.error(error);
    }
}


// --------------------------------------------------
// DISPLAY CURRENT WEATHER
// --------------------------------------------------

function displayWeather(city, weather) {

    const current =
        weather.current;

    const [
        condition,
        icon
    ] =
        getWeatherInfo(current.weather_code);

    const card =
        document.getElementById("weatherCard");

    card.innerHTML = `

        <div class="weather-top">

            <div class="location">

                <h2>
                    ${city.name}, ${city.country_code}
                </h2>

                <p>
                    Updated just now
                </p>

            </div>

        </div>

        <div class="weather-main">

            <div>

                <div class="temperature">
                    ${Math.round(current.temperature_2m)}
                    <span>°C</span>
                </div>

                <div class="condition">
                    ${condition}
                </div>

            </div>

            <div class="weather-icon">
                ${icon}
            </div>

        </div>

        <div class="weather-details">

            <div class="detail">

                <div class="detail-icon">
                    🌡️
                </div>

                <strong>
                    ${Math.round(current.apparent_temperature)}°C
                </strong>

                <span>
                    Feels like
                </span>

            </div>


            <div class="detail">

                <div class="detail-icon">
                    💧
                </div>

                <strong>
                    ${current.relative_humidity_2m}%
                </strong>

                <span>
                    Humidity
                </span>

            </div>


            <div class="detail">

                <div class="detail-icon">
                    💨
                </div>

                <strong>
                    ${Math.round(current.wind_speed_10m)}
                    km/h
                </strong>

                <span>
                    Wind
                </span>

            </div>

        </div>

    `;
}


// --------------------------------------------------
// FORECAST PAGE
// --------------------------------------------------

async function loadForecastPage() {

    const container =
        document.getElementById("forecastContainer");

    if (!container) return;


    let savedCity =
        localStorage.getItem("selectedCity");


    if (!savedCity) {

        savedCity =
            JSON.stringify({
                name: "Hyderabad",
                country_code: "IN",
                latitude: 17.3850,
                longitude: 78.4867
            });

    }


    const city =
        JSON.parse(savedCity);


    document.getElementById(
        "forecastLocation"
    ).textContent =
        `${city.name}, ${city.country_code}`;


    try {

        const weather =
            await getWeather(
                city.latitude,
                city.longitude
            );

        const daily =
            weather.daily;


        container.innerHTML = "";


        for (
            let i = 0;
            i < 5;
            i++
        ) {

            const date =
                new Date(
                    daily.time[i]
                );


            const day =
                date.toLocaleDateString(
                    "en-US",
                    {
                        weekday: "short"
                    }
                );


            const formattedDate =
                date.toLocaleDateString(
                    "en-US",
                    {
                        day: "numeric",
                        month: "short"
                    }
                );


            const [
                condition,
                icon
            ] =
                getWeatherInfo(
                    daily.weather_code[i]
                );


            const card =
                document.createElement("div");

            card.className =
                "forecast-card";


            card.innerHTML = `

                <div class="forecast-day">
                    ${day}
                </div>

                <div class="forecast-date">
                    ${formattedDate}
                </div>

                <div class="forecast-icon">
                    ${icon}
                </div>

                <div class="forecast-condition">
                    ${condition}
                </div>

                <div class="forecast-temp">

                    ${Math.round(
                        daily.temperature_2m_max[i]
                    )}°C

                    <span>
                        / ${Math.round(
                            daily.temperature_2m_min[i]
                        )}°C
                    </span>

                </div>

            `;


            container.appendChild(card);

        }

    } catch (error) {

        container.innerHTML =
            `<div class="loading">
                Failed to load forecast.
            </div>`;

        console.error(error);
    }
}


// --------------------------------------------------
// SAVED PLACES
// --------------------------------------------------

function getSavedPlaces() {

    const saved =
        localStorage.getItem("savedPlaces");

    if (!saved) {

        return [

            {
                name: "Hyderabad",
                country_code: "IN",
                latitude: 17.3850,
                longitude: 78.4867
            },

            {
                name: "London",
                country_code: "GB",
                latitude: 51.5072,
                longitude: -0.1276
            },

            {
                name: "Tokyo",
                country_code: "JP",
                latitude: 35.6762,
                longitude: 139.6503
            }

        ];

    }

    return JSON.parse(saved);
}


function savePlaces(places) {

    localStorage.setItem(
        "savedPlaces",
        JSON.stringify(places)
    );

}


// --------------------------------------------------
// SHOW ADD PLACE
// --------------------------------------------------

function showAddPlace() {

    const box =
        document.getElementById("addPlaceBox");

    box.classList.toggle("hidden");

}


// --------------------------------------------------
// ADD PLACE
// --------------------------------------------------

async function addPlace() {

    const input =
        document.getElementById("placeInput");

    const cityName =
        input.value.trim();


    if (!cityName) {

        alert("Enter a city name.");

        return;

    }


    try {

        const city =
            await getCity(cityName);


        const places =
            getSavedPlaces();


        const exists =
            places.some(
                place =>
                    place.name.toLowerCase()
                    === city.name.toLowerCase()
            );


        if (exists) {

            alert("This city is already saved.");

            return;

        }


        places.push({

            name: city.name,

            country_code:
                city.country_code,

            latitude:
                city.latitude,

            longitude:
                city.longitude

        });


        savePlaces(places);


        input.value = "";

        document
            .getElementById("addPlaceBox")
            .classList.add("hidden");


        displayPlaces();

    } catch (error) {

        alert("Could not find that city.");

    }

}


// --------------------------------------------------
// DISPLAY SAVED PLACES
// --------------------------------------------------

async function displayPlaces() {

    const container =
        document.getElementById("placesContainer");

    if (!container) return;


    const places =
        getSavedPlaces();


    container.innerHTML = "";


    for (
        let i = 0;
        i < places.length;
        i++
    ) {

        const place =
            places[i];


        let weather;


        try {

            weather =
                await getWeather(
                    place.latitude,
                    place.longitude
                );

        } catch {

            continue;

        }


        const current =
            weather.current;


        const [
            condition,
            icon
        ] =
            getWeatherInfo(
                current.weather_code
            );


        const card =
            document.createElement("div");


        card.className =
            "place-card";


        card.innerHTML = `

            <div class="place-info">

                <div class="place-icon">
                    ${icon}
                </div>

                <div>

                    <div class="place-name">
                        ${place.name}
                    </div>

                    <div class="place-country">
                        ${place.country_code}
                        · ${condition}
                    </div>

                </div>

            </div>


            <div class="place-weather">

                <div class="place-temp">
                    ${Math.round(
                        current.temperature_2m
                    )}°C
                </div>

                <button
                    class="remove-btn"
                    onclick="removePlace(${i})"
                    title="Remove place"
                >
                    ×
                </button>

            </div>

        `;


        container.appendChild(card);

    }

}


// --------------------------------------------------
// REMOVE PLACE
// --------------------------------------------------

function removePlace(index) {

    const places =
        getSavedPlaces();


    places.splice(index, 1);


    savePlaces(places);


    displayPlaces();

}


// --------------------------------------------------
// PAGE INITIALIZATION
// --------------------------------------------------

document.addEventListener(
    "DOMContentLoaded",
    function () {

        // HOME PAGE

        if (
            document.getElementById("weatherCard")
        ) {

            const saved =
                localStorage.getItem(
                    "selectedCity"
                );


            if (saved) {

                const city =
                    JSON.parse(saved);

                loadCity(city.name);

            } else {

                loadCity("Hyderabad");

            }

        }


        // FORECAST PAGE

        if (
            document.getElementById(
                "forecastContainer"
            )
        ) {

            loadForecastPage();

        }


        // PLACES PAGE

        if (
            document.getElementById(
                "placesContainer"
            )
        ) {

            displayPlaces();

        }

    }
);