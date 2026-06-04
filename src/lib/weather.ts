export const OWM_KEY = "6b5281c0a6490ba0bd090f7667b68988";

export interface GeoResult {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

export interface WeatherData {
  temp: number;
  feels_like: number;
  humidity: number;
  pressure: number;
  wind_speed: number;
  description: string;
  icon: string;
  main: string;
  city: string;
  country: string;
}

export interface AqiData {
  aqi: number; // 1-5 (OWM scale)
  components: {
    co: number;
    no2: number;
    o3: number;
    so2: number;
    pm2_5: number;
    pm10: number;
  };
}

export const AQI_LABELS = ["", "Good", "Fair", "Moderate", "Poor", "Very Poor"];
export const AQI_COLORS = [
  "",
  "hsl(var(--aqi-good))",
  "hsl(var(--aqi-fair))",
  "hsl(var(--aqi-moderate))",
  "hsl(var(--aqi-poor))",
  "hsl(var(--aqi-very-poor))",
];

// Country / State / City data via CountriesNow (free, no key)
const CN_BASE = "https://countriesnow.space/api/v0.1";

export async function fetchCountries(): Promise<string[]> {
  const res = await fetch(`${CN_BASE}/countries/positions`);
  const json = await res.json();
  return (json.data as { name: string }[]).map((c) => c.name).sort();
}

export async function fetchStates(country: string): Promise<string[]> {
  const res = await fetch(`${CN_BASE}/countries/states`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ country }),
  });
  const json = await res.json();
  if (!json.data?.states) return [];
  return (json.data.states as { name: string }[]).map((s) => s.name).sort();
}

export async function fetchCities(country: string, state: string): Promise<string[]> {
  const res = await fetch(`${CN_BASE}/countries/state/cities`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ country, state }),
  });
  const json = await res.json();
  if (!Array.isArray(json.data)) return [];
  return (json.data as string[]).sort();
}

export async function geocode(city: string, state: string, country: string): Promise<GeoResult | null> {
  const q = encodeURIComponent(`${city},${state},${country}`);
  const res = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${q}&limit=1&appid=${OWM_KEY}`);
  const json = await res.json();
  if (!json?.length) return null;
  return json[0] as GeoResult;
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OWM_KEY}`
  );
  const j = await res.json();
  return {
    temp: j.main.temp,
    feels_like: j.main.feels_like,
    humidity: j.main.humidity,
    pressure: j.main.pressure,
    wind_speed: j.wind.speed,
    description: j.weather[0].description,
    icon: j.weather[0].icon,
    main: j.weather[0].main,
    city: j.name,
    country: j.sys.country,
  };
}

export async function fetchAqi(lat: number, lon: number): Promise<AqiData> {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${OWM_KEY}`
  );
  const j = await res.json();
  const item = j.list[0];
  return { aqi: item.main.aqi, components: item.components };
}
