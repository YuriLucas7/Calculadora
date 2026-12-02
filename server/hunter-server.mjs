import { createServer } from "node:http";

const PORT = Number(process.env.PORT) || 8787;
const ACCESS_TOKEN = process.env.MERCADO_LIVRE_ACCESS_TOKEN || "";
const ALLOWED_ORIGINS = (process.env.HUNTER_ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const RATE_LIMIT = 60;
const WINDOW_MS = 60_000;
const requests = new Map();

const json = (response, status, payload, origin = "") => {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...(origin
      ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" }
      : {}),
  });
  response.end(JSON.stringify(payload));
};

const allowedOrigin = (request) => {
  const origin = request.headers.origin || "";
  if (!origin) return "";
  if (!ALLOWED_ORIGINS.length && process.env.NODE_ENV !== "production") {
    return origin;
  }
  return ALLOWED_ORIGINS.includes(origin) ? origin : null;
};

const withinRateLimit = (request) => {
  const key = request.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = requests.get(key);
  if (!entry || now - entry.startedAt >= WINDOW_MS) {
    requests.set(key, { count: 1, startedAt: now });
    return true;
  }
  entry.count += 1;
  return entry.count <= RATE_LIMIT;
};

const normalizeResult = (item) => ({
  id: item.id,
  title: item.title,
  price: Number(item.price) || 0,
  original_price: Number(item.original_price) || null,
  thumbnail: item.thumbnail,
  permalink: item.permalink,
  condition: item.condition,
  shipping: { free_shipping: Boolean(item.shipping?.free_shipping) },
  seller: { nickname: item.seller?.nickname || "" },
  installments: item.installments
    ? {
        quantity: item.installments.quantity,
        amount: item.installments.amount,
      }
    : null,
});

const server = createServer(async (request, response) => {
  const origin = allowedOrigin(request);
  if (origin === null) {
    json(response, 403, { error: "Origem não permitida." });
    return;
  }

  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": origin || "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    });
    response.end();
    return;
  }

  if (request.method !== "GET") {
    json(response, 405, { error: "Método não permitido." }, origin);
    return;
  }

  const url = new URL(request.url, `http://${request.headers.host}`);
  if (url.pathname === "/health") {
    json(
      response,
      200,
      {
        status: "ok",
        providers: {
          mercadoLivre: ACCESS_TOKEN ? "ready" : "credentials_required",
        },
      },
      origin,
    );
    return;
  }

  if (url.pathname !== "/api/hunter/search") {
    json(response, 404, { error: "Rota não encontrada." }, origin);
    return;
  }

  if (!withinRateLimit(request)) {
    json(
      response,
      429,
      { error: "Muitas buscas. Tente novamente em instantes." },
      origin,
    );
    return;
  }

  const marketplace = url.searchParams.get("marketplace");
  const query = (url.searchParams.get("q") || "").trim();
  const limit = Math.min(
    50,
    Math.max(1, Number(url.searchParams.get("limit")) || 24),
  );

  if (marketplace !== "mercadoLivre") {
    json(response, 400, { error: "Marketplace ainda não conectado." }, origin);
    return;
  }
  if (query.length < 2 || query.length > 120) {
    json(response, 400, { error: "Pesquisa inválida." }, origin);
    return;
  }
  if (!ACCESS_TOKEN) {
    json(
      response,
      503,
      { error: "Credenciais do Mercado Livre não configuradas." },
      origin,
    );
    return;
  }

  try {
    const endpoint = new URL("https://api.mercadolibre.com/sites/MLB/search");
    endpoint.searchParams.set("q", query);
    endpoint.searchParams.set("limit", String(limit));
    const marketplaceResponse = await fetch(endpoint, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${ACCESS_TOKEN}`,
      },
    });
    if (!marketplaceResponse.ok) {
      json(
        response,
        marketplaceResponse.status,
        { error: "Falha ao consultar o marketplace." },
        origin,
      );
      return;
    }
    const payload = await marketplaceResponse.json();
    json(
      response,
      200,
      { results: (payload.results || []).map(normalizeResult) },
      origin,
    );
  } catch {
    json(response, 502, { error: "Marketplace indisponível." }, origin);
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Hunter API ativa na porta ${PORT}`);
});
