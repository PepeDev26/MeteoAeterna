import { getOpenMeteoWeather } from './weather.js';
import { getAemetWeather } from './aemet.js';
import { 
  initUI,
  showLoader, 
  hideLoader, 
  updateCurrentWeather, 
  renderInteractiveDailyForecast,
  renderMoonTab
} from './ui.js';

let appWeatherData = null;
let provider = 'aemet';

async function getAppWeather() {
  if (provider === 'aemet') {
    const aemetKey = import.meta.env.VITE_AEMET_API_KEY;
    if (!aemetKey || aemetKey.trim().length <= 10) {
      throw new Error("No se halló la runa secreta (VITE_AEMET_API_KEY) en .env.");
    }
    console.log("Invocando el oráculo exclusivo de AEMET...");
    return await getAemetWeather(aemetKey);
  } else {
    console.log("Invocando a los astros de Open-Meteo...");
    return await getOpenMeteoWeather();
  }
}

async function loadWeather() {
  showLoader();
  appWeatherData = null;
  try {
    appWeatherData = await getAppWeather();
    initUI(appWeatherData);
    updateCurrentWeather(appWeatherData.current);
    renderInteractiveDailyForecast(appWeatherData.daily, appWeatherData.hourly);
  } catch (error) {
    console.error(error);
    const loaderText = document.querySelector('.loader-text');
    if(loaderText) {
      loaderText.innerText = 'La magia se disipa: ' + error.message;
    }
  } finally {
    if (appWeatherData) hideLoader();
  }
}

async function init() {
  document.getElementById('tab-aemet').addEventListener('click', (e) => {
    document.getElementById('moon-tab-content').classList.add('hidden');
    if (provider === 'aemet') {
      document.getElementById('weather-content').classList.remove('hidden');
      return;
    }
    provider = 'aemet';
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    loadWeather();
  });
  
  document.getElementById('tab-openmeteo').addEventListener('click', (e) => {
    document.getElementById('moon-tab-content').classList.add('hidden');
    if (provider === 'openmeteo') {
      document.getElementById('weather-content').classList.remove('hidden');
      return;
    }
    provider = 'openmeteo';
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    loadWeather();
  });

  document.getElementById('tab-moon').addEventListener('click', (e) => {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    document.getElementById('weather-content').classList.add('hidden');
    document.getElementById('loader').classList.add('hidden');
    document.getElementById('moon-tab-content').classList.remove('hidden');
  });

  renderMoonTab();
  loadWeather();
}

document.addEventListener('DOMContentLoaded', init);
