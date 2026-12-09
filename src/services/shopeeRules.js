import { roundCents, toCents } from "../utils/money.js";

const bands = [
  { min: 0, commission: 20, fixedFee: null, band: "Abaixo de R$ 9" },
  { min: 900, commission: 20, fixedFee: 450, band: "R$ 9 a R$ 79,99" },
  { min: 8000, commission: 14, fixedFee: 1600, band: "R$ 80 a R$ 99,99" },
  { min: 10000, commission: 14, fixedFee: 2000, band: "R$ 100 a R$ 199,99" },
  { min: 20000, commission: 14, fixedFee: 2600, band: "A partir de R$ 200" },
];

const hasCpfSurcharge = (config) =>
  config.shopeeSellerType === "cpf" && config.shopeeCpfHighVolume === true;

export function usesShopeePreset(config) {
  if (config.shopeeRateMode) return config.shopeeRateMode === "preset";
  return (
    !config.bands?.length &&
    !Number(config.commission) &&
    !Number(config.fixedFee)
  );
}

export function shopeePresetBoundaries(config) {
  if (!hasCpfSurcharge(config)) return bands.slice(1).map(({ min }) => min);
  const verifiedPrice = config.shopeeCpfLowPrice?.revenue;
  const specificItem =
    Number.isInteger(verifiedPrice) && verifiedPrice > 0 && verifiedPrice < 1200
      ? [verifiedPrice, verifiedPrice + 1]
      : [];
  return [...specificItem, 1200, 8000, 10000, 20000];
}

export function resolveShopeePreset(revenue, config) {
  const rule = bands.findLast(({ min }) => revenue >= min);
  const cpfSurcharge = hasCpfSurcharge(config);
  if (cpfSurcharge && revenue < 1200) {
    const item = config.shopeeCpfLowPrice;
    const matched =
      item?.revenue === revenue && item.fee != null && item.fee !== "";
    return {
      commission: rule.commission,
      fixedFee: matched ? toCents(item.fee) : 0,
      band: "CPF com adicional · abaixo de R$ 12",
      matched,
      missingRule: "tarifa por item no CPF abaixo de R$ 12",
    };
  }

  return {
    commission: rule.commission,
    fixedFee:
      (rule.fixedFee ?? roundCents(revenue / 2)) + (cpfSurcharge ? 300 : 0),
    band: rule.band,
    matched: true,
  };
}
