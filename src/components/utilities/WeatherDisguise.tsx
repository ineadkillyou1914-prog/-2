import React, { useCallback, useEffect, useState } from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Compass,
  Droplets,
  Gauge,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from "lucide-react";
import { WeatherPayload } from "../../types/app";
import { isFourDigitUnlockCandidate } from "../../utils/stealthUnlock";

interface WeatherDisguiseProps {
  onAttemptUnlock: (input: string) => boolean;
}

interface GeoResultItem {
  id: number;
  name: string;
  admin1: string;
  country: string;
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
}

const PRESET_CITIES: Array<{ name: string; lat: number; lon: number }> = [
  { name: "الرياض", lat: 24.7136, lon: 46.6753 },
  { name: "جدة", lat: 21.4858, lon: 39.1925 },
  { name: "دبي", lat: 25.2048, lon: 55.2708 },
  { name: "القاهرة", lat: 30.0444, lon: 31.2357 },
  { name: "عمّان", lat: 31.9539, lon: 35.9106 },
  { name: "لندن", lat: 51.5072, lon: -0.1276 },
];

function describeWmoCode(code: number): {
  label: string;
  icon: React.FC<{ className?: string }>;
  tone: string;
} {
  if (code === 0) return { label: "سماء صافية", icon: Sun, tone: "text-amber-500" };
  if (code === 1 || code === 2)
    return { label: "غائم جزئياً", icon: CloudSun, tone: "text-sky-500" };
  if (code === 3) return { label: "غائم كلياً", icon: Cloud, tone: "text-slate-400" };
  if (code === 45 || code === 48)
    return { label: "ضباب / شبورة", icon: CloudFog, tone: "text-slate-400" };
  if (code >= 51 && code <= 57)
    return { label: "رذاذ خفيف", icon: CloudDrizzle, tone: "text-sky-400" };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82))
    return { label: "أمطار", icon: CloudRain, tone: "text-blue-500" };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return { label: "ثلوج", icon: CloudSnow, tone: "text-cyan-400" };
  if (code >= 95)
    return { label: "عواصف رعدية", icon: CloudLightning, tone: "text-indigo-500" };
  return { label: "متقلب", icon: CloudSun, tone: "text-sky-500" };
}

function compassDirectionAr(deg: number): string {
  const dirs = [
    "شمال",
    "شمال شرق",
    "شرق",
    "جنوب شرق",
    "جنوب",
    "جنوب غرب",
    "غرب",
    "شمال غرب",
  ];
  const idx = Math.round(((deg % 360) / 45)) % 8;
  return dirs[idx];
}

function formatArabicDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return dt.toLocaleDateString("ar-SA", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

const STORAGE_WEATHER_LOC = "zill_weather_coords_v1";

export const WeatherDisguise: React.FC<WeatherDisguiseProps> = ({
  onAttemptUnlock,
}) => {
  const [coords, setCoords] = useState<{ lat: number; lon: number; label?: string }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_WEATHER_LOC);
      if (saved) return JSON.parse(saved);
    } catch {}
    return { lat: 24.7136, lon: 46.6753, label: "الرياض، المملكة العربية السعودية" };
  });

  const [weather, setWeather] = useState<WeatherPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [geoResults, setGeoResults] = useState<GeoResultItem[]>([]);
  const [searchingGeo, setSearchingGeo] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);

  const [forecastTab, setForecastTab] = useState<"upcoming" | "past" | "hourly">(
    "upcoming"
  );

  // Unit converters below weather
  const [meters, setMeters] = useState("1000");
  const [celsius, setCelsius] = useState("24");
  const [kph, setKph] = useState("20");

  const loadWeather = useCallback(
    async (lat: number, lon: number, label?: string) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          lat: String(lat),
          lon: String(lon),
        });
        if (label) params.set("label", label);
        const res = await fetch(`/api/weather?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "تعذر جلب بيانات الطقس.");
        }
        const payload = data as WeatherPayload;
        setWeather(payload);
        if (payload.current) {
          setCelsius(String(Math.round(payload.current.temperature)));
          setKph(String(Math.round(payload.current.windSpeed)));
        }
        try {
          localStorage.setItem(
            STORAGE_WEATHER_LOC,
            JSON.stringify({ lat: payload.location.latitude, lon: payload.location.longitude, label: payload.location.name })
          );
        } catch {}
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "تعذر الاتصال بخدمة الطقس.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadWeather(coords.lat, coords.lon, coords.label);
  }, [coords.lat, coords.lon, coords.label, loadWeather]);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) return;

    // Only attempt unlock when user submits 4 digits only
    if (isFourDigitUnlockCandidate(q) && onAttemptUnlock(q)) {
      return;
    }

    setSearchingGeo(true);
    setError(null);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل البحث عن الموقع.");
      setGeoResults(data.results ?? []);
      if ((data.results ?? []).length === 0) {
        setError(`لم يتم العثور على مدينة مطابقة لـ "${q}".`);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "تعذر البحث عن المدينة.");
    } finally {
      setSearchingGeo(false);
    }
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setError("المتصفح لا يدعم تحديد الموقع الجغرافي (GPS).");
      return;
    }
    setLocatingGps(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingGps(false);
        setGeoResults([]);
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lon: Number(pos.coords.longitude.toFixed(5)),
        });
      },
      (geoErr) => {
        setLocatingGps(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError("تم رفض إذن الوصول للموقع. يمكنك البحث عن اسم مدينتك يدوياً.");
        } else {
          setError("تعذر تحديد موقعك الدقيق حالياً. جرّب البحث باسم المدينة.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const currentMeta = weather?.current
    ? describeWmoCode(weather.current.weatherCode)
    : describeWmoCode(0);
  const CurrentIcon = currentMeta.icon;

  const numericMeters = parseFloat(meters) || 0;
  const numericCelsius = parseFloat(celsius) || 0;
  const numericKph = parseFloat(kph) || 0;

  return (
    <div className="w-full max-w-5xl mx-auto rounded-3xl bg-white dark:bg-[#11151E] border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-7 space-y-6">
      {/* Header & Geolocation Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/10 flex items-center justify-center shrink-0">
            <CurrentIcon className={`w-6 h-6 ${currentMeta.tone}`} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
                {weather?.location.name ?? "الأرصاد الجوية والقياسات"}
              </h1>
              {weather?.location && (
                <span className="text-[11px] font-mono-tabular text-slate-400">
                  {weather.location.latitude.toFixed(4)}°N,{" "}
                  {weather.location.longitude.toFixed(4)}°E · ارتفاع{" "}
                  {Math.round(weather.location.elevation)}م
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {weather?.current
                ? `${currentMeta.label} · المنطقة الزمنية ${weather.location.timezone} · تحديث ${weather.current.time.replace("T", " ")}`
                : "جلب بيانات الطقس الحية من Open-Meteo..."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="ابحث عن مدينة أو دولة..."
              className={`w-full pr-9 ${
                isFourDigitUnlockCandidate(searchInput) ? "pl-16" : "pl-3"
              } py-2.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-900 border border-transparent focus:border-sky-500/50 focus:outline-none`}
            />
            {isFourDigitUnlockCandidate(searchInput) && (
              <button
                type="submit"
                className="absolute left-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold transition-colors"
              >
                التالي
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={handleUseGps}
            disabled={locatingGps}
            className="min-h-[38px] px-3 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>{locatingGps ? "جاري التحديد..." : "موقعي (GPS)"}</span>
          </button>

          <button
            type="button"
            onClick={() => loadWeather(coords.lat, coords.lon, coords.label)}
            aria-label="تحديث البيانات"
            className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Quick City Selector + Geocode Search Results */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-[11px] text-slate-400 shrink-0">مدن سريعة:</span>
          {PRESET_CITIES.map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => {
                setGeoResults([]);
                setCoords({ lat: city.lat, lon: city.lon, label: city.name });
              }}
              className="px-2.5 py-1 rounded-lg text-xs bg-slate-100 dark:bg-slate-900 hover:bg-sky-500/10 hover:text-sky-500 text-slate-600 dark:text-slate-300 shrink-0 transition-colors"
            >
              {city.name}
            </button>
          ))}
        </div>

        {searchingGeo && (
          <div className="text-xs text-slate-400">جاري البحث عن الإحداثيات...</div>
        )}

        {geoResults.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
            {geoResults.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  const fullLabel = [item.name, item.admin1, item.country]
                    .filter(Boolean)
                    .join("، ");
                  setGeoResults([]);
                  setSearchInput("");
                  setCoords({
                    lat: item.latitude,
                    lon: item.longitude,
                    label: fullLabel,
                  });
                }}
                className="p-2.5 rounded-xl bg-white dark:bg-[#151B28] border border-slate-200/80 dark:border-slate-800 hover:border-sky-500 text-right transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                  <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span className="truncate">{item.name}</span>
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">
                  {[item.admin1, item.country].filter(Boolean).join(" · ")}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs">
          {error}
        </div>
      )}

      {/* Current Weather Summary Cards */}
      {weather?.current ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
              <div className="text-xs text-slate-400">الحرارة الحالية</div>
              <div className="text-3xl font-mono-tabular font-semibold mt-1 text-slate-900 dark:text-white">
                {weather.current.temperature.toFixed(1)}°C
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono-tabular">
                المحسوسة {weather.current.apparentTemperature.toFixed(1)}°C
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Wind className="w-3.5 h-3.5 text-sky-500" />
                <span>الرياح والاتجاه</span>
              </div>
              <div className="text-2xl font-mono-tabular font-semibold mt-1">
                {weather.current.windSpeed.toFixed(1)}{" "}
                <span className="text-xs font-normal text-slate-400">كم/س</span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-1">
                <Compass className="w-3 h-3" />
                <span>{compassDirectionAr(weather.current.windDirection)}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Droplets className="w-3.5 h-3.5 text-blue-500" />
                <span>الرطوبة والهطول</span>
              </div>
              <div className="text-2xl font-mono-tabular font-semibold mt-1">
                {weather.current.humidity}%
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono-tabular">
                هطول حالي: {weather.current.precipitation} مم · غيوم{" "}
                {weather.current.cloudCover}%
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
              <div className="text-xs text-slate-400">الضغط والشمس</div>
              <div className="text-2xl font-mono-tabular font-semibold mt-1">
                {Math.round(weather.current.pressure)}{" "}
                <span className="text-xs font-normal text-slate-400">hPa</span>
              </div>
              {weather.today && (
                <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1 font-mono-tabular">
                  <span className="flex items-center gap-0.5">
                    <Sunrise className="w-3 h-3 text-amber-500" />
                    {weather.today.sunrise.slice(11, 16)}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <Sunset className="w-3 h-3 text-orange-500" />
                    {weather.today.sunset.slice(11, 16)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 3-Tab Forecast & History (Next 7 Days / Past 7 Days / 24h) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                {[
                  { id: "upcoming", label: "الأسبوع القادم (7 أيام)" },
                  { id: "past", label: "الأسبوع الفائت (سجل 7 أيام)" },
                  { id: "hourly", label: "توقعات 24 ساعة" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setForecastTab(tab.id as typeof forecastTab)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors ${
                      forecastTab === tab.id
                        ? "bg-white dark:bg-[#1A2130] text-sky-600 dark:text-sky-400 shadow-sm"
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-slate-400 font-mono-tabular">
                UV أقصى اليوم: {weather.today?.uvIndexMax.toFixed(1) ?? "0"}
              </span>
            </div>

            {forecastTab === "upcoming" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {weather.upcomingWeek.map((day, idx) => {
                  const meta = describeWmoCode(day.weatherCode);
                  const DayIcon = meta.icon;
                  return (
                    <div
                      key={day.date}
                      className={`p-3.5 rounded-2xl border ${
                        idx === 0
                          ? "bg-sky-500/5 border-sky-500/30"
                          : "bg-slate-50/70 dark:bg-slate-900/50 border-slate-200/70 dark:border-slate-800"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">
                          {idx === 0 ? "اليوم" : formatArabicDateLabel(day.date)}
                        </span>
                        <DayIcon className={`w-4 h-4 ${meta.tone}`} />
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{meta.label}</div>
                      <div className="flex items-baseline justify-between mt-3 font-mono-tabular">
                        <span className="text-base font-bold text-slate-900 dark:text-white">
                          {Math.round(day.tempMax)}°
                        </span>
                        <span className="text-xs text-slate-400">
                          الصغرى {Math.round(day.tempMin)}°
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono-tabular mt-1.5 flex justify-between">
                        <span>أمطار {day.precipitationProbMax}%</span>
                        <span>رياح {Math.round(day.windSpeedMax)} كم/س</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {forecastTab === "past" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {weather.pastWeek.map((day) => {
                  const meta = describeWmoCode(day.weatherCode);
                  const DayIcon = meta.icon;
                  return (
                    <div
                      key={day.date}
                      className="p-3.5 rounded-2xl border bg-slate-50/70 dark:bg-slate-900/50 border-slate-200/70 dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">
                          {formatArabicDateLabel(day.date)}
                        </span>
                        <DayIcon className={`w-4 h-4 ${meta.tone}`} />
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{meta.label}</div>
                      <div className="flex items-baseline justify-between mt-3 font-mono-tabular">
                        <span className="text-base font-bold text-slate-900 dark:text-white">
                          {Math.round(day.tempMax)}°
                        </span>
                        <span className="text-xs text-slate-400">
                          الصغرى {Math.round(day.tempMin)}°
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono-tabular mt-1.5 flex justify-between">
                        <span>هطول {day.precipitationSum.toFixed(1)} مم</span>
                        <span>رياح {Math.round(day.windSpeedMax)} كم/س</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {forecastTab === "hourly" && (
              <div className="flex gap-2.5 overflow-x-auto pb-2">
                {weather.hourlyNext24.map((hr) => {
                  const meta = describeWmoCode(hr.weatherCode);
                  const HrIcon = meta.icon;
                  return (
                    <div
                      key={hr.time}
                      className="min-w-[92px] p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 flex flex-col items-center gap-1.5 shrink-0"
                    >
                      <span className="text-[11px] font-mono-tabular text-slate-400">
                        {hr.time.slice(11, 16)}
                      </span>
                      <HrIcon className={`w-4 h-4 ${meta.tone}`} />
                      <span className="text-sm font-mono-tabular font-semibold">
                        {Math.round(hr.temperature)}°C
                      </span>
                      <span className="text-[10px] font-mono-tabular text-sky-500">
                        {hr.precipitationProb}% مطر
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        loading && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((k) => (
              <div
                key={k}
                className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse"
              />
            ))}
          </div>
        )
      )}

      {/* Precision Unit Converters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <SlidersHorizontal className="w-4 h-4 text-sky-500" />
            <span>محول المسافات (متر)</span>
          </div>
          <input
            type="number"
            value={meters}
            onChange={(e) => setMeters(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono-tabular text-sm focus:outline-none"
          />
          <div className="text-[11px] text-slate-400 font-mono-tabular flex justify-between">
            <span>{(numericMeters / 1000).toFixed(3)} كم</span>
            <span>{(numericMeters * 3.28084).toFixed(1)} قدم</span>
            <span>{(numericMeters / 1609.34).toFixed(3)} ميل</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Gauge className="w-4 h-4 text-amber-500" />
            <span>محول الحرارة (°C)</span>
          </div>
          <input
            type="number"
            value={celsius}
            onChange={(e) => setCelsius(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono-tabular text-sm focus:outline-none"
          />
          <div className="text-[11px] text-slate-400 font-mono-tabular flex justify-between">
            <span>{((numericCelsius * 9) / 5 + 32).toFixed(1)} °F</span>
            <span>{(numericCelsius + 273.15).toFixed(2)} K</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Wind className="w-4 h-4 text-emerald-500" />
            <span>سرعة الرياح (كم/س)</span>
          </div>
          <input
            type="number"
            value={kph}
            onChange={(e) => setKph(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono-tabular text-sm focus:outline-none"
          />
          <div className="text-[11px] text-slate-400 font-mono-tabular flex justify-between">
            <span>{(numericKph / 3.6).toFixed(2)} م/ث</span>
            <span>{(numericKph * 0.621371).toFixed(1)} mph</span>
            <span>{(numericKph * 0.539957).toFixed(1)} عقدة</span>
          </div>
        </div>
      </div>
    </div>
  );
};
