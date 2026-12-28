import { useCallback, useEffect, useRef, useState } from 'react';

function readStoredValue(key, initialValue, validate, sanitize) {
  const getFallback = () =>
    typeof initialValue === 'function' ? initialValue() : initialValue;

  if (typeof window === 'undefined' || !window.localStorage) {
    return getFallback();
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return getFallback();
    }

    const parsed = JSON.parse(raw);
    if (sanitize) {
      const sanitized = sanitize(parsed);
      if (sanitized !== undefined) return sanitized;
      console.warn(`[useLocalStorage] Invalid shape for "${key}". Using fallback.`);
      return getFallback();
    }

    if (validate && !validate(parsed)) {
      console.warn(`[useLocalStorage] Invalid shape for "${key}". Using fallback.`);
      return getFallback();
    }

    return parsed;
  } catch (error) {
    console.warn(`[useLocalStorage] Failed to parse "${key}". Using fallback.`, error);
    return getFallback();
  }
}

export default function useLocalStorage(key, initialValue, options = {}) {
  const { validate, sanitize } = options;
  const validateRef = useRef(validate);
  const sanitizeRef = useRef(sanitize);
  const initialValueRef = useRef(initialValue);

  useEffect(() => {
    validateRef.current = validate;
    sanitizeRef.current = sanitize;
  }, [validate, sanitize]);

  const [storedValue, setStoredValue] = useState(() =>
    readStoredValue(key, initialValue, validate, sanitize)
  );

  // Saves sample/fallback data on first load (so deadlines never reset on refresh),
  // while skipping redundant writes when identical valid data is already stored.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;

    try {
      const serialized = JSON.stringify(storedValue);
      if (window.localStorage.getItem(key) !== serialized) {
        window.localStorage.setItem(key, serialized);
      }
    } catch (error) {
      console.warn(`[useLocalStorage] Failed to save "${key}".`, error);
    }
  }, [key, storedValue]);

  // Synchronise state across multiple open browser tabs
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleStorage = (event) => {
      if (event.key !== key) return;

      if (event.newValue === null) {
        const fallback =
          typeof initialValueRef.current === 'function'
            ? initialValueRef.current()
            : initialValueRef.current;
        setStoredValue(fallback);
        return;
      }

      try {
        const parsed = JSON.parse(event.newValue);
        if (sanitizeRef.current) {
          const sanitized = sanitizeRef.current(parsed);
          if (sanitized !== undefined) {
            setStoredValue(sanitized);
          }
          return;
        }
        if (validateRef.current && !validateRef.current(parsed)) return;
        setStoredValue(parsed);
      } catch {
        // Ignore malformed cross-tab writes safely
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key]);

  const removeValue = useCallback(() => {
    const fallback =
      typeof initialValueRef.current === 'function'
        ? initialValueRef.current()
        : initialValueRef.current;
    setStoredValue(fallback);
    try {
      window.localStorage?.removeItem(key);
    } catch (error) {
      console.warn(`[useLocalStorage] Failed to remove "${key}".`, error);
    }
  }, [key]);

  return [storedValue, setStoredValue, removeValue];
}
