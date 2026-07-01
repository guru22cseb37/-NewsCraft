import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "newscraft-history";
const MAX_ITEMS = 20;

function loadHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useHistory() {
  const [history, setHistory] = useState(loadHistory);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const addToHistory = useCallback((entry) => {
    setHistory((prev) => {
      const withId = { ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
      return [withId, ...prev].slice(0, MAX_ITEMS);
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return { history, addToHistory, clearHistory };
}
