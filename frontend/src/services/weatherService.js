// Open-Meteo Weather Service
// Default fallback coordinates: 26.4499, 80.3319 (Kanpur)

export const DEFAULT_COORDINATES = {
  latitude: 26.4499,
  longitude: 80.3319,
  label: "Kanpur, India"
};

/**
 * Returns weather description and icon key for WMO weather code.
 */
export function getWeatherInterpretation(code) {
  switch (code) {
    case 0:
      return { description: "Clear Sky", icon: "sun", color: "from-amber-400 to-orange-500", badge: "Clear" };
    case 1:
      return { description: "Mainly Clear", icon: "cloud-sun", color: "from-amber-300 to-sky-400", badge: "Fair" };
    case 2:
      return { description: "Partly Cloudy", icon: "cloud-sun", color: "from-sky-400 to-slate-400", badge: "Partly Cloudy" };
    case 3:
      return { description: "Overcast", icon: "cloud", color: "from-slate-400 to-slate-600", badge: "Overcast" };
    case 45:
    case 48:
      return { description: "Foggy & Rime", icon: "cloud-fog", color: "from-zinc-400 to-slate-500", badge: "Fog" };
    case 51:
    case 53:
    case 55:
      return { description: "Drizzle", icon: "cloud-drizzle", color: "from-teal-400 to-cyan-600", badge: "Drizzle" };
    case 56:
    case 57:
      return { description: "Freezing Drizzle", icon: "cloud-snow", color: "from-cyan-300 to-blue-500", badge: "Freezing Drizzle" };
    case 61:
      return { description: "Slight Rain", icon: "cloud-rain", color: "from-blue-400 to-teal-500", badge: "Light Rain" };
    case 63:
      return { description: "Moderate Rain", icon: "cloud-rain", color: "from-blue-500 to-indigo-600", badge: "Rain" };
    case 65:
      return { description: "Heavy Rain", icon: "cloud-rain", color: "from-indigo-600 to-blue-800", badge: "Heavy Rain" };
    case 66:
    case 67:
      return { description: "Freezing Rain", icon: "cloud-snow", color: "from-cyan-400 to-indigo-600", badge: "Ice Rain" };
    case 71:
    case 73:
    case 75:
      return { description: "Snow Fall", icon: "snowflake", color: "from-sky-200 to-blue-400", badge: "Snow" };
    case 77:
      return { description: "Snow Grains", icon: "snowflake", color: "from-sky-200 to-indigo-300", badge: "Snow" };
    case 80:
    case 81:
    case 82:
      return { description: "Rain Showers", icon: "cloud-rain", color: "from-teal-500 to-blue-600", badge: "Showers" };
    case 85:
    case 86:
      return { description: "Snow Showers", icon: "snowflake", color: "from-cyan-200 to-blue-400", badge: "Snow Showers" };
    case 95:
      return { description: "Thunderstorm", icon: "cloud-lightning", color: "from-purple-500 to-indigo-700", badge: "Storm" };
    case 96:
    case 99:
      return { description: "Severe Thunderstorm with Hail", icon: "cloud-lightning", color: "from-purple-600 to-red-600", badge: "Severe Storm" };
    default:
      return { description: "Clear", icon: "sun", color: "from-amber-400 to-orange-500", badge: "Fair" };
  }
}

const weatherCache = new Map();
const WEATHER_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch forecast from Open-Meteo
 */
export async function fetchWeather(lat = DEFAULT_COORDINATES.latitude, lng = DEFAULT_COORDINATES.longitude) {
  const cacheKey = `${Number(lat).toFixed(2)},${Number(lng).toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && (Date.now() - cached.timestamp < WEATHER_CACHE_TTL)) {
    return cached.data;
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${Number(lat).toFixed(4)}&longitude=${Number(lng).toFixed(4)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&timezone=auto`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Open-Meteo API error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  const current = data.current || {};
  const currentUnits = data.current_units || {};
  const weatherInfo = getWeatherInterpretation(current.weather_code);

  // Extract next 24 hours of hourly data
  const hourly = [];
  if (data.hourly && data.hourly.time) {
    const times = data.hourly.time;
    const temps = data.hourly.temperature_2m || [];
    const precips = data.hourly.precipitation_probability || [];
    const codes = data.hourly.weather_code || [];

    // Find starting index closest to current time or now
    const nowISO = current.time || new Date().toISOString().slice(0, 13);
    let startIdx = times.findIndex(t => t.startsWith(nowISO.slice(0, 13)));
    if (startIdx === -1) startIdx = 0;

    for (let i = startIdx; i < Math.min(startIdx + 24, times.length); i++) {
      const timeStr = times[i];
      const hourLabel = timeStr ? timeStr.split('T')[1]?.slice(0, 5) : `${i}:00`;
      hourly.push({
        time: hourLabel,
        temp: temps[i] ?? 0,
        precip: precips[i] ?? 0,
        weatherCode: codes[i] ?? 0,
        weatherInfo: getWeatherInterpretation(codes[i] ?? 0)
      });
    }
  }

  const result = {
    latitude: data.latitude,
    longitude: data.longitude,
    elevation: data.elevation,
    timezone: data.timezone,
    current: {
      temperature: current.temperature_2m,
      temperatureUnit: currentUnits.temperature_2m || '°C',
      apparentTemperature: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      humidityUnit: currentUnits.relative_humidity_2m || '%',
      precipitation: current.precipitation,
      precipitationUnit: currentUnits.precipitation || 'mm',
      windSpeed: current.wind_speed_10m,
      windSpeedUnit: currentUnits.wind_speed_10m || 'km/h',
      weatherCode: current.weather_code,
      time: current.time,
      ...weatherInfo
    },
    hourly
  };

  weatherCache.set(cacheKey, { timestamp: Date.now(), data: result });
  return result;
}
