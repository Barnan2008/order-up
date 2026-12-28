export const VIT_VELLORE_COORDS = {
  name: 'VIT Vellore',
  latitude: 12.9692,
  longitude: 79.1559,
  timezone: 'Asia/Kolkata',
};

export const RAIN_WARNING_THRESHOLD = 50;

export async function fetchOutdoorForecast({ signal } = {}) {
  const params = new URLSearchParams({
    latitude: String(VIT_VELLORE_COORDS.latitude),
    longitude: String(VIT_VELLORE_COORDS.longitude),
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: '16',
    timezone: VIT_VELLORE_COORDS.timezone,
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Weather service error (HTTP ${response.status}).`);
  }

  const data = await response.json();
  if (!data?.daily || !Array.isArray(data.daily.time)) {
    throw new Error('Unexpected response format from Open-Meteo.');
  }

  const forecastByDate = {};
  data.daily.time.forEach((dateStr, index) => {
    const rawProb = data.daily.precipitation_probability_max?.[index];
    forecastByDate[dateStr] = {
      date: dateStr,
      rainProb: typeof rawProb === 'number' ? rawProb : null,
      weatherCode: data.daily.weather_code?.[index] ?? null,
      tempMax: data.daily.temperature_2m_max?.[index] ?? null,
      tempMin: data.daily.temperature_2m_min?.[index] ?? null,
    };
  });

  return {
    forecastByDate,
    fetchedAt: new Date().toISOString(),
  };
}

export function formatEventDateShort(dateStr) {
  if (typeof dateStr !== 'string' || !dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}
