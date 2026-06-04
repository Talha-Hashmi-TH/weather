import { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2, Search, Droplets, Wind, Gauge, Thermometer } from "lucide-react";
import { toast } from "sonner";
import {
  AQI_COLORS,
  AQI_LABELS,
  AqiData,
  WeatherData,
  fetchAqi,
  fetchCities,
  fetchCountries,
  fetchStates,
  fetchWeather,
  geocode,
} from "@/lib/weather";

const WeatherApp = () => {
  const [countries, setCountries] = useState<string[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);

  const [country, setCountry] = useState("");
  const [stateName, setStateName] = useState("");
  const [city, setCity] = useState("");

  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [searching, setSearching] = useState(false);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [aqi, setAqi] = useState<AqiData | null>(null);

  useEffect(() => {
    fetchCountries()
      .then(setCountries)
      .catch(() => toast.error("Failed to load countries"));
  }, []);

  useEffect(() => {
    if (!country) return;
    setStateName("");
    setCity("");
    setStates([]);
    setCities([]);
    setLoadingStates(true);
    fetchStates(country)
      .then(setStates)
      .catch(() => toast.error("Failed to load states"))
      .finally(() => setLoadingStates(false));
  }, [country]);

  useEffect(() => {
    if (!country || !stateName) return;
    setCity("");
    setCities([]);
    setLoadingCities(true);
    fetchCities(country, stateName)
      .then(setCities)
      .catch(() => toast.error("Failed to load cities"))
      .finally(() => setLoadingCities(false));
  }, [country, stateName]);

  const handleSearch = async () => {
    if (!city) return;
    setSearching(true);
    setWeather(null);
    setAqi(null);
    try {
      const geo = await geocode(city, stateName, country);
      if (!geo) {
        toast.error("Location not found");
        return;
      }
      const [w, a] = await Promise.all([fetchWeather(geo.lat, geo.lon), fetchAqi(geo.lat, geo.lon)]);
      setWeather(w);
      setAqi(a);
    } catch {
      toast.error("Failed to fetch weather");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Selectors */}
      <div className="glass-card rounded-3xl p-6 md:p-8">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">Country</label>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger className="border-white/30 bg-white/10 text-white backdrop-blur">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {countries.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">State / Region</label>
            <Select value={stateName} onValueChange={setStateName} disabled={!country || loadingStates}>
              <SelectTrigger className="border-white/30 bg-white/10 text-white backdrop-blur">
                <SelectValue placeholder={loadingStates ? "Loading…" : "Select state"} />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {states.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">City</label>
            <Select value={city} onValueChange={setCity} disabled={!stateName || loadingCities}>
              <SelectTrigger className="border-white/30 bg-white/10 text-white backdrop-blur">
                <SelectValue placeholder={loadingCities ? "Loading…" : "Select city"} />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {cities.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={handleSearch}
          disabled={!city || searching}
          className="mt-6 w-full bg-white text-slate-900 hover:bg-white/90 md:w-auto"
          size="lg"
        >
          {searching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
          Get Weather
        </Button>
      </div>

      {/* Results */}
      {weather && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Weather */}
          <div className="glass-card rounded-3xl p-8 text-white">
            <div className="mb-2 text-sm uppercase tracking-wider text-white/70">
              {city}, {stateName}
            </div>
            <div className="text-glow mb-6 font-[Space_Grotesk] text-2xl font-bold">
              {weather.city}, {weather.country}
            </div>

            <div className="mb-6 flex items-center gap-4">
              <img
                src={`https://openweathermap.org/img/wn/${weather.icon}@4x.png`}
                alt={weather.description}
                className="h-28 w-28 drop-shadow-2xl"
              />
              <div>
                <div className="text-glow font-[Space_Grotesk] text-6xl font-bold">
                  {Math.round(weather.temp)}°
                </div>
                <div className="capitalize text-white/80">{weather.description}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Stat icon={<Thermometer className="h-4 w-4" />} label="Feels like" value={`${Math.round(weather.feels_like)}°C`} />
              <Stat icon={<Droplets className="h-4 w-4" />} label="Humidity" value={`${weather.humidity}%`} />
              <Stat icon={<Wind className="h-4 w-4" />} label="Wind" value={`${weather.wind_speed} m/s`} />
              <Stat icon={<Gauge className="h-4 w-4" />} label="Pressure" value={`${weather.pressure} hPa`} />
            </div>
          </div>

          {/* AQI */}
          {aqi && (
            <div className="glass-card rounded-3xl p-8 text-white">
              <div className="mb-2 text-sm uppercase tracking-wider text-white/70">Air Quality Index</div>
              <div className="mb-6 flex items-baseline gap-3">
                <div
                  className="text-glow font-[Space_Grotesk] text-7xl font-bold"
                  style={{ color: AQI_COLORS[aqi.aqi] }}
                >
                  {aqi.aqi}
                </div>
                <div className="text-2xl font-semibold">{AQI_LABELS[aqi.aqi]}</div>
              </div>

              <div className="mb-4 h-3 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(aqi.aqi / 5) * 100}%`,
                    background: AQI_COLORS[aqi.aqi],
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <Pollutant name="PM2.5" value={aqi.components.pm2_5} unit="µg/m³" />
                <Pollutant name="PM10" value={aqi.components.pm10} unit="µg/m³" />
                <Pollutant name="O₃" value={aqi.components.o3} unit="µg/m³" />
                <Pollutant name="NO₂" value={aqi.components.no2} unit="µg/m³" />
                <Pollutant name="SO₂" value={aqi.components.so2} unit="µg/m³" />
                <Pollutant name="CO" value={aqi.components.co} unit="µg/m³" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const Stat = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
    <div className="mb-1 flex items-center gap-2 text-xs text-white/70">
      {icon} {label}
    </div>
    <div className="text-lg font-semibold">{value}</div>
  </div>
);

const Pollutant = ({ name, value, unit }: { name: string; value: number; unit: string }) => (
  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
    <span className="text-white/70">{name}</span>
    <span className="font-medium">
      {value.toFixed(1)} <span className="text-xs text-white/50">{unit}</span>
    </span>
  </div>
);

export default WeatherApp;
