import React from 'react';
import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  Snowflake, 
  Wind, 
  Droplets, 
  RefreshCw,
  Umbrella
} from 'lucide-react';

function getWeatherIcon(iconName, size = 20, className = "") {
  switch (iconName) {
    case 'sun':
      return <Sun size={size} className={`text-amber-400 ${className}`} />;
    case 'cloud-sun':
      return <CloudSun size={size} className={`text-sky-300 ${className}`} />;
    case 'cloud':
      return <Cloud size={size} className={`text-slate-300 ${className}`} />;
    case 'cloud-fog':
      return <CloudFog size={size} className={`text-zinc-300 ${className}`} />;
    case 'cloud-drizzle':
      return <CloudDrizzle size={size} className={`text-teal-300 ${className}`} />;
    case 'cloud-rain':
      return <CloudRain size={size} className={`text-blue-400 ${className}`} />;
    case 'cloud-snow':
      return <CloudSnow size={size} className={`text-cyan-200 ${className}`} />;
    case 'snowflake':
      return <Snowflake size={size} className={`text-cyan-200 ${className}`} />;
    case 'cloud-lightning':
      return <CloudLightning size={size} className={`text-purple-400 ${className}`} />;
    default:
      return <Sun size={size} className={`text-amber-400 ${className}`} />;
  }
}

export default function WeatherCard({ weatherData, loading, error, locationName = "Current Location", onRefresh }) {
  if (loading) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col gap-4 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-4 bg-white/20 rounded w-28" />
          <div className="h-6 bg-white/20 rounded-full w-20" />
        </div>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/10 rounded-2xl" />
          <div className="flex flex-col gap-2">
            <div className="h-8 bg-white/20 rounded w-24" />
            <div className="h-3 bg-white/20 rounded w-32" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="h-14 bg-white/10 rounded-xl" />
          <div className="h-14 bg-white/10 rounded-xl" />
          <div className="h-14 bg-white/10 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !weatherData) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Live Weather</span>
          {onRefresh && (
            <button onClick={onRefresh} className="p-1 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
              <RefreshCw size={14} />
            </button>
          )}
        </div>
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-300">
          {error || "Weather data currently unavailable"}
        </div>
      </div>
    );
  }

  const { current, hourly = [] } = weatherData;

  return (
    <div className="bg-gradient-to-br from-white/[0.06] via-white/[0.02] to-transparent border border-white/10 rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden backdrop-blur-xl shadow-lg">
      
      {/* Background Accent Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/10 blur-[60px] rounded-full pointer-events-none" />

      {/* Card Header */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex flex-col">
          <span className="text-[10px] text-teal-400 font-bold uppercase tracking-widest">
            Open-Meteo Live Forecast
          </span>
          <span className="text-sm font-bold text-white tracking-tight truncate max-w-[200px]" title={locationName}>
            {locationName}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-teal-300 border border-white/10">
            {current.badge}
          </span>
          {onRefresh && (
            <button 
              onClick={onRefresh} 
              title="Refresh weather"
              className="p-1.5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"
            >
              <RefreshCw size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Main Temperature & Condition */}
      <div className="flex items-center justify-between relative z-10 py-1">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner">
            {getWeatherIcon(current.icon, 30)}
          </div>
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {Math.round(current.temperature)}
              </span>
              <span className="text-teal-400 font-semibold text-lg">{current.temperatureUnit}</span>
            </div>
            <span className="text-xs font-medium text-gray-300">
              {current.description}
            </span>
          </div>
        </div>

        {/* Feels Like Pill */}
        <div className="flex flex-col items-end text-right">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Feels Like</span>
          <span className="text-base font-bold text-gray-200">
            {Math.round(current.apparentTemperature)}{current.temperatureUnit}
          </span>
        </div>
      </div>

      {/* Weather Metrics Grid */}
      <div className="grid grid-cols-3 gap-2 relative z-10">
        <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 flex flex-col gap-1 items-center justify-center text-center">
          <div className="flex items-center gap-1 text-[10px] text-blue-300 font-bold uppercase tracking-wider">
            <Droplets size={12} />
            <span>Humidity</span>
          </div>
          <span className="text-sm font-bold text-white">
            {current.humidity}{current.humidityUnit}
          </span>
        </div>

        <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 flex flex-col gap-1 items-center justify-center text-center">
          <div className="flex items-center gap-1 text-[10px] text-teal-300 font-bold uppercase tracking-wider">
            <Wind size={12} />
            <span>Wind</span>
          </div>
          <span className="text-sm font-bold text-white">
            {current.windSpeed} <span className="text-[10px] font-normal text-gray-400">{current.windSpeedUnit}</span>
          </span>
        </div>

        <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 flex flex-col gap-1 items-center justify-center text-center">
          <div className="flex items-center gap-1 text-[10px] text-sky-300 font-bold uppercase tracking-wider">
            <Umbrella size={12} />
            <span>Rain</span>
          </div>
          <span className="text-sm font-bold text-white">
            {current.precipitation} <span className="text-[10px] font-normal text-gray-400">{current.precipitationUnit}</span>
          </span>
        </div>
      </div>

      {/* Hourly Forecast Horizontal Strip */}
      {hourly.length > 0 && (
        <div className="flex flex-col gap-2 relative z-10 pt-1 border-t border-white/5">
          <div className="flex items-center justify-between text-[10px] text-gray-400 uppercase font-semibold tracking-wider">
            <span>Hourly Forecast</span>
            <span>24h Trend</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {hourly.slice(0, 12).map((item, idx) => (
              <div 
                key={idx}
                className="flex flex-col items-center gap-1.5 min-w-[54px] py-2 px-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 transition-all shrink-0"
              >
                <span className="text-[10px] text-gray-400 font-medium">{item.time}</span>
                <div className="my-0.5">
                  {getWeatherIcon(item.weatherInfo.icon, 16)}
                </div>
                <span className="text-xs font-bold text-white">{Math.round(item.temp)}°</span>
                {item.precip > 0 && (
                  <span className="text-[9px] text-sky-400 font-medium">
                    {item.precip}%
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
