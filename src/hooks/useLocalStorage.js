import { useCallback, useEffect, useRef, useState } from 'react';

function readStoredValue(key, initialValue, validate) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }

    const parsed = JSON.parse(raw);
    if (validate && !validate(parsed)) {
      console.warn(`[useLocalStorage] Invalid shape for "${key}". Using fallback.`);
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }

    return parsed;
  } catch (error) {
    console.warn(`[useLocalStorage] Failed to parse "${key}". Using fallback.`, error);
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  }
}

export default function useLocalStorage(key, initialValue, options = {}) {
  const { validate } = options;
  const validateRef = useRef(validate);
  const initialValueRef = useRef(initialValue);
  const isFirstWriteRef = useRef(true);

  useEffect(() => {
    validateRef.current = validate;
  }, [validate]);

  const [storedValue, setStoredValue] = useState(() =>
    readStoredValue(key, initialValue, validate)
  );

  // Persist updates without a redundant write on initial mount
  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;

    if (isFirstWriteRef.current) {
      isFirstWriteRef.current = false;
      return;
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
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
