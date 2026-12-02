import ChannelConfig from "./ChannelConfig";
import DiagnosticsPanel from "./DiagnosticsPanel";
import MarketplaceLogo from "./MarketplaceLogo";
import MercadoLivreQuickControls from "./MercadoLivreQuickControls";
import TikTokShippingQuickControl from "./TikTokShippingQuickControl";
import PriceSimulator from "./PriceSimulator";
import { formatMoney, formatPercent } from "../utils/money";

const commercialPrice = (cents) => {
  if (!cents) return null;
  return Math.ceil((cents + 10) / 100) * 100 - 10;
};

export default function FocusResult({
  channelId,
  marketplace,
  result,
  breakEven,
  target,
  cliff,
  values,
  onChange,
  marketplaces,
  onSelectChannel,
  common,
  mode,
  bestChannelName,
}) {
  const status = !result.complete
    ? "incomplete"
    : result.profit >= 0
      ? "positive"
      : "negative";
  const roiBase = result.ownCosts
    .filter(([label]) =>
      ["Custo do produto/kit", "Embalagem", "Custos pagos fora"].includes(
        label,
      ),
    )
    .reduce((sum, [, value]) => sum + value, 0);
  const roi = roiBase > 0 ? (result.profit / roiBase) * 100 : 0;
  const deductions = [...result.marketplaceFees, ...result.ownCosts].filter(
    ([, value]) => value !== 0,
  );
  const isManualChannel = !marketplace.verified;
  const zeroRates = [
    result.effectiveCommission === 0 ? "comissão de 0%" : null,
    result.effectiveFixedFee === 0 ? "tarifa fixa de R$ 0,00" : null,
  ].filter(Boolean);

  return (
    <section className="result-panel" aria-labelledby="result-title">
      <div className="channel-tabs" role="tablist" aria-label="Marketplace">
        {Object.entries(marketplaces).map(([id, item]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={channelId === id}
            className={channelId === id ? "active" : ""}
            onClick={() => onSelectChannel(id)}
          >
            <MarketplaceLogo channelId={id} marketplace={item} />
            <strong>{item.name}</strong>
          </button>
        ))}
      </div>

      <div className="result-content">
        <header className="result-heading">
          <div>
            <span className="eyebrow">Resultado por venda</span>
            <h2 id="result-title">{marketplace.name}</h2>
          </div>
          <span
            className={`source-status ${marketplace.verified ? "verified" : "manual"}`}
          >
            <i
              className={`bi ${marketplace.verified ? "bi-patch-check-fill" : "bi-pencil-square"}`}
            />
            {marketplace.verified
              ? "Regra verificada"
              : result.effectiveCommission === 0 &&
                  result.effectiveFixedFee === 0
                ? "Taxas atuais: zero"
                : "Taxas informadas"}
          </span>
        </header>

        {isManualChannel && zeroRates.length > 0 && (
          <div className="zero-rate-alert">
            <i className="bi bi-info-circle" />
            <span>
              Cálculo ativo usando <strong>{zeroRates.join(" e ")}</strong>.
              Ajuste nas regras do canal se sua conta cobrar esses valores.
            </span>
          </div>
        )}

        {!result.complete && (
          <div className="missing-alert">
            <i className="bi bi-exclamation-circle" />
            <span>
              Preencha <strong>{result.missing.join(", ")}</strong> para
              confirmar o resultado.
            </span>
          </div>
        )}

        {channelId === "mercadoLivre" && (
          <MercadoLivreQuickControls
            values={values}
            result={result}
            onChange={onChange}
          />
        )}

        {channelId === "tiktok" && (
          <TikTokShippingQuickControl
            values={values}
            result={result}
            onChange={onChange}
          />
        )}

        <div className={`hero-result ${status}`}>
          <div className="profit-main">
            <span>Lucro líquido</span>
            <strong>
              {result.complete ? formatMoney(result.profit) : "—"}
            </strong>
            <small>
              {result.complete
                ? result.profit >= 0
                  ? "Sobra estimada por venda"
                  : "Prejuízo estimado por venda"
                : "Aguardando dados"}
            </small>
          </div>
          <div className="metric-side">
            <span>Margem</span>
            <strong>
              {result.complete ? formatPercent(result.margin) : "—"}
            </strong>
          </div>
          <div className="metric-side">
            <span>ROI</span>
            <strong>
              {result.complete && roiBase > 0 ? formatPercent(roi) : "—"}
            </strong>
          </div>
        </div>

        <div className="quick-metrics">
          <div>
            <span>Repasse estimado</span>
            <strong>{formatMoney(result.payout)}</strong>
          </div>
          <div>
            <span>Sem prejuízo</span>
            <strong>
              {result.complete && breakEven
                ? formatMoney(breakEven.price)
                : "—"}
            </strong>
          </div>
          <div className="recommended">
            <span>Preço sugerido</span>
            <strong>
              {result.complete && target
                ? formatMoney(commercialPrice(target.price))
                : "—"}
            </strong>
            <small>
              {target
                ? `mínimo exato ${formatMoney(target.price)}`
                : "para atingir sua meta"}
            </small>
          </div>
        </div>

        {cliff && (
          <div className="cliff-alert">
            <i className="bi bi-graph-down-arrow" />
            <span>
              Atenção à mudança de faixa: subir R$ 0,01 reduz a sobra em{" "}
              {formatMoney(cliff.loss)}.
            </span>
          </div>
        )}

        <DiagnosticsPanel
          result={result}
          cliff={cliff}
          target={target}
          common={common}
          bestChannelName={bestChannelName}
        />

        <PriceSimulator
          channelId={channelId}
          common={common}
          config={values}
          result={result}
          target={target}
        />

        <details className="operation-summary">
          <summary>
            <span>
              <i className="bi bi-receipt" /> Ver resumo da operação
            </span>
            <strong>
              {formatMoney(result.marketplaceTotal + result.ownTotal)}
            </strong>
          </summary>
          <div className="summary-body">
            <div className="summary-line positive-line">
              <span>Preço após desconto da loja</span>
              <strong>{formatMoney(result.revenue)}</strong>
            </div>
            {result.marketplaceCredits > 0 && (
              <div className="summary-line credit-line">
                <span>Rebates / créditos</span>
                <strong>+ {formatMoney(result.marketplaceCredits)}</strong>
              </div>
            )}
            {deductions.map(([label, value], index) => (
              <div className="summary-line" key={`${label}-${index}`}>
                <span>{label}</span>
                <strong>- {formatMoney(value)}</strong>
              </div>
            ))}
            <div className="summary-line total-line">
              <span>Lucro líquido</span>
              <strong>
                {result.complete ? formatMoney(result.profit) : "—"}
              </strong>
            </div>
          </div>
        </details>

        <ChannelConfig
          channelId={channelId}
          marketplace={marketplace}
          values={values}
          onChange={onChange}
          mode={mode}
        />
      </div>
    </section>
  );
}
