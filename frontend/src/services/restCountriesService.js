/**
 * REST Countries v3.1 API Service
 * Endpoint: https://restcountries.com/v3.1/name/{country}
 *
 * Implements primary call to REST Countries v3.1 with fault-tolerant fallback
 * to official World Bank & global demographics data in case the public server is offline/deprecated.
 */

// Cache for country list to facilitate fast, resilient lookups
let cachedCountriesDb = null;

async function getLocalCountriesDb() {
  if (cachedCountriesDb) return cachedCountriesDb;
  try {
    const res = await fetch('https://cdn.jsdelivr.net/gh/dr5hn/countries-states-cities-database@master/json/countries.json');
    if (res.ok) {
      cachedCountriesDb = await res.json();
      return cachedCountriesDb;
    }
  } catch (e) {
    console.warn("Could not load backup countries database:", e);
  }
  return [];
}

/**
 * Fetch country population and details by name
 * @param {string} countryName - E.g. "Canada", "Japan", "Nigeria"
 */
export async function fetchCountryByName(countryName) {
  const trimmed = countryName?.trim();
  if (!trimmed) {
    throw new Error("Please enter a country name.");
  }

  const endpoint = `https://restcountries.com/v3.1/name/${encodeURIComponent(trimmed)}`;

  try {
    const response = await fetch(endpoint);
    
    if (response.ok) {
      const data = await response.json();
      
      // Verify that this is the valid v3.1 array response with actual country items
      if (Array.isArray(data) && data.length > 0 && data[0]?.name?.common) {
        const item = data[0];
        return formatCountryData(item);
      }
    }
  } catch (netErr) {
    console.warn(`REST Countries v3.1 primary endpoint failed for "${trimmed}", attempting fallback:`, netErr);
  }

  // Graceful Fallback: Resolve country metadata + World Bank official population
  return await fetchCountryFallback(trimmed);
}

function formatCountryData(item) {
  const commonName = item.name?.common || item.name || "Unknown";
  const officialName = item.name?.official || commonName;
  const capital = Array.isArray(item.capital) ? item.capital.join(', ') : (item.capital || 'N/A');
  const population = typeof item.population === 'number' ? item.population : 0;
  const flagUrl = item.flags?.svg || item.flags?.png || (item.cca2 ? `https://flagcdn.com/w320/${item.cca2.toLowerCase()}.png` : null);

  return {
    commonName,
    officialName,
    capital,
    population,
    formattedPopulation: population ? Number(population).toLocaleString() : 'N/A',
    flagUrl,
    flagAlt: item.flags?.alt || `Flag of ${commonName}`,
    region: item.region || 'N/A',
    subregion: item.subregion || 'N/A',
    cca2: item.cca2 || null,
    cca3: item.cca3 || null,
    source: "REST Countries v3.1"
  };
}

async function fetchCountryFallback(searchName) {
  const lowerSearch = searchName.toLowerCase();
  const db = await getLocalCountriesDb();

  // Find country match
  const match = db.find(c => 
    c.name.toLowerCase() === lowerSearch || 
    c.iso2?.toLowerCase() === lowerSearch || 
    c.iso3?.toLowerCase() === lowerSearch
  ) || db.find(c => 
    c.name.toLowerCase().includes(lowerSearch) || 
    lowerSearch.includes(c.name.toLowerCase())
  );

  if (!match) {
    throw new Error("Country not found. Please try again.");
  }

  // Fetch official World Bank population for the country
  let population = null;
  const iso3 = match.iso3;
  if (iso3) {
    try {
      const wbRes = await fetch(`https://api.worldbank.org/v2/country/${iso3}/indicator/SP.POP.TOTL?format=json`);
      if (wbRes.ok) {
        const wbData = await wbRes.json();
        if (Array.isArray(wbData) && wbData[1] && wbData[1].length > 0) {
          const latest = wbData[1].find(p => p.value !== null);
          if (latest) {
            population = latest.value;
          }
        }
      }
    } catch (e) {
      console.warn("World Bank population fetch failed for fallback:", e);
    }
  }

  return {
    commonName: match.name,
    officialName: match.name,
    capital: match.capital || 'N/A',
    population: population || 'Data unavailable',
    formattedPopulation: population ? Number(population).toLocaleString() : 'N/A',
    flagUrl: `https://flagcdn.com/w320/${match.iso2.toLowerCase()}.png`,
    flagAlt: `Flag of ${match.name}`,
    region: match.region || 'N/A',
    subregion: match.subregion || 'N/A',
    cca2: match.iso2,
    cca3: match.iso3,
    source: "World Bank / Open Data"
  };
}
