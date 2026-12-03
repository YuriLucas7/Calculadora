import { formatMoney, formatPercent } from "../utils/money.js";

const cardWidth = 240;
const cardHeight = 88;
const spacing = 12;
const padding = 14;
const scale = 3;

async function loadLogo(id, color) {
  const source = document.querySelector(
    `.overview-card .marketplace-logo-${id} svg`,
  );
  if (!source) return null;

  const svg = source.cloneNode(true);
  svg.setAttribute("color", color);
  const { width, height } = source.viewBox.baseVal;
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;

  try {
    await image.decode();
    return image;
  } catch {
    return null;
  }
}

export async function createComparisonImage({ computed, marketplaces }) {
  const channels = Object.entries(marketplaces);
  const logos = await Promise.all(
    channels.map(([id, marketplace]) => loadLogo(id, marketplace.textColor)),
  );
  const width = 2 * padding + 2 * cardWidth + spacing;
  const height =
    2 * padding +
    Math.ceil(channels.length / 2) * (cardHeight + spacing) -
    spacing;
  const dark = document.documentElement.dataset.bsTheme === "dark";
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Não foi possível desenhar a imagem.");
  ctx.scale(scale, scale);

  function roundedBox(x, y, w, h, radius, background, border) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = background;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.stroke();
    }
  }

  function write(text, x, y, size, weight, color, maxWidth) {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px system-ui, sans-serif`;
    ctx.fillText(text, x, y, maxWidth);
  }

  ctx.fillStyle = dark ? "#171d27" : "#ffffff";
  ctx.fillRect(0, 0, width, height);

  channels.forEach(([id, marketplace], index) => {
    const { result } = computed[id];
    const x = padding + (index % 2) * (cardWidth + spacing);
    const y = padding + Math.floor(index / 2) * (cardHeight + spacing);
    roundedBox(
      x,
      y,
      cardWidth,
      cardHeight,
      12,
      dark ? "#141a23" : "#fafbfc",
      dark ? "#303949" : "#e7eaf0",
    );
    roundedBox(x + 14, y + 24, 40, 40, 10, marketplace.color);

    const logo = logos[index];
    if (logo) {
      const logoHeight = (28 * logo.naturalHeight) / logo.naturalWidth;
      ctx.drawImage(logo, x + 20, y + 44 - logoHeight / 2, 28, logoHeight);
    } else {
      ctx.textAlign = "center";
      write(
        id === "shein" ? "S" : marketplace.short,
        x + 34,
        y + 50,
        17,
        800,
        marketplace.textColor,
        32,
      );
      ctx.textAlign = "left";
    }

    const textX = x + 66;
    const textWidth = cardWidth - 80;
    const valueColor = result.complete
      ? result.profit >= 0
        ? dark
          ? "#65dcb7"
          : "#14775d"
        : dark
          ? "#ff9aa7"
          : "#b63e4f"
      : dark
        ? "#f0c678"
        : "#85601d";
    write(
      marketplace.name,
      textX,
      y + 25,
      13,
      750,
      dark ? "#aab4c4" : "#6b7484",
      textWidth,
    );
    write(
      result.complete ? formatMoney(result.profit) : "Configurar",
      textX,
      y + 48,
      20,
      850,
      valueColor,
      textWidth,
    );
    write(
      result.complete
        ? `${formatPercent(result.margin)} margem`
        : result.missing[0] || "",
      textX,
      y + 68,
      13,
      400,
      dark ? "#aab4c4" : "#626e80",
      textWidth,
    );
  });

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
