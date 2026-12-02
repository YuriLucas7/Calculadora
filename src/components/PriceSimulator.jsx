import {
  calculatePricing,
  getPriceBoundaries,
} from "../services/pricingEngine";
import { formatMoney, formatPercent } from "../utils/money";

const commercialPrice = (cents) => Math.ceil((cents + 10) / 100) * 100 - 10;

export default function PriceSimulator({
  channelId,
  common,
  config,
  result,
  target,
}) {
  if (!result.complete) return null;
  const boundaryPrices = getPriceBoundaries(channelId, config).flatMap(
    (boundary) => [boundary - 1, boundary],
  );
  const candidates = [
    result.price,
    target?.price,
    target?.price ? commercialPrice(target.price) : null,
    commercialPrice(result.price + 1),
    commercialPrice(result.price + 501),
    commercialPrice(result.price + 1001),
    ...boundaryPrices,
  ];
  const rows = [...new Set(candidates.filter((value) => value > 0))]
    .sort((a, b) => a - b)
    .map((price) => calculatePricing(channelId, common, config, price))
    .filter((item) => item.complete)
    .slice(0, 8);

  return (
    <details className="price-simulator">
      <summary>
        <span>
          <i className="bi bi-graph-up-arrow" /> Simular outros preços
        </span>
        <small>{rows.length} alternativas</small>
      </summary>
      <div className="price-table-wrap">
        <table className="price-table">
          <thead>
            <tr>
              <th>Preço</th>
              <th>Lucro</th>
              <th>Margem</th>
              <th>Situação</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const isCurrent = item.price === result.price;
              const reachesTarget =
                target &&
                (common.targetType === "margin"
                  ? item.margin >= (Number(common.targetValue) || 0)
                  : item.profit >=
                    Math.round((Number(common.targetValue) || 0) * 100));
              return (
                <tr key={item.price} className={isCurrent ? "current" : ""}>
                  <td>{formatMoney(item.price)}</td>
                  <td className={item.profit >= 0 ? "value-good" : "value-bad"}>
                    {formatMoney(item.profit)}
                  </td>
                  <td>{formatPercent(item.margin)}</td>
                  <td>
                    <span
                      className={`table-status ${isCurrent ? "current" : reachesTarget ? "target" : item.profit >= 0 ? "positive" : "negative"}`}
                    >
                      {isCurrent
                        ? "Atual"
                        : reachesTarget
                          ? "Meta atingida"
                          : item.profit >= 0
                            ? item.band
                            : "Prejuízo"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}
