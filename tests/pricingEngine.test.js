import test from "node:test";
import assert from "node:assert/strict";
import {
  calculatePricing,
  detectPriceCliff,
  findMinimumPrice,
  getPriceBoundaries,
  suggestCommercialPrice,
} from "../src/services/pricingEngine.js";
import { formatPercent } from "../src/utils/money.js";

const common = {
  productCost: 10,
  price: 24.9,
  packaging: 1,
  operational: 0,
  purchaseShipping: 0,
  taxMode: "percent",
  tax: 0,
  lossReserve: 0,
};
const base = {
  commission: 0,
  fixedFee: 0,
  sellerDiscountPct: 0,
  sellerDiscountValue: 0,
  platformDiscountPct: 0,
  platformDiscountValue: 0,
  shippingProgram: 0,
  affiliate: 0,
  campaign: 0,
  anticipation: 0,
  logisticsFee: 0,
  otherMarketplaceFee: 0,
  freeShipping: false,
  sellerShippingCost: 0,
  outsideCosts: 0,
};

test("Shopee reproduz comissão, taxa, imposto, lucro, margem e ROI do print", () => {
  const result = calculatePricing(
    "shopee",
    { ...common, price: 44.9, productCost: 23, packaging: 0, tax: 4 },
    {},
  );
  assert.equal(result.marketplaceFees[0][1], 898);
  assert.equal(result.effectiveFixedFee, 450);
  assert.equal(result.costSummary.tax, 180);
  assert.equal(result.marketplaceTotal + result.ownTotal, 3828);
  assert.equal(result.payout, 3142);
  assert.equal(result.profit, 662);
  assert.equal(formatPercent(result.margin), "14,75%");
  assert.equal(result.roi.toFixed(2), "28.80");
});

test("Shopee aplica as faixas de referência e respeita um teto explícito", () => {
  const config = { shopeeRateMode: "preset" };
  for (const [price, rate, fee] of [
    [898, 20, 449],
    [900, 20, 450],
    [7999, 20, 450],
    [8000, 14, 1600],
    [9999, 14, 1600],
    [10000, 14, 2000],
    [19999, 14, 2000],
    [20000, 14, 2600],
  ]) {
    const result = calculatePricing("shopee", common, config, price);
    assert.equal(result.effectiveCommission, rate);
    assert.equal(result.effectiveFixedFee, fee);
  }
  assert.deepEqual(
    getPriceBoundaries("shopee", config),
    [1, 900, 8000, 10000, 20000],
  );
  assert.equal(
    calculatePricing("shopee", common, config, 100000).marketplaceFees[0][1],
    14000,
  );
  assert.equal(
    calculatePricing(
      "shopee",
      common,
      { ...config, shopeeCommissionCap: 100 },
      100000,
    ).marketplaceFees[0][1],
    10000,
  );
  assert.equal(
    calculatePricing(
      "shopee",
      common,
      { ...config, sellerDiscountValue: 1 },
      8000,
    ).effectiveFixedFee,
    450,
  );
});

test("Shopee distingue CPF com adicional e valida tarifa regressiva por preço", () => {
  const cpf = { shopeeSellerType: "cpf" };
  const highVolume = { ...cpf, shopeeCpfHighVolume: true };
  assert.equal(
    calculatePricing("shopee", common, cpf, 4490).effectiveFixedFee,
    450,
  );
  assert.equal(
    calculatePricing("shopee", common, highVolume, 4490).effectiveFixedFee,
    750,
  );
  assert.equal(
    calculatePricing("shopee", common, highVolume, 1000).complete,
    false,
  );
  const item = {
    ...highVolume,
    shopeeCpfLowPrice: { revenue: 1000, fee: 6.5 },
  };
  assert.equal(
    calculatePricing("shopee", common, item, 1000).effectiveFixedFee,
    650,
  );
  assert.equal(calculatePricing("shopee", common, item, 1001).complete, false);
  assert.ok(getPriceBoundaries("shopee", item).includes(1001));
});

test("Shopee desconta o frete personalizado e preserva uma configuração manual", () => {
  const config = {
    commission: 17,
    fixedFee: 2,
    freeShipping: true,
    sellerShippingCost: 8,
  };
  const result = calculatePricing("shopee", common, config, 4490);
  assert.equal(result.effectiveCommission, 17);
  assert.equal(result.effectiveFixedFee, 200);
  assert.equal(result.marketplaceFees.at(-1)[1], 800);
  assert.equal(
    calculatePricing("shopee", common, { ...config, freeShipping: false }, 4490)
      .payout - result.payout,
    800,
  );
});

