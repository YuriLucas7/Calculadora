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

function normalizeData(initialState, candidate) {
  if (!candidate?.common || !candidate?.channels) return initialState;
  const rulesVersion = Number(candidate.rulesVersion) || 0;
  const needsMercadoLivreRateMigration = rulesVersion < 2;
  const needsTikTokShippingMigration = rulesVersion < 3;
  const needsMercadoLivreFixedFeeMigration = rulesVersion < 4;
  return {
    ...initialState,
    ...candidate,
    rulesVersion: initialState.rulesVersion,
    common: { ...initialState.common, ...candidate.common },
    channels: Object.fromEntries(
      Object.entries(initialState.channels).map(([id, defaults]) => {
        const saved = candidate.channels[id] || {};
        const merged = { ...defaults, ...saved };
        if (id === "mercadoLivre" && needsMercadoLivreRateMigration) {
          merged.commission = defaults.commission;
          merged.premiumCommissionExtra = defaults.premiumCommissionExtra;
        }
        if (id === "mercadoLivre" && needsMercadoLivreFixedFeeMigration) {
          // Quem já informava uma tarifa fixa continua no modo manual.
          merged.mlFixedFeeMode =
            Number(saved.fixedFee) > 0 ? "manual" : "auto";
        }
        if (id === "tiktok" && needsTikTokShippingMigration) {
          merged.shippingProgramEnabled = true;
          merged.shippingProgram = defaults.shippingProgram;
          merged.shippingProgramCap = defaults.shippingProgramCap;
        }
        if (merged.commission === "" || merged.commission == null)
          merged.commission = defaults.commission ?? 0;
        if (merged.fixedFee === "" || merged.fixedFee == null)
          merged.fixedFee = defaults.fixedFee ?? 0;
        return [id, merged];
      }),
    ),
  };
}

export function usePricingScenarios(initialState) {
  const [data, setData] = useState(() =>
    normalizeData(initialState, read(DRAFT_KEY, initialState)),
  );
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
    if (found) setData(normalizeData(initialState, found.data));
  };

  const persistScenarios = (next) => {
    setScenarios(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const deleteScenario = (id) =>
    persistScenarios(scenarios.filter((item) => item.id !== id));

  const duplicateScenario = (id) => {
    const found = scenarios.find((item) => item.id === id);
    if (!found) return;
    persistScenarios(
      [
        {
          ...found,
          id: crypto.randomUUID(),
          name: `${found.name} — cópia`,
          savedAt: Date.now(),
        },
        ...scenarios,
      ].slice(0, 20),
    );
  };

  const renameScenario = (id, name) => {
    if (!name?.trim()) return;
    persistScenarios(
      scenarios.map((item) =>
        item.id === id ? { ...item, name: name.trim() } : item,
      ),
    );
  };

  const importScenarios = (entries) => {
    const safe = Array.isArray(entries)
      ? entries.filter((item) => item?.data && item?.name).slice(0, 20)
      : [];
    persistScenarios(
      safe.map((item) => ({ ...item, id: item.id || crypto.randomUUID() })),
    );
  };

  const clearAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(DRAFT_KEY);
    setScenarios([]);
    setData(initialState);
  };

  return {
    data,
    setData,
    scenarios,
    saveScenario,
    loadScenario,
    deleteScenario,
    duplicateScenario,
    renameScenario,
    importScenarios,
    clearAll,
  };
}
