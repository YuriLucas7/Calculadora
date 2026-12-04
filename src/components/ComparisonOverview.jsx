import { formatMoney, formatPercent } from "../utils/money";
import MarketplaceLogo from "./MarketplaceLogo";

export default function ComparisonOverview({
  computed,
  marketplaces,
  activeChannel,
  onSelect,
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
              {id === "shopee" &&
                (result.effectiveCommission === 0 ||
                  result.effectiveFixedFee === 0) && (
                  <span className="overview-fee-note">
                    {result.effectiveCommission === 0 ? "Comissão 0%" : ""}
                    {result.effectiveCommission === 0 &&
                    result.effectiveFixedFee === 0
                      ? " · "
                      : ""}
                    {result.effectiveFixedFee === 0 ? "Tarifa R$ 0,00" : ""}
                  </span>
                )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