test("expõe custos extras comuns e por canal sem alterar o repasse", () => {
  const result = calculatePricing(
    "tiktok",
    {
      ...common,
      price: 19.49,
      productCost: 9.49,
      packaging: 0.3,
      tax: 4,
      operational: 10.74,
    },
    { ...base, shippingProgram: 6, outsideCosts: 1 },
  );
  assert.deepEqual(result.costSummary, {
    productAndPackaging: 979,
    tax: 78,
    commonExtras: 1074,
    outsideCosts: 100,
  });
  assert.equal(result.payout, 1237);
  assert.equal(result.profit, -994);
});

test("cobra a operação SFS apenas na SHEIN com fulfillment e permite isenção", () => {
  const config = { ...base, commission: 20, logisticsFee: 1.5 };
  const own = calculatePricing("shein", common, config);
  const sfs = { ...config, sheinFulfillment: "sfs" };
  const fulfilled = calculatePricing("shein", common, sfs);
  const exempt = calculatePricing("shein", common, { ...sfs, sheinSfsFee: 0 });
  assert.equal(own.payout - fulfilled.payout, 300);
  assert.deepEqual(fulfilled.marketplaceFees.at(-1), ["Operação SFS", 300]);
  assert.equal(exempt.payout, own.payout);
  assert.equal(calculatePricing("shopee", common, sfs).sheinSfsFee, 0);
});

test("mantém o preço mínimo quando o final ,90 aciona o frete e perde a meta", () => {
  const sale = { ...common, productCost: 78.91, packaging: 0 };
  const config = { ...base, mlFixedFeeMode: "manual", sellerShippingCost: 15 };
  const target = findMinimumPrice("mercadoLivre", sale, config);
  assert.equal(target.price, 7891);
  assert.ok(calculatePricing("mercadoLivre", sale, config, 7990).profit < 0);
  assert.equal(
    suggestCommercialPrice("mercadoLivre", sale, config, target).price,
    7891,
  );
});

test("mostra lucro e margem recalculados no preço comercial que atende a meta", () => {
  const sale = {
    ...common,
    productCost: 10.01,
    packaging: 0,
    targetType: "margin",
    targetValue: 20,
  };
  const target = findMinimumPrice("shein", sale, base, "margin", 20);
  const suggestion = suggestCommercialPrice("shein", sale, base, target);
  assert.equal(suggestion.price, 1290);
  assert.equal(suggestion.profit, 289);
  assert.ok(suggestion.margin >= 20);
});

test("TikTok R$ 24,90 segue o cenário de referência", () => {
  const result = calculatePricing("tiktok", common, base);
  assert.equal(result.marketplaceFees[0][1], 249);
  assert.equal(result.marketplaceFees[1][1], 400);
  assert.equal(result.payout, 1841);
  assert.equal(result.profit, 741);
});

test("TikTok avalia corretamente R$ 49,99 e R$ 50,00", () => {
  const below = calculatePricing("tiktok", common, base, 4999);
  const at = calculatePricing("tiktok", common, base, 5000);
  assert.equal(below.marketplaceFees[0][1], 500);
  assert.equal(below.marketplaceFees[1][1], 400);
  assert.equal(at.marketplaceFees[0][1], 300);
  assert.equal(at.marketplaceFees[1][1], 600);
});

test("TikTok ativa por padrão a taxa de envio de 6% com teto de R$ 50", () => {
  const enabled = calculatePricing(
    "tiktok",
    common,
    {
      ...base,
      shippingProgramEnabled: true,
      shippingProgram: 6,
      shippingProgramCap: 50,
    },
    10000,
  );
  const disabled = calculatePricing(
    "tiktok",
    common,
    {
      ...base,
      shippingProgramEnabled: false,
      shippingProgram: 6,
      shippingProgramCap: 50,
    },
    10000,
  );
  const capped = calculatePricing(
    "tiktok",
    common,
    {
      ...base,
      shippingProgramEnabled: true,
      shippingProgram: 6,
      shippingProgramCap: 50,
    },
    100000,
  );
  assert.equal(enabled.effectiveShippingProgram, 600);
  assert.equal(disabled.effectiveShippingProgram, 0);
  assert.equal(capped.effectiveShippingProgram, 5000);
});

test("TikTok mantém o programa ativo acima de R$ 50 de preço e limita o valor da taxa", () => {
  const config = { ...base, shippingProgram: 6, shippingProgramCap: 50 };
  for (const [price, expectedFee] of [
    [35790, 2147],
    [83324, 4999],
    [83325, 5000],
    [100000, 5000],
  ]) {
    const result = calculatePricing("tiktok", common, config, price);
    assert.equal(result.shippingProgramEnabled, true);
    assert.equal(result.effectiveShippingProgram, expectedFee);
  }
});

