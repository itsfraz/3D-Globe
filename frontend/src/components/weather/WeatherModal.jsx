import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CloudRain, MapPin } from 'lucide-react';
import WeatherCard from './WeatherCard';
import { useWeather } from '../../hooks/useWeather';
import { DEFAULT_COORDINATES } from '../../services/weatherService';

export default function WeatherModal({ isOpen, onClose, selectedCountry, countryCoords }) {
  const targetLat = countryCoords ? countryCoords[1] : DEFAULT_COORDINATES.latitude;
  const targetLng = countryCoords ? countryCoords[0] : DEFAULT_COORDINATES.longitude;
  const locationTitle = selectedCountry ? selectedCountry.name : DEFAULT_COORDINATES.label;

  const { weatherData, loading, error, refetch } = useWeather(targetLat, targetLng);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md">
        
        {/* Backdrop click */}
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative z-10 w-full max-w-lg bg-[#0a1120]/95 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-teal-500/10 rounded-xl border border-teal-500/20">
                <CloudRain size={18} className="text-teal-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-1.5">
                  Live Meteorological Hub
                </h3>
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <MapPin size={11} className="text-teal-400" />
                  {locationTitle} ({targetLat.toFixed(2)}°, {targetLng.toFixed(2)}°)
                </span>
              </div>
            </div>

            <button 
              onClick={onClose}
              className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6 flex flex-col gap-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
            <WeatherCard 
              weatherData={weatherData}
              loading={loading}
              error={error}
              locationName={locationTitle}
              onRefresh={refetch}
            />

            <div className="flex items-center justify-between px-2 text-[11px] text-gray-500">
              <span>Powered by Open-Meteo High-Resolution Forecast</span>
              <span>Updated in real-time</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
