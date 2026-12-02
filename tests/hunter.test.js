import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateMarketStats,
  MARKETPLACE_SEARCH_LINKS,
  searchMercadoLivre,
} from "../src/services/hunterService.js";

test("Hunter calcula mínimo, mediana, média e máximo", () => {
  const stats = calculateMarketStats([
    { price: 80 },
    { price: 20 },
    { price: 50 },
    { price: 30 },
  ]);
  assert.deepEqual(stats, {
    minimum: 20,
    maximum: 80,
    average: 45,
    median: 40,
  });
});

test("Hunter ignora preços inválidos nas estatísticas", () => {
  const stats = calculateMarketStats([
    { price: 10 },
    { price: 0 },
    { price: "" },
    { price: "invalido" },
  ]);
  assert.equal(stats.minimum, 10);
  assert.equal(stats.maximum, 10);
});

test("atalhos de pesquisa codificam o produto com segurança", () => {
  const link = MARKETPLACE_SEARCH_LINKS.shopee("kit potes & tampas");
  assert.match(link, /kit%20potes%20%26%20tampas/);
});

test("Hunter informa quando o conector do servidor não está configurado", async () => {
  await assert.rejects(
    searchMercadoLivre("kit potes"),
    /conector interno ainda não foi ativado/,
  );
});
