import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchOutdoorForecast } from '../services/weatherService';

export default function useWeather({ enabled = false } = {}) {
  const [forecastByDate, setForecastByDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);
  const loadedRef = useRef(false);

  const loadForecast = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const result = await fetchOutdoorForecast({ signal: controller.signal });
      if (controller.signal.aborted) return;
      loadedRef.current = true;
      setForecastByDate(result.forecastByDate);
      setLoading(false);
    } catch (err) {
      if (err.name === 'AbortError' || controller.signal.aborted) return;
      setError(err.message || 'Could not load forecast from Open-Meteo.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled || loadedRef.current) return undefined;
    loadForecast();

    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, [enabled, loadForecast]);

  const retry = useCallback(() => {
    loadForecast();
  }, [loadForecast]);

  return useMemo(
    () => ({
      forecastByDate,
      loading,
      error,
      retry,
    }),
    [forecastByDate, loading, error, retry]
  );
}