test("cupom da loja reduz receita e cupom da plataforma não reduz repasse", () => {
  const seller = calculatePricing(
    "shein",
    { ...common, price: 100 },
    { ...base, commission: 20, sellerDiscountValue: 10 },
  );
  const platform = calculatePricing(
    "shein",
    { ...common, price: 100 },
    { ...base, commission: 20, platformDiscountValue: 10 },
  );
  assert.equal(seller.revenue, 9000);
  assert.equal(platform.revenue, 10000);
  assert.equal(platform.platformDiscount, 1000);
});

test("SHEIN cobra comissão sobre o preço final após desconto da loja", () => {
  const result = calculatePricing(
    "shein",
    { ...common, price: 100 },
    {
      ...base,
      commission: 20,
      sellerDiscountValue: 10,
      platformDiscountValue: 5,
    },
  );
  assert.equal(result.revenue, 9000);
  assert.equal(result.marketplaceFees[0][1], 1800);
  assert.equal(result.platformDiscount, 500);
});

test("Shopee calcula afiliado sobre o líquido de descontos e cupons", () => {
  const result = calculatePricing(
    "shopee",
    { ...common, price: 100 },
    {
      ...base,
      commission: 12,
      affiliate: 10,
      sellerDiscountValue: 10,
      platformDiscountPct: 5,
    },
  );
  assert.equal(result.revenue, 9000);
  assert.equal(result.platformDiscount, 500);
  assert.equal(result.affiliateBase, 8500);
  assert.equal(result.marketplaceFees[0][1], 1080);
  assert.equal(result.marketplaceFees[3][1], 850);
});

test("Mercado Livre considera frete zero e coparticipação", () => {
  const zero = calculatePricing(
    "mercadoLivre",
    { ...common, price: 100 },
    { ...base, commission: 12, freeShipping: true },
  );
  const paid = calculatePricing(
    "mercadoLivre",
    { ...common, price: 100 },
    { ...base, commission: 12, freeShipping: true, sellerShippingCost: 18.5 },
  );
  assert.equal(zero.payout - paid.payout, 1850);
});

test("Mercado Livre soma rebates como crédito sem duplicar tarifas", () => {
  const result = calculatePricing(
    "mercadoLivre",
    { ...common, price: 100 },
    { ...base, commission: 12, fixedFee: 0, rebate: 3.5 },
  );
  assert.equal(result.marketplaceCredits, 350);
  assert.equal(result.payout, 9150);
});

test("Mercado Livre aplica o adicional de comissão ao alternar para Premium", () => {
  const config = {
    ...base,
    commission: 12,
    premiumCommissionExtra: 5,
  };
  const classic = calculatePricing(
    "mercadoLivre",
    { ...common, price: 100 },
    {
      ...config,
      listingType: "classico",
    },
  );
  const premium = calculatePricing(
    "mercadoLivre",
    { ...common, price: 100 },
    {
      ...config,
      listingType: "premium",
    },
  );
  assert.equal(classic.effectiveCommission, 12);
  assert.equal(premium.effectiveCommission, 17);
  assert.equal(classic.profit - premium.profit, 500);
});

test("Mercado Livre ativa frete grátis automaticamente a partir de R$ 79", () => {
  const config = {
    ...base,
    commission: 14,
    sellerShippingCost: 10,
    freeShipping: false,
  };
  const belowLimit = calculatePricing("mercadoLivre", common, config, 7899);
  const atLimit = calculatePricing("mercadoLivre", common, config, 7900);
  assert.equal(belowLimit.mandatoryFreeShipping, false);
  assert.equal(belowLimit.marketplaceFees.at(-1)[1], 0);
  assert.equal(atLimit.mandatoryFreeShipping, true);
  assert.equal(atLimit.freeShippingActive, true);
  assert.equal(atLimit.marketplaceFees.at(-1)[1], 1000);
  assert.ok(getPriceBoundaries("mercadoLivre", config).includes(7900));
});

test("Shopee respeita bordas das faixas configuradas", () => {
  const config = {
    ...base,
    bands: [
      { min: 0, max: 49.99, commission: 12, fixedFee: 2 },
      { min: 50, max: "", commission: 14, fixedFee: 3 },
    ],
  };
  assert.equal(
    calculatePricing("shopee", common, config, 4999).band,
    "Faixa configurada",
  );
  assert.equal(
    calculatePricing("shopee", common, config, 4999).marketplaceFees[1][1],
    200,
  );
  assert.equal(
    calculatePricing("shopee", common, config, 5000).marketplaceFees[1][1],
    300,
  );
});

test("encontra o menor preço de equilíbrio por faixa", () => {
  const result = findMinimumPrice("tiktok", common, base, "value", 0);
  assert.ok(result);
  assert.ok(result.profit >= 0);
  const previous = calculatePricing("tiktok", common, base, result.price - 1);
  assert.ok(previous.profit < 0);
});

