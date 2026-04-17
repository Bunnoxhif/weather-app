const result = document.getElementById("result");
const cityInput = document.getElementById("cityInput");

// Load last searched city
window.addEventListener("load", () => {
  const lastCity = localStorage.getItem("lastCity");
  if (lastCity) {
    cityInput.value = lastCity;
    getWeather();
  }
});

async function getWeather(cityOverride) {
  const city = cityOverride || cityInput.value;
  if (!city) return;

  try {
    localStorage.setItem("lastCity", city);

    // Get coordinates
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
    );
    const geoData = await geoRes.json();

    if (!geoData.results) {
      result.innerHTML = "City not found";
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // Get weather
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
    );

    const weatherData = await weatherRes.json();
    const weather = weatherData.current_weather;

    applyTheme(weather.weathercode);

    result.innerHTML = `
      <h2>${name}, ${country}</h2>
      <p>🌡 Temperature: ${weather.temperature}°C</p>
      <p>💨 Wind: ${weather.windspeed} km/h</p>
    `;

  } catch (err) {
    result.innerHTML = "Error fetching weather";
  }
}

// 📍 Use my location
function useLocation() {
  if (!navigator.geolocation) {
    result.innerHTML = "Geolocation not supported";
    return;
  }

  result.innerHTML = "Getting location...";

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
    );

    const data = await res.json();
    const weather = data.current_weather;

    applyTheme(weather.weathercode);

    result.innerHTML = `
      <h2>📍 Your Location</h2>
      <p>🌡 Temperature: ${weather.temperature}°C</p>
      <p>💨 Wind: ${weather.windspeed} km/h</p>
    `;
  });
}

// 🌈 Dynamic background theme
function applyTheme(code) {
  let gradient = "";

  if (code === 0) {
    gradient = "linear-gradient(135deg, #f6d365, #fda085)"; // sunny
  } 
  else if (code >= 51 && code <= 67) {
    gradient = "linear-gradient(135deg, #4b6cb7, #182848)"; // rain
  } 
  else if (code >= 71 && code <= 77) {
    gradient = "linear-gradient(135deg, #e6dada, #274046)"; // snow
  } 
  else {
    gradient = "linear-gradient(135deg, #89f7fe, #66a6ff)";
  }

  document.body.style.background = gradient;
}