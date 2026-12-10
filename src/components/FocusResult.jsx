import ChannelConfig from "./ChannelConfig";
import CostAudit from "./CostAudit";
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
  const isManualChannel = !marketplace.verified;
  const zeroRates = [
    result.effectiveCommission === 0 ? "comissão de 0%" : null,
    result.effectiveFixedFee === 0 ? "tarifa fixa de R$ 0,00" : null,
  ].filter(Boolean);

  return (
    <section
      id="marketplace-result"
      className="result-panel"
      aria-labelledby="result-title"
    >
      <div className="channel-tabs" role="group" aria-label="Marketplace">
        {Object.entries(marketplaces).map(([id, item]) => (
          <button
            key={id}
            type="button"
            aria-pressed={channelId === id}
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
            <h2 id="result-title" tabIndex={-1}>
              {marketplace.name}
            </h2>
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

        <dl
          className={`result-ledger ${status}`}
          aria-label="Resultado por venda"
        >
          <div className="ledger-profit">
            <dt>Lucro líquido</dt>
            <dd>{result.complete ? formatMoney(result.profit) : "—"}</dd>
          </div>
          <div className="ledger-payout">
            <dt>Repasse estimado</dt>
            <dd>{result.price > 0 ? formatMoney(result.payout) : "—"}</dd>
          </div>
          <div>
            <dt>Margem</dt>
            <dd>{result.complete ? formatPercent(result.margin) : "—"}</dd>
          </div>
          <div>
            <dt>ROI</dt>
            <dd>
              {result.complete && result.roi != null
                ? formatPercent(result.roi)
                : "—"}
            </dd>
          </div>
        </dl>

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

        <div className="quick-metrics">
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

        {cliff && (
          <div className="cliff-alert">
            <i className="bi bi-graph-down-arrow" />
            <span>
              Mudança de faixa: de {formatMoney(cliff.fromPrice)} para{" "}
              {formatMoney(cliff.toPrice)} o lucro cai{" "}
              <strong>{formatMoney(cliff.loss)}</strong>.
            </span>
          </div>
        )}

        <CostAudit
          result={result}
          common={common}
          onEditCommon={() => openSettings("common-extra-costs")}
          onEditChannel={() => openSettings("active-channel-rules")}
        />

        {result.complete && (
          <PayoutComparison
            key={channelId}
            payout={result.payout}
            price={result.price}
          />
        )}

        <DiagnosticsPanel
          result={result}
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
