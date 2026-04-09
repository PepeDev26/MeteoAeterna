/**
 * ui.js
 * Handles updating the DOM based on the new Illuminated Calendar layout.
 */
import { mapWeatherCode } from './weather.js';
import { svgs } from './icons.js';

let appDailyData = null;
let appHourlyData = null;

export function initUI(data) {
  appDailyData = data.daily;
  appHourlyData = data.hourly;
}

export function showLoader() {
  document.getElementById('loader').classList.remove('hidden');
  document.getElementById('weather-content').classList.add('hidden');
}

export function hideLoader() {
  document.getElementById('loader').classList.add('hidden');
  document.getElementById('weather-content').classList.remove('hidden');
}

export function updateCurrentWeather(currentData) {
  const code = currentData.weather_code;
  const mapped = mapWeatherCode(code);

  document.getElementById('current-temp').innerText = Math.round(currentData.temperature_2m);
  document.getElementById('current-icon').innerHTML = mapped.icon;
  document.getElementById('current-desc-text').innerText = mapped.desc;
  
  document.getElementById('current-wind').innerText = `${currentData.wind_speed_10m} km/h`;
  document.getElementById('current-humidity').innerText = `${currentData.relative_humidity_2m}%`;

  // Set the "current day" text in the banner
  const today = new Date();
  const dayName = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'][today.getDay()];
  document.getElementById('current-day').innerText = dayName;

}

function getMoonPhase(date) {
  const lunarDays = 29.53058770576;
  const knownNewMoon = new Date(Date.UTC(2000, 0, 6, 18, 14, 0)).getTime();
  const diff = (date.getTime() - knownNewMoon) / (1000 * 60 * 60 * 24);
  const phase = (diff % lunarDays) / lunarDays;
  
  if (phase < 0.125 || phase >= 0.875) return { name: "Luna Nueva", icon: svgs.moon_new };
  if (phase >= 0.125 && phase < 0.375) return { name: "Cuarto Creciente", icon: svgs.moon_crescent };
  if (phase >= 0.375 && phase < 0.625) return { name: "Luna Llena", icon: svgs.moon_full };
  return { name: "Cuarto Menguante", icon: svgs.moon_waning };
}

export function renderMoonTab() {
  const today = new Date();
  
  // Mostrar la luna principal en grande (para hoy)
  const todayPhase = getMoonPhase(today);
  const largeMoonIconEl = document.getElementById('large-moon-icon');
  const largeMoonTitleEl = document.getElementById('large-moon-title');
  if (largeMoonIconEl) largeMoonIconEl.innerHTML = todayPhase.icon;
  if (largeMoonTitleEl) largeMoonTitleEl.innerText = `Hoy: ${todayPhase.name}`;

  // Construir el calendario
  const year = today.getFullYear();
  const month = today.getMonth();
  
  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  
  // Roman Numerals function for Year just for fun/flavor
  function toRoman(num) {
    const roman = {M:1000,CM:900,D:500,CD:400,C:100,XC:90,L:50,XL:40,X:10,IX:9,V:5,IV:4,I:1};
    let str = '';
    for (let i of Object.keys(roman)) {
      let q = Math.floor(num / roman[i]);
      num -= q * roman[i];
      str += i.repeat(q);
    }
    return str;
  }
  
  const headerEl = document.getElementById('moon-calendar-header');
  if (headerEl) {
    headerEl.innerText = `${monthNames[month]} de ${toRoman(year)}`;
  }

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  const grid = document.getElementById('moon-calendar-grid');
  if (!grid) return;
  
  grid.innerHTML = '';
  
  // Calcular huecos vacíos (el primer día del mes). getDay(): dom=0, lun=1...
  let startDayIndex = firstDay.getDay(); 
  for (let i = 0; i < startDayIndex; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'moon-cal-cell empty';
    grid.appendChild(emptyCell);
  }
  
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const cellDate = new Date(year, month, d);
    const phase = getMoonPhase(cellDate);
    
    const cell = document.createElement('div');
    cell.className = 'moon-cal-cell';
    if (d === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
      cell.classList.add('today');
    }
    
    cell.innerHTML = `
      <div class="moon-cal-date">${d}</div>
      <div class="moon-cal-icon">${phase.icon}</div>
    `;
    cell.title = phase.name; // Tooltip con el nombre de la fase
    
    grid.appendChild(cell);
  }
}

