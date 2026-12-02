export const toCents = (value) => Math.round((Number(value) || 0) * 100);
export const fromCents = (value) => value / 100;
export const roundCents = (value) => Math.round(value);

export const formatMoney = (cents) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(fromCents(cents || 0));

export const formatPercent = (value) =>
  new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(value || 0) + "%";
