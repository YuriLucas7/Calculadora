import { formatMoney, formatPercent } from "../utils/money";

export default function DiagnosticsPanel({
  result,
  cliff,
  target,
  common,
  bestChannelName,
}) {
  const costs = [...result.marketplaceFees, ...result.ownCosts].filter(
    ([, value]) => value > 0,
  );
  const largest = costs.sort((a, b) => b[1] - a[1])[0];
  const targetReached =
    result.complete &&
    (common.targetType === "margin"
      ? result.margin >= (Number(common.targetValue) || 0)
      : result.profit >= Math.round((Number(common.targetValue) || 0) * 100));
  const diagnostics = [];
  if (!result.complete)
    diagnostics.push({
      type: "warning",
      icon: "bi-exclamation-triangle",
      text: `Complete: ${result.missing.join(", ")}.`,
    });
  if (largest && result.revenue > 0)
    diagnostics.push({
      type: "info",
      icon: "bi-pie-chart",
      text: `${largest[0]} representa ${formatPercent((largest[1] / result.revenue) * 100)} da receita.`,
    });
  if (result.sellerDiscount > 0)
    diagnostics.push({
      type: "warning",
      icon: "bi-ticket-perforated",
      text: `O desconto da loja reduz a receita em ${formatMoney(result.sellerDiscount)}.`,
    });
  if (cliff)
    diagnostics.push({
      type: "danger",
      icon: "bi-graph-down-arrow",
      text: `Mudança de faixa pode reduzir a sobra em ${formatMoney(cliff.loss)} ao subir R$ 0,01.`,
    });
  if (result.complete && target)
    diagnostics.push({
      type: targetReached ? "success" : "info",
      icon: targetReached ? "bi-check-circle" : "bi-bullseye",
      text: targetReached
        ? "O preço atual já alcança a meta informada."
        : `Para alcançar a meta, o mínimo calculado é ${formatMoney(target.price)}.`,
    });
  if (bestChannelName)
    diagnostics.push({
      type: "success",
      icon: "bi-trophy",
      text: `${bestChannelName} apresenta o maior lucro no cenário atual.`,
    });

  return (
    <div className="decision-panels">
      <section className="diagnostics-card">
        <h3>
          <i className="bi bi-stars" /> Diagnóstico
        </h3>
        <div className="diagnostic-list">
          {diagnostics.slice(0, 4).map((item, index) => (
            <div
              className={`diagnostic ${item.type}`}
              key={`${item.text}-${index}`}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </section>
      <details className="audit-card">
        <summary>
          <span>
            <i className="bi bi-calculator" /> Como chegamos ao resultado?
          </span>
          <small>Auditoria</small>
        </summary>
        <div className="audit-body">
          <div>
            <span>Receita considerada</span>
            <strong>
              {formatMoney(result.price)} − {formatMoney(result.sellerDiscount)}{" "}
              = {formatMoney(result.revenue)}
            </strong>
          </div>
          <div>
            <span>Repasse</span>
            <strong>
              {formatMoney(result.revenue)} −{" "}
              {formatMoney(result.marketplaceTotal)} +{" "}
              {formatMoney(result.marketplaceCredits)} ={" "}
              {formatMoney(result.payout)}
            </strong>
          </div>
          <div>
            <span>Lucro líquido (repasse menos custos próprios)</span>
            <strong>
              {formatMoney(result.payout)} − {formatMoney(result.ownTotal)} ={" "}
              {formatMoney(result.profit)}
            </strong>
          </div>
          <div>
            <span>Margem</span>
            <strong>
              {result.channelId === "shopee"
                ? "Lucro antes do arredondamento ÷ receita = "
                : `${formatMoney(result.profit)} ÷ ${formatMoney(result.revenue)} = `}
              {formatPercent(result.margin)}
            </strong>
          </div>
          <p>
            {result.channelId === "shopee"
              ? "Margem e ROI usam valores antes do arredondamento. Repasse e custos são calculados em centavos."
              : "Valores percentuais são arredondados individualmente para centavos antes da soma."}{" "}
            Meta atual:{" "}
            {common.targetType === "margin"
              ? `${common.targetValue || 0}%`
              : formatMoney(
                  Math.round((Number(common.targetValue) || 0) * 100),
                )}
            .
          </p>
        </div>
      </details>
    </div>
  );
}