export function renderInteractiveDailyForecast(dailyData, hourlyData) {
  const container = document.getElementById('forecast-grid');
  container.innerHTML = '';

  for (let i = 0; i < dailyData.time.length; i++) {
    const dateStr = dailyData.time[i]; 
    const dateObj = new Date(dateStr);
    
    // In Spanish illuminated style, Latin/Classic names: SABBATO, VENERIS, etc. Or just Spanish text.
    const days = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
    let dayName = days[dateObj.getDay()];

    const mapped = mapWeatherCode(dailyData.weather_code[i]);
    const maxTemp = Math.round(dailyData.temperature_2m_max[i]);
    const minTemp = Math.round(dailyData.temperature_2m_min[i]);
    
    const precip = dailyData.precipitation_probability_max[i] || 0;
    const wind = dailyData.wind_speed_10m_max[i] || 0;

    const dayCard = document.createElement('div');
    dayCard.className = 'day-card';
    if (i === 0) dayCard.classList.add('active'); // active by default
    
    dayCard.innerHTML = `
      <div class="card-header">${dayName}</div>
      <div class="card-icon-area">
        <div class="card-icon">${mapped.icon}</div>
      </div>
      <div class="card-body">
        <div class="card-desc">${mapped.desc}</div>
        <div class="card-temp">${minTemp}° / ${maxTemp}°</div>
        <div class="card-metrics">Lluvia: ${precip}% | Viento: ${wind} km/h</div>
      </div>
    `;

    dayCard.addEventListener('click', () => {
      document.querySelectorAll('.day-card').forEach(el => el.classList.remove('active'));
      dayCard.classList.add('active');
      renderHourlyPanel(dateStr, dayName);
    });

    container.appendChild(dayCard);
  }

  // Render hourly for first day
  if (dailyData.time.length > 0) {
    const firstDate = new Date(dailyData.time[0]);
    const dayName = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'][firstDate.getDay()];
    renderHourlyPanel(dailyData.time[0], dayName);
  }
}

function renderHourlyPanel(targetDateStr, dayName) {
  document.getElementById('selected-day-label').innerText = dayName;
  const grid = document.getElementById('hourly-grid');
  grid.innerHTML = '';
  
  let count = 0;
    // Attach modal close events (only once if possible, but safe here)
    if (!window.modalWired) {
      document.getElementById('modal-close').addEventListener('click', () => {
        document.getElementById('hour-modal').classList.add('hidden');
      });
      document.getElementById('hour-modal').addEventListener('click', (e) => {
        if (e.target.id === 'hour-modal') {
          document.getElementById('hour-modal').classList.add('hidden');
        }
      });
      window.modalWired = true;
    }

    for (let j = 0; j < appHourlyData.time.length; j++) {
      if (appHourlyData.time[j].startsWith(targetDateStr)) {
        const timeObj = new Date(appHourlyData.time[j]);
        const hourStr = timeObj.getHours().toString().padStart(2, '0') + ":00";
        
        const hourMapped = mapWeatherCode(appHourlyData.weather_code[j]);
        const hourTemp = Math.round(appHourlyData.temperature_2m[j]);
        const hourPrec = appHourlyData.precipitation_probability[j] || 0;

        const hourBox = document.createElement('div');
        hourBox.className = 'hour-box';
        hourBox.innerHTML = `
          <div class="hour-box-time">${hourStr}</div>
          <div class="hour-box-icon">${hourMapped.icon}</div>
          <div class="hour-box-stats">
            <strong>${hourTemp}°C</strong><br/>
            Lluvia: ${hourPrec}%
          </div>
        `;
        
        hourBox.addEventListener('click', () => {
          document.getElementById('modal-time').innerText = hourStr + " de " + dayName;
          document.getElementById('modal-icon-container').innerHTML = hourMapped.icon;
          document.getElementById('modal-desc').innerText = hourMapped.desc;
          document.getElementById('modal-temp').innerText = hourTemp + "°C";
          document.getElementById('modal-rain').innerText = hourPrec + "%";
          const hourWind = appHourlyData.wind_speed_10m[j] || 0;
          document.getElementById('modal-wind').innerText = hourWind + " km/h";
          
          document.getElementById('hour-modal').classList.remove('hidden');
        });

        grid.appendChild(hourBox);
        count++;
      }
    }

  if (count === 0) {
    grid.innerHTML = '<div class="hour-box">Ausencia de datos horarios...</div>';
  }
}
