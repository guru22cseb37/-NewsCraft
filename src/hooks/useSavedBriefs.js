import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "newscraft-saved-briefs";
const MAX_ITEMS = 50;

function loadSavedBriefs() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useSavedBriefs() {
  const [savedBriefs, setSavedBriefs] = useState(loadSavedBriefs);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedBriefs));
  }, [savedBriefs]);

  const saveBrief = useCallback((brief) => {
    setSavedBriefs((prev) => {
      // Don't save duplicates
      if (prev.some((b) => b.id === brief.id)) return prev;
      return [brief, ...prev].slice(0, MAX_ITEMS);
    });
  }, []);

  const unsaveBrief = useCallback((id) => {
    setSavedBriefs((prev) => prev.filter((b) => b.id !== id));
  }, []);
  
  const isSaved = useCallback((id) => {
    return savedBriefs.some((b) => b.id === id);
  }, [savedBriefs]);

  const clearSavedBriefs = useCallback(() => {
    setSavedBriefs([]);
  }, []);

  return { savedBriefs, saveBrief, unsaveBrief, isSaved, clearSavedBriefs };
}
