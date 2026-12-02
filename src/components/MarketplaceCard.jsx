import { formatMoney, formatPercent } from "../utils/money";
import ChannelConfig from "./ChannelConfig";

const Breakdown = ({ title, items }) => (
  <div className="breakdown">
    <div className="breakdown-title">{title}</div>
    {items
      .filter(([, value]) => value !== 0)
      .map(([label, value]) => (
        <div className="breakdown-row" key={label}>
          <span>{label}</span>
          <strong>- {formatMoney(value)}</strong>
        </div>
      ))}
    {!items.some(([, value]) => value !== 0) && (
      <div className="empty-line">Nenhum valor informado</div>
    )}
  </div>
);

export default function MarketplaceCard({
  channelId,
  marketplace,
  result,
  breakEven,
  target,
  cliff,
  values,
  onChange,
}) {
  const status = !result.complete
    ? "incomplete"
    : result.profit >= 0
      ? "positive"
      : "negative";
  return (
    <article className={`marketplace-card status-${status}`}>
      <header className="marketplace-header">
        <span
          className="marketplace-logo"
          style={{
            background: marketplace.color,
            color: marketplace.textColor,
          }}
        >
          {marketplace.short}
        </span>
        <div className="marketplace-title">
          <h3>{marketplace.name}</h3>
          <span
            className={`source-status ${marketplace.verified ? "verified" : "manual"}`}
          >
            <i
              className={`bi ${marketplace.verified ? "bi-patch-check-fill" : "bi-pencil-square"}`}
            />
            {marketplace.verified ? "Regra verificada" : "Requer conferência"}
          </span>
        </div>
      </header>

      {!result.complete && (
        <div className="missing-alert">
          <i className="bi bi-exclamation-circle" />
          <span>
            Falta preencher: <strong>{result.missing.join(", ")}</strong>.
            Resultado ainda não confirmado.
          </span>
        </div>
      )}

      <div className="primary-metrics">
        <div>
          <span>Preço simulado</span>
          <strong>{formatMoney(result.price)}</strong>
        </div>
        <div>
          <span>Repasse estimado</span>
          <strong>{formatMoney(result.payout)}</strong>
        </div>
      </div>
      <div className={`profit-block ${status}`}>
        <div>
          <span>Lucro estimado</span>
          <strong>{result.complete ? formatMoney(result.profit) : "—"}</strong>
        </div>
        <div>
          <span>Margem sobre receita</span>
          <strong>
            {result.complete ? formatPercent(result.margin) : "—"}
          </strong>
        </div>
      </div>

      <div className="minimums">
        <div>
          <span>Preço de equilíbrio</span>
          <strong>
            {result.complete && breakEven ? formatMoney(breakEven.price) : "—"}
          </strong>
        </div>
        <div>
          <span>Preço para a meta</span>
          <strong>
            {result.complete && target ? formatMoney(target.price) : "—"}
          </strong>
        </div>
      </div>

      {cliff && (
        <div className="cliff-alert">
          <i className="bi bi-graph-down-arrow" />
          <span>
            Ao subir R$ 0,01 nesta fronteira, a sobra cai{" "}
            {formatMoney(cliff.loss)} ({cliff.from} → {cliff.to}).
          </span>
        </div>
      )}

      <div className="revenue-strip">
        <span>Receita após desconto da loja</span>
        <strong>{formatMoney(result.revenue)}</strong>
        {result.platformDiscount > 0 && (
          <small>
            Desconto da plataforma: {formatMoney(result.platformDiscount)} (não
            deduzido)
          </small>
        )}
      </div>
      <Breakdown title="Descontos no repasse" items={result.marketplaceFees} />
      <Breakdown title="Custos próprios e externos" items={result.ownCosts} />
      <div className="card-total">
        <span>Total de custos</span>
        <strong>
          {formatMoney(result.marketplaceTotal + result.ownTotal)}
        </strong>
      </div>

      <ChannelConfig
        channelId={channelId}
        marketplace={marketplace}
        values={values}
        onChange={onChange}
      />
    </article>
  );
}
