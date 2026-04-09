// AEMET Adapter
function aemetEstadoToCode(estadoCielo) {
  const txt = (estadoCielo || '').toLowerCase();
  if (txt.includes('despejado')) return 0;
  if (txt.includes('poco nuboso')) return 1;
  if (txt.includes('nuboso') || txt.includes('cubierto')) return 3;
  if (txt.includes('niebla') || txt.includes('bruma')) return 45;
  if (txt.includes('lluvia') || txt.includes('chubasco')) return 61;
  if (txt.includes('nieve')) return 71;
  if (txt.includes('tormenta')) return 95;
  return 2; 
}

function findValueForHour(array, hour) {
  if (!array || array.length === 0) return null;
  // Exact hour match (horaria API style)
  let exact = array.find(i => i.periodo === hour.toString().padStart(2,'0'));
  if (exact && exact.value) return exact.value;
  if (exact && exact.descripcion) return exact.descripcion;

  // Block match (diaria API style: "00-06", "06-12", "12-18", "18-24")
  let block = array.find(i => {
    if (!i.periodo || i.periodo.length !== 5) return false;
    const parts = i.periodo.split('-');
    if (parts.length === 2) {
      const start = parseInt(parts[0]);
      const end = parseInt(parts[1]);
      return hour >= start && hour < end;
    }
    return false;
  });
  if (block && block.value !== undefined) return block.value;
  if (block && block.descripcion !== undefined) return block.descripcion;
  
  // Daily match "00-24"
  let daily = array.find(i => i.periodo === "00-24");
  if (daily && daily.value !== undefined) return daily.value;
  if (daily && daily.descripcion !== undefined) return daily.descripcion;
  
  // Fallback to first available
  return array[0].value !== undefined ? array[0].value : (array[0].descripcion || array[0].velocidad || "0");
}

function getArrayMax(arr) {
  let valid = arr.map(a => parseInt(a.value || a.velocidad || "0")).filter(n => !isNaN(n));
  return valid.length > 0 ? Math.max(...valid) : 0;
}

export async function getAemetWeather(apiKey) {
  const url = `https://opendata.aemet.es/opendata/api/prediccion/especifica/municipio/diaria/41091?api_key=${apiKey}`;
  const response = await fetch(url, { headers: { 'Accept': 'application/json' }});
  if (!response.ok) throw new Error("AEMET rechazó la comunión.");

  const jsonWrapper = await response.json();
  if (!jsonWrapper.datos) throw new Error("El oráculo de AEMET devolvió el vacío.");

  const dataResponse = await fetch(jsonWrapper.datos);
  const data = await dataResponse.json();
  const aemetDayData = data[0].prediccion.dia;

  const formatted = {
    current: {
      temperature_2m: parseInt(aemetDayData[0].temperatura.maxima) - 5,
      relative_humidity_2m: parseInt(aemetDayData[0].humedadRelativa.maxima) - 10,
      wind_speed_10m: getArrayMax(aemetDayData[0].viento),
      weather_code: aemetEstadoToCode(findValueForHour(aemetDayData[0].estadoCielo, 12))
    },
    daily: {
      time: [],
      weather_code: [],
      temperature_2m_max: [],
      temperature_2m_min: [],
      precipitation_probability_max: [],
      wind_speed_10m_max: [],
      uv_index_max: [],
      humidity_mean: []
    },
    hourly: {
      time: [],
      temperature_2m: [],
      weather_code: [],
      precipitation_probability: [],
      wind_speed_10m: []
    }
  };

  aemetDayData.forEach(d => {
    const dateOnly = d.fecha.substring(0,10);
    formatted.daily.time.push(dateOnly);
    formatted.daily.temperature_2m_max.push(parseInt(d.temperatura.maxima));
    formatted.daily.temperature_2m_min.push(parseInt(d.temperatura.minima));
    
    // Extrapolate daily general info
    formatted.daily.weather_code.push(aemetEstadoToCode(findValueForHour(d.estadoCielo, 12)));
    formatted.daily.precipitation_probability_max.push(getArrayMax(d.probPrecipitacion));
    formatted.daily.wind_speed_10m_max.push(getArrayMax(d.viento));
    formatted.daily.uv_index_max.push(d.uvMax || 0);
    formatted.daily.humidity_mean.push(
      Math.round((parseInt(d.humedadRelativa.maxima) + parseInt(d.humedadRelativa.minima))/2)
    );

    // Build hours dynamically mapping values from blocks
    for (let h=0; h<24; h+=2) { // 2-hour blocks to keep it clean
      const hrPad = h.toString().padStart(2, '0');
      formatted.hourly.time.push(`${dateOnly}T${hrPad}:00`);
      
      // Simulate diurnal temperature curve roughly
      const minT = parseInt(d.temperatura.minima);
      const maxT = parseInt(d.temperatura.maxima);
      const tempDiff = maxT - minT;
      const factor = Math.sin((h - 6) * Math.PI / 12); // peak at 12 (hour 18)
      const hourTemp = minT + (tempDiff * (factor > 0 ? factor : 0));
      
      formatted.hourly.temperature_2m.push(Math.round(hourTemp));
      
      const cielo = findValueForHour(d.estadoCielo, h);
      formatted.hourly.weather_code.push(aemetEstadoToCode(cielo));
      
      const probPrec = findValueForHour(d.probPrecipitacion, h) || 0;
      formatted.hourly.precipitation_probability.push(probPrec);

      const vientoBlock = d.viento.find(i => {
        if (!i.periodo) return i.periodo === "00-24";
        const parts = i.periodo.split('-');
        if (parts.length === 2 && h >= parseInt(parts[0]) && h < parseInt(parts[1])) return true;
        return false;
      }) || d.viento[0];
      
      formatted.hourly.wind_speed_10m.push(vientoBlock.velocidad || 0);
    }
  });

  return formatted;
}
