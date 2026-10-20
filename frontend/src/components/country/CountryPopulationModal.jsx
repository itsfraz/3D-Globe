import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users } from 'lucide-react';
import CountryPopulationLookup from './CountryPopulationLookup';

export default function CountryPopulationModal({ isOpen, onClose, onSelectCountryOnGlobe }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md">
        
        {/* Click outside backdrop */}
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
                <Users size={18} className="text-teal-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-wide">
                  REST Countries Population Finder
                </h3>
                <span className="text-xs text-gray-400">
                  Real-time demographic statistics & sovereign data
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

          {/* Body */}
          <div className="p-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
            <CountryPopulationLookup
              onSelectCountry={(countryName) => {
                if (onSelectCountryOnGlobe) {
                  onSelectCountryOnGlobe(countryName);
                  onClose();
                }
              }}
            />
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
