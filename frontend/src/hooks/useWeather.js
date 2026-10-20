import { useState, useEffect } from 'react';
import { fetchWeather, DEFAULT_COORDINATES } from '../services/weatherService';

export function useWeather(lat = DEFAULT_COORDINATES.latitude, lng = DEFAULT_COORDINATES.longitude) {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      if (lat === null || lat === undefined || lng === null || lng === undefined || isNaN(lat) || isNaN(lng)) {
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await fetchWeather(lat, lng);
        if (!isCancelled) {
          setWeatherData(data);
        }
      } catch (err) {
        if (!isCancelled) {
          console.error("Failed to load weather data:", err);
          setError(err.message || "Failed to load weather");
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      isCancelled = true;
    };
  }, [lat, lng]);

  const refetch = () => {
    if (lat !== null && lng !== null) {
      setLoading(true);
      fetchWeather(lat, lng)
        .then(setWeatherData)
        .catch(err => setError(err.message))
        .finally(() => setLoading(false));
    }
  };

  return { weatherData, loading, error, refetch };
}
