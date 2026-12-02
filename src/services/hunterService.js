const HUNTER_API_URL = (import.meta.env?.VITE_HUNTER_API_URL || "").replace(
  /\/$/,
  "",
);

export const MARKETPLACE_SEARCH_LINKS = {
  mercadoLivre: (query) =>
    `https://lista.mercadolivre.com.br/${encodeURIComponent(query)}`,
  tiktok: (query) =>
    `https://www.tiktok.com/search?q=${encodeURIComponent(query)}`,
  shein: (query) =>
    `https://br.shein.com/pdsearch/${encodeURIComponent(query)}/`,
  shopee: (query) =>
    `https://shopee.com.br/search?keyword=${encodeURIComponent(query)}`,
};

const normalizeThumbnail = (value) =>
  value?.replace(/^http:\/\//, "https://") || "";

export async function searchMercadoLivre(query, limit = 24, signal) {
  if (!HUNTER_API_URL) {
    throw new Error(
      "O conector interno ainda não foi ativado no servidor. Use os atalhos dos marketplaces enquanto isso.",
    );
  }

  const url = new URL(`${HUNTER_API_URL}/api/hunter/search`);
  url.searchParams.set("marketplace", "mercadoLivre");
  url.searchParams.set("q", query.trim());
  url.searchParams.set("limit", String(limit));

  const response = await fetch(url, {
    signal,
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      response.status === 503
        ? "O conector do Mercado Livre aguarda as credenciais oficiais."
        : "O servidor do Hunter não respondeu à busca agora.",
    );
  }

  const payload = await response.json();
  return (payload.results || []).map((item) => ({
    id: item.id,
    marketplace: "mercadoLivre",
    title: item.title,
    price: Number(item.price) || 0,
    originalPrice: Number(item.original_price) || null,
    thumbnail: normalizeThumbnail(item.thumbnail),
    url: item.permalink,
    condition: item.condition === "new" ? "Novo" : "Usado",
    freeShipping: Boolean(item.shipping?.free_shipping),
    seller: item.seller?.nickname || "Vendedor do Mercado Livre",
    installments: item.installments
      ? `${item.installments.quantity}x de R$ ${Number(item.installments.amount).toFixed(2).replace(".", ",")}`
      : "",
  }));
}

export function calculateMarketStats(items) {
  const prices = items
    .map((item) => Number(item.price))
    .filter((price) => price > 0)
    .sort((a, b) => a - b);
  if (!prices.length) return null;
  const middle = Math.floor(prices.length / 2);
  const median =
    prices.length % 2
      ? prices[middle]
      : (prices[middle - 1] + prices[middle]) / 2;
  return {
    minimum: prices[0],
    maximum: prices.at(-1),
    average: prices.reduce((sum, price) => sum + price, 0) / prices.length,
    median,
  };
}