test("detecta queda de sobra na troca de faixa", () => {
  const config = {
    ...base,
    bands: [
      { min: 0, max: 49.99, commission: 5, fixedFee: 0, label: "Faixa A" },
      { min: 50, max: "", commission: 20, fixedFee: 0, label: "Faixa B" },
    ],
  };
  assert.ok(detectPriceCliff("shopee", common, config, 4999));
});

test("converte a fronteira TikTok para preço bruto quando há desconto da loja", () => {
  const config = { ...base, sellerDiscountPct: 10 };
  const boundary = getPriceBoundaries("tiktok", config)[1];
  const before = calculatePricing("tiktok", common, config, boundary - 1);
  const at = calculatePricing("tiktok", common, config, boundary);
  assert.ok(before.revenue < 5000);
  assert.ok(at.revenue >= 5000);
});

test("não confirma Shopee quando o preço cai em lacuna entre faixas", () => {
  const config = {
    ...base,
    bands: [
      { min: 0, max: 29.99, commission: 12, fixedFee: 2 },
      { min: 50, max: "", commission: 14, fixedFee: 3 },
    ],
  };
  const result = calculatePricing("shopee", { ...common, price: 40 }, config);
  assert.equal(result.complete, false);
  assert.ok(result.missing.includes("faixa Shopee aplicável ao preço"));
});

test("taxas manuais vazias são calculadas explicitamente como zero", () => {
  const result = calculatePricing("mercadoLivre", common, {
    ...base,
    mlFixedFeeMode: "manual",
    commission: "",
    fixedFee: "",
  });
  assert.equal(result.complete, true);
  assert.equal(result.effectiveCommission, 0);
  assert.equal(result.effectiveFixedFee, 0);
  assert.equal(result.marketplaceTotal, 0);
});

test("Mercado Livre aplica o custo fixo automático por faixa abaixo de R$ 79", () => {
  const config = { ...base, commission: 14 };
  for (const [price, fee] of [
    [1000, 500],
    [1249, 625],
    [1250, 625],
    [1899, 625],
    [1900, 665],
    [4899, 665],
    [4900, 775],
    [7899, 775],
    [7900, 0],
  ]) {
    assert.equal(
      calculatePricing("mercadoLivre", common, config, price).effectiveFixedFee,
      fee,
      `preço ${price}`,
    );
  }
  const boundaries = getPriceBoundaries("mercadoLivre", config);
  for (const value of [1250, 1900, 4900, 7900])
    assert.ok(boundaries.includes(value));
  assert.equal(
    calculatePricing(
      "mercadoLivre",
      common,
      {
        ...config,
        mlFixedFeeMode: "none",
      },
      3000,
    ).effectiveFixedFee,
    0,
  );
  assert.equal(
    calculatePricing(
      "mercadoLivre",
      common,
      {
        ...config,
        mlFixedFeeMode: "manual",
        fixedFee: 5,
      },
      3000,
    ).effectiveFixedFee,
    500,
  );
});

test("Mercado Livre usa o preço com desconto da loja no frete grátis obrigatório", () => {
  const config = {
    ...base,
    mlFixedFeeMode: "none",
    sellerDiscountPct: 10,
    sellerShippingCost: 20,
  };
  const discounted = calculatePricing("mercadoLivre", common, config, 7900);
  assert.equal(discounted.revenue, 7110);
  assert.equal(discounted.mandatoryFreeShipping, false);
  assert.equal(discounted.freeShippingActive, false);
  const boundary = getPriceBoundaries("mercadoLivre", config).at(-1);
  assert.equal(
    calculatePricing("mercadoLivre", common, config, boundary)
      .mandatoryFreeShipping,
    true,
  );
  assert.equal(
    calculatePricing("mercadoLivre", common, config, boundary - 1)
      .mandatoryFreeShipping,
    false,
  );
});

test("alerta de mudança de faixa informa o preço onde ela acontece", () => {
  const config = { ...base, mlFixedFeeMode: "none", sellerShippingCost: 25 };
  const cliff = detectPriceCliff("mercadoLivre", common, config, 7899);
  assert.equal(cliff.fromPrice, 7899);
  assert.equal(cliff.toPrice, 7900);
  assert.equal(cliff.loss, 2499);
});

test("margem usa a mesma precisão em todos os canais", () => {
  const sale = {
    ...common,
    price: 44.9,
    productCost: 23,
    packaging: 0,
    tax: 4,
  };
  const config = { ...base, commission: 20, fixedFee: 4.5 };
  const shein = calculatePricing("shein", sale, config);
  const shopee = calculatePricing("shopee", sale, {});
  assert.equal(shein.profit, shopee.profit);
  assert.equal(shein.margin, shopee.margin);
});
