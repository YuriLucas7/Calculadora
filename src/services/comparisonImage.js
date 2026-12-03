import { formatMoney, formatPercent } from "../utils/money.js";

const width = 1120;
const padding = 36;
const gap = 20;
const cardWidth = (width - padding * 2 - gap) / 2;
const rowHeight = 29;

function channelDetails({ result, breakEven, target }) {
  const { complete } = result;
  const amount = (value) => (complete ? formatMoney(value) : "—");
  return [
    ["Preço de venda", result.price > 0 ? formatMoney(result.price) : "—"],
    ["Lucro líquido", amount(result.profit)],
    ["Margem sobre a receita", complete ? formatPercent(result.margin) : "—"],
    ["Repasse estimado", amount(result.payout)],
    ["ROI", complete && result.roi != null ? formatPercent(result.roi) : "—"],
    ["Receita após desconto da loja", amount(result.revenue)],
    ["Desconto da loja", amount(result.sellerDiscount)],
    ["Desconto da plataforma", amount(result.platformDiscount)],
    ["Preço de equilíbrio", breakEven ? formatMoney(breakEven.price) : "—"],
    ["Preço mínimo para a meta", target ? formatMoney(target.price) : "—"],
    [
      "Comissão aplicada",
      complete ? formatPercent(result.effectiveCommission) : "—",
    ],
    [
      "Frete grátis ao comprador",
      result.freeShippingActive ? "Ativo" : "Desativado",
    ],
    ["Total de tarifas do canal", amount(result.marketplaceTotal)],
    ...result.marketplaceFees.map(([label, value]) => [label, amount(value)]),
    ["Créditos no repasse", amount(result.marketplaceCredits)],
    ["Total de custos próprios", amount(result.ownTotal)],
    ...result.ownCosts.map(([label, value]) => [label, amount(value)]),
  ];
}

export async function createComparisonImage({
  computed,
  marketplaces,
  product,
}) {
  const cards = Object.entries(marketplaces).map(([id, marketplace]) => ({
    marketplace,
    result: computed[id].result,
    rows: channelDetails(computed[id]),
  }));
  const cardHeight =
    103 + Math.max(...cards.map(({ rows }) => rows.length)) * rowHeight;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = 176 + Math.ceil(cards.length / 2) * (cardHeight + gap) + 30;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Não foi possível desenhar a imagem.");

  function write(
    value,
    x,
    y,
    { size = 18, color = "#26324a", bold = false, max, right = false } = {},
  ) {
    ctx.font = `${bold ? 700 : 400} ${size}px system-ui, sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = right ? "right" : "left";
    let label = String(value ?? "");
    if (max && ctx.measureText(label).width > max) {
      const chars = Array.from(label);
      while (chars.length && ctx.measureText(chars.join("") + "…").width > max)
        chars.pop();
      label = chars.join("") + "…";
    }
    ctx.fillText(label, x, y);
  }

  ctx.fillStyle = "#eef1fb";
  ctx.fillRect(0, 0, width, canvas.height);
  ctx.fillStyle = "#231647";
  ctx.fillRect(0, 0, width, 151);
  write("COMPARATIVO DE MARKETPLACES", padding, 42, {
    color: "#c9b6ff",
    bold: true,
  });
  write(
    (product || "").trim().slice(0, 200) || "Simulação de venda",
    padding,
    95,
    {
      size: 37,
      color: "#ffffff",
      bold: true,
      max: width - padding * 2,
    },
  );
  write(
    "Estimativas por venda  •  " + new Date().toLocaleDateString("pt-BR"),
    padding,
    127,
    {
      color: "#dfd6f6",
    },
  );

  cards.forEach(({ marketplace, result, rows }, index) => {
    const x = padding + (index % 2) * (cardWidth + gap);
    const y = 170 + Math.floor(index / 2) * (cardHeight + gap);
    ctx.fillStyle = "#fff";
    ctx.fillRect(x, y, cardWidth, cardHeight);
    ctx.fillStyle = marketplace.color;
    ctx.fillRect(x, y, cardWidth, 7);
    write(marketplace.name, x + 20, y + 43, { size: 28, bold: true });
    write(
      result.complete ? result.band : `Pendente: ${result.missing.join(", ")}`,
      x + 20,
      y + 70,
      {
        size: 17,
        color: result.complete ? "#52617b" : "#9f2940",
        max: cardWidth - 40,
      },
    );

    rows.forEach(([label, value], row) => {
      const top = y + 86 + row * rowHeight;
      if (row % 2 === 0 || row === 1) {
        ctx.fillStyle = row < 3 ? "#f0ebff" : "#f5f7fc";
        ctx.fillRect(x + 10, top, cardWidth - 20, rowHeight);
      }
      const valueColor =
        row === 1 && result.complete
          ? result.profit < 0
            ? "#a22640"
            : "#126747"
          : "#26324a";
      write(label, x + 20, top + 21, { bold: row < 4, max: cardWidth - 204 });
      write(value, x + cardWidth - 20, top + 21, {
        bold: row < 4,
        right: true,
        color: valueColor,
        max: 160,
      });
    });
  });

  write(
    "Taxas e custos seguem os valores configurados na calculadora.",
    padding,
    canvas.height - 22,
    {
      size: 16,
      color: "#52617b",
    },
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Não foi possível gerar o PNG."));
        return;
      }
      resolve(
        new File([blob], "comparativo-marketplaces.png", { type: "image/png" }),
      );
    }, "image/png");
  });
}
