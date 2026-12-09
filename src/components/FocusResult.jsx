import ChannelConfig from "./ChannelConfig";
import DiagnosticsPanel from "./DiagnosticsPanel";
import MarketplaceLogo from "./MarketplaceLogo";
import MercadoLivreQuickControls from "./MercadoLivreQuickControls";
import TikTokShippingQuickControl from "./TikTokShippingQuickControl";
import ShopeeQuickControls from "./ShopeeQuickControls";
import PriceSimulator from "./PriceSimulator";
import PayoutComparison from "./PayoutComparison";
import SheinFulfillmentControl from "./SheinFulfillmentControl";
import { formatMoney, formatPercent } from "../utils/money";

function openSettings(id) {
  const details = document.getElementById(id);
  if (!details) return;
  details.open = true;
  details.querySelector("summary")?.focus({ preventScroll: true });
  details.scrollIntoView({ block: "nearest" });
}

export default function FocusResult({
  channelId,
  marketplace,
  result,
  breakEven,
  target,
  suggested,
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
  const deductions = [...result.marketplaceFees, ...result.ownCosts].filter(
    ([, value]) => value !== 0,
  );
  const isManualChannel = !marketplace.verified;
  const { productAndPackaging, tax, commonExtras, outsideCosts } =
    result.costSummary;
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
                : channelId === "shopee"
                  ? "Confira no extrato"
                  : "Taxas informadas"}
          </span>
        </header>

        {isManualChannel &&
          zeroRates.length > 0 &&
          (channelId !== "shopee" || result.complete) && (
            <div className="zero-rate-alert">
              <i className="bi bi-info-circle" />
              <span>
                Cálculo ativo usando <strong>{zeroRates.join(" e ")}</strong>.
                {channelId === "shopee" &&
                  " O lucro pode ficar acima do real se houver cobranças na sua conta."}{" "}
                <button
                  className="btn btn-link p-0"
                  type="button"
                  onClick={() => openSettings("active-channel-rules")}
                >
                  Conferir taxas
                </button>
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

        {channelId === "shopee" && (
          <ShopeeQuickControls
            values={values}
            result={result}
            onChange={onChange}
          />
        )}

        {channelId === "shein" && (
          <SheinFulfillmentControl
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
              {result.complete && result.roi != null
                ? formatPercent(result.roi)
                : "—"}
            </strong>
          </div>
        </div>

        {result.complete && (
          <div
            className="cost-snapshot"
            aria-label="Custos descontados depois do repasse"
          >
            <div>
              <span>Produto e embalagem</span>
              <strong>{formatMoney(productAndPackaging)}</strong>
            </div>
            <div>
              <span>Imposto</span>
              <strong>{formatMoney(tax)}</strong>
            </div>
            <div>
              <span>Custos extras</span>
              <strong>{formatMoney(commonExtras + outsideCosts)}</strong>
            </div>
            {(commonExtras > 0 || outsideCosts > 0) && (
              <div className="cost-snapshot-actions d-print-none">
                {commonExtras > 0 && (
                  <button
                    type="button"
                    className="btn btn-link p-0"
                    onClick={() => openSettings("common-extra-costs")}
                  >
                    Editar outros custos
                  </button>
                )}
                {outsideCosts > 0 && (
                  <button
                    type="button"
                    className="btn btn-link p-0"
                    onClick={() => openSettings("active-channel-rules")}
                  >
                    Editar custos pagos fora
                  </button>
                )}
              </div>
            )}
          </div>
        )}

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
            <strong>{suggested ? formatMoney(suggested.price) : "—"}</strong>
            <small>
              {suggested
                ? `${formatPercent(suggested.margin)} de margem · ${formatMoney(suggested.profit)} de lucro`
                : "para atingir sua meta"}
            </small>
            {suggested && suggested.price !== target.price && (
              <small>Mínimo exato {formatMoney(target.price)}</small>
            )}
            {suggested &&
              suggested.price === target.price &&
              suggested.price % 100 !== 90 && (
                <small>
                  Preço mínimo mantido após conferir as tarifas e a meta.
                </small>
              )}
          </div>
        </div>

        {result.complete && (
          <PayoutComparison
            key={channelId}
            payout={result.payout}
            price={result.price}
          />
        )}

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
