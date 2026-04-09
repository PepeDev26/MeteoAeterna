import { svgs } from './icons.js';

const LAT = 37.3828;
const LON = -5.9732;

export function mapWeatherCode(code) {
  const map = {
    0: { id: "clear", icon: svgs.sun, desc: "Cielo Despejado" },
    1: { id: "mostly-clear", icon: svgs.sun, desc: "Poco Nublado" },
    2: { id: "partly-cloudy", icon: svgs.cloud, desc: "Parcialmente Nublado" },
    3: { id: "cloudy", icon: svgs.cloud, desc: "Muy Nublado" },
    45: { id: "fog", icon: svgs.fog, desc: "Nieblas Densas" },
    48: { id: "rime-fog", icon: svgs.fog, desc: "Bruma Escarchada" },
    51: { id: "drizzle-light", icon: svgs.rain, desc: "Llovizna Leve" },
    53: { id: "drizzle-moderate", icon: svgs.rain, desc: "Llovizna" },
    55: { id: "drizzle-dense", icon: svgs.rain, desc: "Llovizna Densa" },
    61: { id: "rain-slight", icon: svgs.rain, desc: "Lluvia Fina" },
    63: { id: "rain-moderate", icon: svgs.thunder, desc: "Lluvia Fuerte" },
    65: { id: "rain-heavy", icon: svgs.thunder, desc: "Diluvio" },
    71: { id: "snow-slight", icon: svgs.snow, desc: "Nieve Ligera" },
    73: { id: "snow-moderate", icon: svgs.snow, desc: "Nevada" },
    75: { id: "snow-heavy", icon: svgs.snow, desc: "Tormenta de Nieve" },
    77: { id: "snow-grains", icon: svgs.snow, desc: "Granizo Seco" },
    80: { id: "shower-slight", icon: svgs.rain, desc: "Chubascos Ligeros" },
    81: { id: "shower-moderate", icon: svgs.thunder, desc: "Chubascos Fuertes" },
    82: { id: "shower-violent", icon: svgs.thunder, desc: "Aguacero Violento" },
    85: { id: "snow-shower-slight", icon: svgs.snow, desc: "Chubascos Nevados" },
    86: { id: "snow-shower-heavy", icon: svgs.snow, desc: "Tormenta Invernal" },
    95: { id: "thunderstorm", icon: svgs.thunder, desc: "Tormenta Eléctrica" },
    96: { id: "thunderstorm-hail", icon: svgs.thunder, desc: "Tormenta con Granizo" },
    99: { id: "thunderstorm-heavy-hail", icon: svgs.thunder, desc: "Ira de los Cielos" },
  };

  return map[code] || { id: "unknown", icon: svgs.fog, desc: "Premonición Incierta" };
}

export async function getOpenMeteoWeather() {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max,wind_speed_10m_max&timezone=Europe%2FMadrid`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Fallo en la lectura del manuscrito celeste de Open-Meteo.');
  const data = await response.json();
  
  // Format identically to AEMET so UI can consume it gracefully
  const formatted = {
    current: {
      temperature_2m: data.current.temperature_2m,
      relative_humidity_2m: data.current.relative_humidity_2m,
      wind_speed_10m: data.current.wind_speed_10m,
      weather_code: data.current.weather_code
    },
    daily: {
      time: data.daily.time,
      weather_code: data.daily.weather_code,
      temperature_2m_max: data.daily.temperature_2m_max,
      temperature_2m_min: data.daily.temperature_2m_min,
      precipitation_probability_max: data.daily.precipitation_probability_max,
      wind_speed_10m_max: data.daily.wind_speed_10m_max,
      uv_index_max: data.daily.uv_index_max,
      humidity_mean: [] // Not provided deeply by open-meteo daily
    },
    hourly: {
      time: data.hourly.time,
      temperature_2m: data.hourly.temperature_2m,
      weather_code: data.hourly.weather_code,
      precipitation_probability: data.hourly.precipitation_probability,
      wind_speed_10m: data.hourly.wind_speed_10m
    }
  };
  
  return formatted;
}
