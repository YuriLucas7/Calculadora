export const SHEIN_SFS_FEE = 3;

export const MARKETPLACES = {
  mercadoLivre: {
    name: "Mercado Livre",
    short: "ML",
    color: "#ffe600",
    textColor: "#202020",
    verified: false,
    defaults: {
      commission: 14,
      premiumCommissionExtra: 5,
      fixedFee: 0,
      mlFixedFeeMode: "auto",
      shippingProgram: 0,
      listingType: "classico",
      logisticsMode: "Frete por conta do comprador",
    },
    note: "Usa 14% no Clássico e 19% no Premium como referência editável. Abaixo de R$ 79,00 o custo fixo por unidade é aplicado automaticamente (Flex e envio próprio). A partir de R$ 79,00 com desconto, o frete grátis é ativado automaticamente.",
  },
  tiktok: {
    name: "TikTok Shop",
    short: "TT",
    color: "#161823",
    textColor: "#fff",
    verified: true,
    defaults: {
      commission: 10,
      fixedFee: 4,
      shippingProgramEnabled: true,
      shippingProgram: 6,
      shippingProgramCap: 50,
    },
    note: "A comissão segue a faixa de preço. O Programa da Taxa de Envio começa ativo em 6%, com cobrança máxima de R$ 50 por item.",
  },
  shein: {
    name: "SHEIN",
    short: "SH",
    color: "#000000",
    textColor: "#fff",
    verified: true,
    defaults: {
      commission: 20,
      fixedFee: 0,
      shippingProgram: 0,
      sheinFulfillment: "own",
      sheinSfsFee: SHEIN_SFS_FEE,
    },
    note: "20% em vestuário feminino; altere para 18% nas demais categorias.",
  },
  shopee: {
    name: "Shopee",
    short: "SP",
    color: "#ee4d2d",
    textColor: "#fff",
    verified: false,
    defaults: { commission: 0, fixedFee: 0, shippingProgram: 0 },
    note: "A tabela de referência simula uma unidade vendida. Use as tarifas do seu extrato se tiver condições diferentes. Inclua a parcela de frete assumida pela loja quando houver.",
  },
};

export const SOURCE_LINKS = [
  {
    marketplace: "Mercado Livre",
    title: "Custos por vender e calculador de preços",
    url: "https://developers.mercadolivre.com.br/pt_br/gerenciamento-de-pagamentos/comissao-por-vender",
    effective: "estrutura consultada; atualização oficial em 03/09/2026",
    detail:
      "Referência inicial de 14% no Clássico e 19% no Premium; a taxa exata varia por categoria e o custo fixo depende da logística.",
  },
  {
    marketplace: "Mercado Livre",
    title: "Custo fixo por unidade abaixo de R$ 79",
    url: "https://lucroon.com.br/blog/tarifas-mercado-livre",
    effective: "regra de 02/03/2026; consultado em 10/12/2026",
    detail:
      "Flex e envio próprio: 50% do preço abaixo de R$ 12,50; R$ 6,25 até R$ 18,99; R$ 6,65 até R$ 48,99; R$ 7,75 até R$ 78,99. Coleta, Agência e Full não pagam custo fixo.",
  },
  {
    marketplace: "TikTok Shop",
    title: "Tarifa de Comissão da Plataforma",
    url: "https://seller-br.tiktok.com/university/essay?knowledge_id=24428156307201",
    effective: "vigente desde 15/07/2026",
    detail: "10% + R$ 4 abaixo de R$ 50; 6% + R$ 6 a partir de R$ 50.",
  },
  {
    marketplace: "TikTok Shop",
    title: "Programa de Taxas de Envio",
    url: "https://seller-br.tiktok.com/university/essay?default_language=pt-BR&knowledge_id=5665577566734097",
    effective: "consultado em 08/12/2026",
    detail:
      "A taxa de 6% usa o preço após desconto da loja e antes de subsídios da plataforma. A cobrança máxima é de R$ 50 por item.",
  },
  {
    marketplace: "SHEIN",
    title: "Política de Comissão",
    url: "https://m.shein.com/br/About-US-a-1420.html",
    effective: "20% desde 22/10/2025; 18% desde 01/03/2026",
    detail: "20% para vestuário feminino e 18% para demais categorias.",
  },
  {
    marketplace: "SHEIN",
    title: "Serviço de Fulfillment da SHEIN (SFS)",
    url: "https://seller-br.shein.com/sfs/",
    effective: "consultado em 04/12/2026",
    detail:
      "Taxa operacional publicada de R$ 3 por item vendido. Armazenagem e frete ao armazém podem gerar cobranças adicionais.",
  },
  {
    marketplace: "Shopee",
    title: "Tabela de comissão para CNPJ e CPF",
    url: "https://seller.shopee.com.br/edu/article/26839",
    effective: "confira na Central do Vendedor",
    detail:
      "Confira as faixas vigentes, a taxa por item e o adicional do CPF conforme sua conta.",
  },
  {
    marketplace: "Shopee",
    title: "Termos de Serviço — tarifas aplicáveis",
    url: "https://help.shopee.com.br/portal/4/article/77113-Termos-de-Servi%C3%A7o-da-Shopee",
    effective: "consultado em 02/12/2026",
    detail:
      "A tarifa principal exclui frete e cupons da loja; taxas variam por conta e forma de pagamento.",
  },
  {
    marketplace: "Shopee",
    title: "Programa de Marketing do Vendedor — comissão extra",
    url: "https://help.shopee.com.br/portal/4/article/76443-Programa-de-Afiliados-da-Shopee---Termos-e-Condi%C3%A7%C3%B5es",
    effective: "consultado em 02/12/2026",
    detail:
      "A comissão extra de afiliado usa o valor líquido após descontos, frete, cupons, Moedas Shopee e outros incentivos ao comprador.",
  },
];
