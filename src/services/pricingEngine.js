import { formatMoney, roundCents, toCents } from "../utils/money.js";
import { SHEIN_SFS_FEE } from "../config/marketplaces.js";
import {
  resolveShopeePreset,
  shopeePresetBoundaries,
  usesShopeePreset,
} from "./shopeeRules.js";

const pctLabel = (rate) =>
  `${(Number(rate) || 0).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
const ofBase = (rate, base) => `${pctLabel(rate)} de ${formatMoney(base)}`;

const rawPct = (base, rate) => (base * (Number(rate) || 0)) / 100;
const pct = (base, rate) => roundCents(rawPct(base, rate));

const discountValue = (price, rate, amount) =>
  Math.min(price, pct(price, rate) + toCents(amount));

export const ML_FREE_SHIPPING_THRESHOLD = 7900;

// Custo fixo por unidade do Mercado Livre abaixo de R$ 79 (Flex e envio próprio).
export const ML_FIXED_FEE_BANDS = [
  { min: 0, fee: null, band: "abaixo de R$ 12,50" },
  { min: 1250, fee: 625, band: "R$ 12,50 a R$ 18,99" },
  { min: 1900, fee: 665, band: "R$ 19 a R$ 48,99" },
  { min: 4900, fee: 775, band: "R$ 49 a R$ 78,99" },
  { min: ML_FREE_SHIPPING_THRESHOLD, fee: 0, band: "a partir de R$ 79" },
];

export function mercadoLivreFixedFeeMode(config) {
  const mode = config.mlFixedFeeMode;
  if (mode === "auto" || mode === "none" || mode === "manual") return mode;
  // Configurações antigas sem modo: uma tarifa já informada continua manual.
  return Number(config.fixedFee) > 0 ? "manual" : "auto";
}

export function mercadoLivreAutoFixedFee(revenueCents) {
  const rule = ML_FIXED_FEE_BANDS.findLast(({ min }) => revenueCents >= min);
  return rule.fee ?? roundCents(revenueCents / 2);
}

function mercadoLivreFixedFee(revenueCents, config) {
  const mode = mercadoLivreFixedFeeMode(config);
  if (mode === "manual") return toCents(config.fixedFee);
  if (mode === "none") return 0;
  return mercadoLivreAutoFixedFee(revenueCents);
}

function mercadoLivreBandLabel(isPremium, revenueCents, config) {
  const listing = `Anúncio ${isPremium ? "Premium" : "Clássico"}`;
  if (mercadoLivreFixedFeeMode(config) !== "auto") return listing;
  const band = ML_FIXED_FEE_BANDS.findLast(({ min }) => revenueCents >= min);
  return `${listing} · ${band.band}`;
}

export function resolveChannelRule(channelId, priceCents, config) {
  const baseCommission = Number(config.commission) || 0;
  const premiumExtra =
    config.premiumCommissionExtra === "" ||
    config.premiumCommissionExtra == null
      ? 5
      : Number(config.premiumCommissionExtra) || 0;
  const isMercadoLivrePremium =
    channelId === "mercadoLivre" && config.listingType === "premium";
  const base = {
    commission:
      isMercadoLivrePremium && baseCommission > 0
        ? baseCommission + premiumExtra
        : baseCommission,
    fixedFee:
      channelId === "mercadoLivre"
        ? mercadoLivreFixedFee(priceCents, config)
        : toCents(config.fixedFee),
  };
  if (channelId === "tiktok") {
    return priceCents < 5000
      ? {
          commission: 10,
          fixedFee: 400,
          band: "Abaixo de R$ 50",
          matched: true,
        }
      : { commission: 6, fixedFee: 600, band: "R$ 50 ou mais", matched: true };
  }

  if (channelId === "shopee" && usesShopeePreset(config)) {
    return resolveShopeePreset(priceCents, config);
  }
  if (channelId === "shopee" && Array.isArray(config.bands)) {
    const found = config.bands.find((band) => {
      const min = toCents(band.min);
      const max =
        band.max === "" || band.max == null ? Infinity : toCents(band.max);
      return priceCents >= min && priceCents <= max;
    });
    if (found) {
      return {
        commission: Number(found.commission) || 0,
        fixedFee: toCents(found.fixedFee),
        band: found.label || "Faixa configurada",
        matched: true,
      };
    }
  }
  return {
    ...base,
    band:
      channelId === "mercadoLivre"
        ? mercadoLivreBandLabel(isMercadoLivrePremium, priceCents, config)
        : "Regra informada",
    matched: channelId !== "shopee" || !config.bands?.length,
  };
}

export function calculatePricing(channelId, common, config, candidatePrice) {
  const price = candidatePrice ?? toCents(config.priceOverride || common.price);
  const missing = [];
  if (!common.productCost && common.productCost !== 0)
    missing.push("custo do produto");
  if (!price) missing.push("preço anunciado");

  const sellerDiscount = discountValue(
    price,
    config.sellerDiscountPct,
    config.sellerDiscountValue,
  );
  const platformDiscount = discountValue(
    price,
    config.platformDiscountPct,
    config.platformDiscountValue,
  );
  const revenue = Math.max(0, price - sellerDiscount);
  const rule = resolveChannelRule(channelId, revenue, config);
  if (!rule.matched)
    missing.push(rule.missingRule ?? "faixa Shopee aplicável ao preço");
  const shopeeCommissionCap =
    channelId === "shopee" ? toCents(config.shopeeCommissionCap) : 0;
  const rawCommission = rawPct(revenue, rule.commission);
  const commission =
    shopeeCommissionCap > 0
      ? Math.min(rawCommission, shopeeCommissionCap)
      : rawCommission;
  const affiliateBase =
    channelId === "shopee" ? Math.max(0, revenue - platformDiscount) : revenue;
  // O frete grátis obrigatório considera o preço pago pelo comprador, já com o desconto da loja.
  const mandatoryFreeShipping =
    channelId === "mercadoLivre" && revenue >= ML_FREE_SHIPPING_THRESHOLD;
  const freeShippingActive =
    Boolean(config.freeShipping) || mandatoryFreeShipping;
  const shippingProgramEnabled =
    channelId !== "tiktok" || config.shippingProgramEnabled !== false;
  const shippingProgramRaw = shippingProgramEnabled
    ? rawPct(revenue, config.shippingProgram)
    : 0;
  const shippingProgram = config.shippingProgramCap
    ? Math.min(shippingProgramRaw, toCents(config.shippingProgramCap))
    : shippingProgramRaw;
  const rawMarketplaceFees = [
    ["Comissão", commission],
    [
      channelId === "shopee"
        ? "Taxa por item"
        : channelId === "mercadoLivre"
          ? "Custo fixo"
          : "Tarifa fixa",
      rule.fixedFee,
    ],
    ["Programa de envio", shippingProgram],
    [
      channelId === "shopee" ? "Afiliado (valor líquido)" : "Afiliado",
      rawPct(affiliateBase, config.affiliate),
    ],
    ["Campanha/publicidade", rawPct(revenue, config.campaign)],
    ["Antecipação", rawPct(revenue, config.anticipation)],
    ["Logística/armazenagem", toCents(config.logisticsFee)],
    ["Outras tarifas no repasse", toCents(config.otherMarketplaceFee)],
    [
      "Frete pago pela loja",
      freeShippingActive ? toCents(config.sellerShippingCost) : 0,
    ],
  ];
  const sheinSfsFee =
    channelId === "shein" && config.sheinFulfillment === "sfs"
      ? toCents(config.sheinSfsFee ?? SHEIN_SFS_FEE)
      : 0;
  if (sheinSfsFee > 0) rawMarketplaceFees.push(["Operação SFS", sheinSfsFee]);
  const marketplaceFees = rawMarketplaceFees.map(([label, value]) => [
    label,
    roundCents(value),
  ]);
  const marketplaceTotal = marketplaceFees.reduce(
    (sum, [, value]) => sum + value,
    0,
  );
  const fixedFeeLabel =
    channelId === "shopee" ? "Taxa por item" : "Tarifa fixa";
  const notes = {
    Comissão:
      ofBase(rule.commission, revenue) +
      (shopeeCommissionCap > 0 && rawCommission > shopeeCommissionCap
        ? ` (limitada a ${formatMoney(shopeeCommissionCap)})`
        : ""),
    [fixedFeeLabel]:
      channelId === "mercadoLivre"
        ? mercadoLivreFixedFeeMode(config) === "manual"
          ? "Valor informado"
          : `Faixa ${rule.band.split(" · ")[1] ?? "sem custo fixo"}`
        : rule.band,
    "Programa de envio":
      ofBase(config.shippingProgram, revenue) +
      (config.shippingProgramCap && shippingProgramRaw > shippingProgram
        ? ` (máximo ${formatMoney(toCents(config.shippingProgramCap))})`
        : ""),
    [channelId === "shopee" ? "Afiliado (valor líquido)" : "Afiliado"]: ofBase(
      config.affiliate,
      affiliateBase,
    ),
    "Campanha/publicidade": ofBase(config.campaign, revenue),
    Antecipação: ofBase(config.anticipation, revenue),
    "Frete pago pela loja": mandatoryFreeShipping
      ? "Frete grátis obrigatório a partir de R$ 79"
      : "Frete grátis oferecido pela loja",
    "Operação SFS": "Taxa operacional do fulfillment SHEIN",
  };
  const marketplaceCredits =
    channelId === "mercadoLivre" ? toCents(config.rebate) : 0;
  const payout = revenue - marketplaceTotal + marketplaceCredits;

  const rawTax =
    common.taxMode === "value"
      ? toCents(common.tax)
      : rawPct(revenue, common.tax);
  const tax = roundCents(rawTax);
  const productAndPackaging =
    toCents(common.productCost) + toCents(common.packaging);
  const operation = toCents(common.operational);
  const purchaseShipping = toCents(common.purchaseShipping);
  const rawLossReserve = rawPct(revenue, common.lossReserve);
  const lossReserve = roundCents(rawLossReserve);
  const outsideCosts = toCents(config.outsideCosts);
  const ownCosts = [
    ["Custo do produto/kit", toCents(common.productCost)],
    ["Embalagem", toCents(common.packaging)],
    ["Operação rateada", operation],
    ["Frete de compra", purchaseShipping],
    ["Imposto informado", tax],
    ["Reserva para perdas", lossReserve],
    ["Custos pagos fora", outsideCosts],
  ];
  Object.assign(notes, {
    "Imposto informado":
      common.taxMode === "value"
        ? "Valor por venda"
        : ofBase(common.tax, revenue),
    "Reserva para perdas": ofBase(common.lossReserve, revenue),
  });
  const ownTotal = ownCosts.reduce((sum, [, value]) => sum + value, 0);
  const profit = payout - ownTotal;
  // Indicadores usam precisão integral (como os simuladores oficiais); repasse e lucro usam centavos.
  const indicatorProfit =
    profit +
    marketplaceTotal -
    rawMarketplaceFees.reduce((sum, [, value]) => sum + value, 0) +
    (tax - rawTax) +
    (lossReserve - rawLossReserve);
  const margin = revenue > 0 ? (indicatorProfit / revenue) * 100 : 0;
  const roiBase = productAndPackaging + outsideCosts;
  const roi = roiBase > 0 ? (indicatorProfit / roiBase) * 100 : null;

  return {
    channelId,
    price,
    revenue,
    sellerDiscount,
    platformDiscount,
    affiliateBase,
    marketplaceFees,
    notes,
    marketplaceTotal,
    marketplaceCredits,
    payout,
    ownCosts,
    ownTotal,
    costSummary: {
      productAndPackaging,
      tax,
      commonExtras: operation + purchaseShipping + lossReserve,
      outsideCosts,
    },
    sheinSfsFee,
    profit,
    margin,
    roi,
    band: rule.band,
    effectiveCommission: rule.commission,
    effectiveFixedFee: rule.fixedFee,
    effectiveShopeeCommissionCap: shopeeCommissionCap,
    shippingProgramEnabled,
    effectiveShippingProgram: roundCents(shippingProgram),
    mandatoryFreeShipping,
    freeShippingActive,
    missing,
    complete: missing.length === 0,
  };
}

const sellerRevenueAt = (price, config) =>
  Math.max(
    0,
    price -
      discountValue(
        price,
        config.sellerDiscountPct,
        config.sellerDiscountValue,
      ),
  );

function grossBoundaryForRevenue(config, targetRevenue, hardMax) {
  let low = 1;
  let high = hardMax;
  if (sellerRevenueAt(high, config) < targetRevenue) return null;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (sellerRevenueAt(middle, config) >= targetRevenue) high = middle;
    else low = middle + 1;
  }
  return low;
}

export function getPriceBoundaries(channelId, config, hardMax = 10000000) {
  const boundaries = [1];
  if (channelId === "mercadoLivre") {
    const thresholds =
      mercadoLivreFixedFeeMode(config) === "auto"
        ? ML_FIXED_FEE_BANDS.slice(1).map(({ min }) => min)
        : [ML_FREE_SHIPPING_THRESHOLD];
    for (const threshold of thresholds) {
      const boundary = grossBoundaryForRevenue(config, threshold, hardMax);
      if (boundary) boundaries.push(boundary);
    }
  }
  if (channelId === "tiktok") {
    const boundary = grossBoundaryForRevenue(config, 5000, hardMax);
    if (boundary) boundaries.push(boundary);
  }
  if (channelId === "shopee" && usesShopeePreset(config)) {
    for (const threshold of shopeePresetBoundaries(config)) {
      const boundary = grossBoundaryForRevenue(config, threshold, hardMax);
      if (boundary) boundaries.push(boundary);
    }
  } else if (channelId === "shopee" && Array.isArray(config.bands)) {
    config.bands.forEach((band) => {
      const min = toCents(band.min);
      const max =
        band.max === "" || band.max == null ? null : toCents(band.max);
      if (min > 0) {
        const boundary = grossBoundaryForRevenue(config, min, hardMax);
        if (boundary) boundaries.push(boundary);
      }
      if (max !== null) {
        const boundary = grossBoundaryForRevenue(config, max + 1, hardMax);
        if (boundary) boundaries.push(boundary);
      }
    });
  }
  return [...new Set(boundaries)].sort((a, b) => a - b);
}

const meetsTarget = (result, targetType, targetValue) => {
  if (!result.complete) return false;
  if (targetType === "margin")
    return result.revenue > 0 && result.margin >= targetValue;
  return result.profit >= toCents(targetValue);
};

export function suggestCommercialPrice(channelId, common, config, target) {
  if (!target) return null;
  const commercialPrice = Math.ceil((target.price + 10) / 100) * 100 - 10;
  if (commercialPrice === target.price) return target;

  const rounded = calculatePricing(channelId, common, config, commercialPrice);
  const targetValue = Number(common.targetValue) || 0;
  return meetsTarget(rounded, common.targetType, targetValue)
    ? rounded
    : target;
}

export function findMinimumPrice(
  channelId,
  common,
  config,
  targetType = "value",
  targetValue = 0,
) {
  const knownCost =
    toCents(common.productCost) +
    toCents(common.packaging) +
    toCents(common.operational) +
    toCents(common.purchaseShipping) +
    toCents(config.outsideCosts);
  const current = toCents(config.priceOverride || common.price);
  const hardMax = Math.max(100000, current * 8, knownCost * 12);
  const limits = getPriceBoundaries(channelId, config, hardMax);
  limits.push(hardMax + 1);

  let best = null;
  for (let index = 0; index < limits.length - 1; index += 1) {
    const start = limits[index];
    const end = limits[index + 1] - 1;
    if (end < start) continue;
    const startResult = calculatePricing(channelId, common, config, start);
    if (meetsTarget(startResult, targetType, targetValue)) {
      if (!best || start < best.price) best = startResult;
      continue;
    }
    const endResult = calculatePricing(channelId, common, config, end);
    if (!meetsTarget(endResult, targetType, targetValue)) continue;

    let low = start;
    let high = end;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      const result = calculatePricing(channelId, common, config, middle);
      if (meetsTarget(result, targetType, targetValue)) high = middle;
      else low = middle + 1;
    }
    const result = calculatePricing(channelId, common, config, low);
    if (!best || low < best.price) best = result;
  }
  return best;
}

export function detectPriceCliff(channelId, common, config, priceCents) {
  const current = calculatePricing(channelId, common, config, priceCents);
  const next = calculatePricing(channelId, common, config, priceCents + 1);
  return next.profit < current.profit
    ? {
        loss: current.profit - next.profit,
        from: current.band,
        to: next.band,
        fromPrice: priceCents,
        toPrice: priceCents + 1,
      }
    : null;
}
