import { useState } from "react";

const PRODUCTS_KEY = "paviosi-product-profiles-v1";
const TARIFFS_KEY = "paviosi-tariff-profiles-v1";

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? [];
  } catch {
    return [];
  }
}

export function usePricingLibrary() {
  const [productProfiles, setProductProfiles] = useState(() =>
    read(PRODUCTS_KEY),
  );
  const [tariffProfiles, setTariffProfiles] = useState(() => read(TARIFFS_KEY));

  const persist = (key, setter, entries) => {
    const next = entries.slice(0, 30);
    setter(next);
    localStorage.setItem(key, JSON.stringify(next));
  };

  const saveProduct = (name, common) =>
    persist(PRODUCTS_KEY, setProductProfiles, [
      {
        id: crypto.randomUUID(),
        name: name.trim() || common.product || "Produto",
        savedAt: Date.now(),
        common,
      },
      ...productProfiles,
    ]);
  const saveTariff = (name, channelId, config) =>
    persist(TARIFFS_KEY, setTariffProfiles, [
      {
        id: crypto.randomUUID(),
        name: name.trim() || `Perfil ${channelId}`,
        channelId,
        savedAt: Date.now(),
        config,
      },
      ...tariffProfiles,
    ]);
  const deleteProduct = (id) =>
    persist(
      PRODUCTS_KEY,
      setProductProfiles,
      productProfiles.filter((item) => item.id !== id),
    );
  const deleteTariff = (id) =>
    persist(
      TARIFFS_KEY,
      setTariffProfiles,
      tariffProfiles.filter((item) => item.id !== id),
    );
  const importLibrary = ({ products = [], tariffs = [] }) => {
    persist(
      PRODUCTS_KEY,
      setProductProfiles,
      Array.isArray(products) ? products : [],
    );
    persist(
      TARIFFS_KEY,
      setTariffProfiles,
      Array.isArray(tariffs) ? tariffs : [],
    );
  };
  const clearLibrary = () => {
    persist(PRODUCTS_KEY, setProductProfiles, []);
    persist(TARIFFS_KEY, setTariffProfiles, []);
  };

  return {
    productProfiles,
    tariffProfiles,
    saveProduct,
    saveTariff,
    deleteProduct,
    deleteTariff,
    importLibrary,
    clearLibrary,
  };
}
