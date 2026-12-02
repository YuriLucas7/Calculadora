import { useEffect, useState } from "react";

const STORAGE_KEY = "paviosi-pricing-scenarios-v1";
const DRAFT_KEY = "paviosi-pricing-draft-v1";

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function usePricingScenarios(initialState) {
  const [data, setData] = useState(() => read(DRAFT_KEY, initialState));
  const [scenarios, setScenarios] = useState(() => read(STORAGE_KEY, []));

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  }, [data]);

  const saveScenario = (name) => {
    const entry = {
      id: crypto.randomUUID(),
      name: name.trim() || "Cenário sem nome",
      savedAt: Date.now(),
      data,
    };
    const next = [entry, ...scenarios].slice(0, 20);
    setScenarios(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return entry;
  };

  const loadScenario = (id) => {
    const found = scenarios.find((item) => item.id === id);
    if (found) setData(found.data);
  };

  const clearAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(DRAFT_KEY);
    setScenarios([]);
    setData(initialState);
  };

  return { data, setData, scenarios, saveScenario, loadScenario, clearAll };
}
