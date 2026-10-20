import { useState, useEffect } from 'react';
import { feature } from 'topojson-client';
import iso3166 from 'iso-3166-1';
import { geoCentroid } from 'd3-geo';

// Cache to prevent refetching
let cachedMledozeDb = null;
let cachedCountriesData = null;

export function useGlobeData() {
  const [countriesData, setCountriesData] = useState(() => cachedCountriesData || []);
  const [isDataLoaded, setIsDataLoaded] = useState(() => !!cachedCountriesData);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const module = await import('world-atlas/countries-110m.json');
        const countriesTopoJson = module.default || module;
        const geoJson = feature(countriesTopoJson, countriesTopoJson.objects.countries);
        
        // Fetch extended data safely (non-blocking fallback)
        if (!cachedMledozeDb) {
          try {
            const fallbackRes = await fetch(`https://cdn.jsdelivr.net/gh/mledoze/countries@master/dist/countries.json`);
            if (fallbackRes.ok) {
              cachedMledozeDb = await fallbackRes.json();
            }
          } catch (networkErr) {
            console.warn("Could not fetch extended country data from CDN, continuing with basic GeoJSON:", networkErr);
          }
        }

        if (cachedCountriesData) {
          setCountriesData(cachedCountriesData);
          setIsDataLoaded(true);
          return;
        }

        const mappedData = geoJson.features.map(f => {
          let iso_a2 = null;
          let extendedData = null;

          if (f.id) {
            const countryData = iso3166.whereNumeric(f.id.toString().padStart(3, '0'));
            if (countryData) {
              iso_a2 = countryData.alpha2;
              
              if (cachedMledozeDb) {
                extendedData = cachedMledozeDb.find(c => c.cca2 === iso_a2);
              }
            }
          }

          let centroid = null;
          try {
            const c = geoCentroid(f);
            if (!isNaN(c[0]) && !isNaN(c[1])) centroid = c;
          } catch {
            centroid = null;
          }
          
          return {
            ...f,
            properties: { 
              ...f.properties, 
              iso_a2,
              population: extendedData?.population || null,
              area: extendedData?.area || null,
              region: extendedData?.region || null,
              centroid,
              lat: centroid ? centroid[1] : null,
              lng: centroid ? centroid[0] : null
            }
          };
        }).filter(f => f.properties && f.properties.name);

        cachedCountriesData = mappedData;
        setCountriesData(mappedData);
        setIsDataLoaded(true);
      } catch (err) {
        console.error("Failed to load country data", err);
        setError(err);
      }
    }
    loadData();
  }, []);

  return { countriesData, isDataLoaded, error };
}
