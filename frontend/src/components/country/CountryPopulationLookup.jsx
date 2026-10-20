import React, { useState, useEffect } from 'react';
import { Search, Loader2, Users, Building2, MapPin, AlertCircle, X, Sparkles, Globe, ArrowRight } from 'lucide-react';
import { fetchCountryByName } from '../../services/restCountriesService';

const SUGGESTIONS = ["Canada", "Japan", "Nigeria", "Brazil", "Germany", "India"];

export default function CountryPopulationLookup({ onSelectCountry, initialCountry = "" }) {
  const [searchTerm, setSearchTerm] = useState(initialCountry);
  const [countryData, setCountryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Perform search
  const handleSearch = async (nameToSearch = searchTerm) => {
    const trimmed = nameToSearch.trim();
    if (!trimmed) {
      setError("Please enter a country name.");
      setCountryData(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await fetchCountryByName(trimmed);
      setCountryData(data);
    } catch (err) {
      setError(err.message || "Country not found. Please try again.");
      setCountryData(null);
    } finally {
      setLoading(false);
    }
  };

  // Submit via form/Enter
  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch();
  };

  // Quick suggestion click
  const handleSuggestionClick = (name) => {
    setSearchTerm(name);
    handleSearch(name);
  };

  // Auto-search initialCountry if passed
  useEffect(() => {
    if (initialCountry) {
      setSearchTerm(initialCountry);
      handleSearch(initialCountry);
    }
  }, [initialCountry]);

  return (
    <div className="w-full flex flex-col gap-4 font-sans text-white">
      
      {/* Search Input Box & Submit Button */}
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </div>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Search country (e.g. Canada, Japan, Nigeria)..."
            className="w-full bg-[#0d1322] border border-white/10 focus:border-teal-400/60 focus:ring-2 focus:ring-teal-400/20 rounded-2xl pl-10 pr-10 py-3 text-sm text-white placeholder-gray-400 transition-all shadow-inner outline-none"
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setCountryData(null);
                setError(null);
              }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !searchTerm.trim()}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(45,212,191,0.25)] disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Searching</span>
            </>
          ) : (
            <span>Search</span>
          )}
        </button>
      </form>

      {/* Quick Suggestions Chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold mr-1 flex items-center gap-1">
          <Sparkles size={11} className="text-teal-400" />
          Quick:
        </span>
        {SUGGESTIONS.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => handleSuggestionClick(name)}
            className="text-xs px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-teal-300 border border-white/5 hover:border-teal-500/30 transition-all"
          >
            {name}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="p-8 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col items-center justify-center gap-3 backdrop-blur-xl animate-pulse">
          <div className="w-12 h-12 rounded-full border border-teal-400/30 bg-teal-500/10 flex items-center justify-center shadow-lg">
            <Loader2 size={24} className="text-teal-400 animate-spin" />
          </div>
          <span className="text-xs font-semibold text-gray-300">
            Querying REST Countries API (v3.1)...
          </span>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 backdrop-blur-xl">
          <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-red-300">{error}</span>
            <span className="text-xs text-gray-400">
              Check spelling or try common sovereign names like "Canada", "Japan", or "Nigeria".
            </span>
          </div>
        </div>
      )}

      {/* Clean Display Card for Country & Population */}
      {countryData && !loading && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-transparent border border-white/10 p-6 flex flex-col gap-5 backdrop-blur-2xl shadow-2xl">
          
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-52 h-52 bg-teal-500/10 blur-[70px] rounded-full pointer-events-none" />

          {/* Top Section: Flag, Common Name, Official Name */}
          <div className="flex items-center gap-4 relative z-10">
            {countryData.flagUrl ? (
              <div className="relative shrink-0">
                <div className="absolute inset-0 bg-white/20 blur-md rounded-xl" />
                <img
                  src={countryData.flagUrl}
                  alt={countryData.flagAlt}
                  className="w-20 h-14 object-cover rounded-xl border border-white/20 shadow-xl relative z-10"
                />
              </div>
            ) : (
              <div className="w-20 h-14 rounded-xl bg-white/10 flex items-center justify-center text-gray-400 border border-white/10 shrink-0">
                <Globe size={24} />
              </div>
            )}

            <div className="flex flex-col overflow-hidden">
              <div className="flex items-center gap-2">
                <h3 className="text-2xl font-black text-white tracking-tight truncate">
                  {countryData.commonName}
                </h3>
                {countryData.cca2 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                    {countryData.cca2}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 font-medium truncate" title={countryData.officialName}>
                {countryData.officialName}
              </p>
            </div>
          </div>

          {/* Key Metrics: Population & Capital */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
            
            {/* Population Metric Card */}
            <div className="p-4 rounded-2xl bg-teal-500/10 border border-teal-500/25 flex flex-col gap-1.5 shadow-[0_0_20px_rgba(45,212,191,0.06)]">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-teal-300 uppercase tracking-wider">
                <Users size={14} className="text-teal-400" />
                <span>Total Population</span>
              </div>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {countryData.formattedPopulation}
                </span>
                <span className="text-xs font-semibold text-teal-400/80">people</span>
              </div>
            </div>

            {/* Capital City Metric Card */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                <Building2 size={14} className="text-indigo-400" />
                <span>Capital City</span>
              </div>
              <span className="text-lg sm:text-xl font-bold text-white tracking-tight mt-1 truncate" title={countryData.capital}>
                {countryData.capital}
              </span>
            </div>

          </div>

          {/* Region / Subregion Information */}
          <div className="flex items-center justify-between px-1 text-xs text-gray-400 relative z-10">
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-teal-400" />
              <span>{countryData.region} &bull; {countryData.subregion}</span>
            </span>

            {onSelectCountry && (
              <button
                type="button"
                onClick={() => onSelectCountry(countryData.commonName)}
                className="flex items-center gap-1 text-teal-400 hover:text-teal-300 font-bold transition-colors group"
              >
                <span>View on Globe</span>
                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
