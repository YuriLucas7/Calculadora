import { formatMoney, formatPercent } from "../utils/money";
import MarketplaceLogo from "./MarketplaceLogo";
import ComparisonExport from "./ComparisonExport";

export default function ComparisonOverview({
  computed,
  marketplaces,
  activeChannel,
  onSelect,
  product,
}) {
  return (
    <section className="comparison-overview" aria-labelledby="comparison-title">
      <div className="compact-heading">
        <div>
          <span className="eyebrow">Visão geral</span>
          <h2 id="comparison-title">Compare os canais</h2>
        </div>
        <small>Clique em um canal para abrir os detalhes.</small>
      </div>
      <div className="overview-grid">
        {Object.entries(marketplaces).map(([id, item]) => {
          const { result } = computed[id];
          return (
            <button
              type="button"
              className={`overview-card ${activeChannel === id ? "active" : ""}`}
              onClick={() => onSelect(id)}
              key={id}
            >
              <MarketplaceLogo
                channelId={id}
                marketplace={item}
                className="mini-logo"
              />
              <span className="overview-name">{item.name}</span>
              <span
                className={`overview-profit ${result.complete && result.profit >= 0 ? "good" : result.complete ? "bad" : "pending"}`}
              >
                {result.complete ? formatMoney(result.profit) : "Configurar"}
              </span>
              <span className="overview-margin">
                {result.complete
                  ? `${formatPercent(result.margin)} margem`
                  : result.missing.slice(0, 1).join("")}
              </span>
            </button>
          );
        })}
      </div>
      {Object.values(computed).some(({ result }) => result.price > 0) && (
        <ComparisonExport
          computed={computed}
          marketplaces={marketplaces}
          product={product}
        />
      )}
    </section>
  );
}
