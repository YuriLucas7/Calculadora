import { formatMoney, formatPercent } from "../utils/money";

const shareOf = (value, revenue) =>
  revenue > 0 ? formatPercent((value / revenue) * 100) : "—";

function AuditLine({ label, note, value, revenue, sign = "−" }) {
  return (
    <li className="audit-line">
      <span className="audit-line-label">
        {label}
        {note && <small>{note}</small>}
      </span>
      <span className="audit-line-share">{shareOf(value, revenue)}</span>
      <strong className="audit-line-value">
        {sign} {formatMoney(value)}
      </strong>
    </li>
  );
}

function AuditTotal({ label, value, tone }) {
  return (
    <li className={`audit-total ${tone ?? ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </li>
  );
}

export default function CostAudit({
  result,
  common,
  onEditCommon,
  onEditChannel,
}) {
  const revenue = result.revenue;
  const notes = result.notes ?? {};
  const marketplaceLines = result.marketplaceFees.filter(([, value]) => value);
  const ownLines = result.ownCosts.filter(([, value]) => value);
  const roiBase =
    result.costSummary.productAndPackaging + result.costSummary.outsideCosts;
  const target =
    common.targetType === "margin"
      ? `${Number(common.targetValue) || 0}% de margem`
      : `${formatMoney(Math.round((Number(common.targetValue) || 0) * 100))} de lucro`;

  if (!result.price)
    return (
      <section className="cost-audit" aria-labelledby="cost-audit-title">
        <header className="cost-audit-heading">
          <h3 id="cost-audit-title">
            <i className="bi bi-calculator" /> Auditoria do cálculo
          </h3>
        </header>
        <p className="cost-audit-empty">
          Informe o preço de venda para ver cada valor descontado.
        </p>
      </section>
    );

  return (
    <section className="cost-audit" aria-labelledby="cost-audit-title">
      <header className="cost-audit-heading">
        <h3 id="cost-audit-title">
          <i className="bi bi-calculator" /> Auditoria do cálculo
        </h3>
        <span>% sobre a receita</span>
      </header>

      <ol className="audit-ledger">
        <AuditTotal label="Preço anunciado" value={formatMoney(result.price)} />
        {result.sellerDiscount > 0 && (
          <AuditLine
            label="Desconto da loja"
            note="Reduz a receita usada nas tarifas"
            value={result.sellerDiscount}
            revenue={revenue}
          />
        )}
        <AuditTotal
          label="Receita considerada"
          value={formatMoney(revenue)}
          tone="subtotal"
        />

        <li className="audit-group">
          <span>Tarifas do marketplace</span>
          <button
            type="button"
            className="btn btn-link"
            onClick={onEditChannel}
          >
            Editar
          </button>
        </li>
        {marketplaceLines.length === 0 && (
          <li className="audit-line muted">
            <span className="audit-line-label">Nenhuma tarifa aplicada</span>
          </li>
        )}
        {marketplaceLines.map(([label, value]) => (
          <AuditLine
            key={label}
            label={label}
            note={notes[label]}
            value={value}
            revenue={revenue}
          />
        ))}
        {result.marketplaceCredits > 0 && (
          <AuditLine
            label="Rebates / créditos"
            note="Devolvidos no repasse"
            value={result.marketplaceCredits}
            revenue={revenue}
            sign="+"
          />
        )}
        <AuditTotal
          label="Repasse estimado"
          value={formatMoney(result.payout)}
          tone="subtotal"
        />

        <li className="audit-group">
          <span>Custos da loja</span>
          <button type="button" className="btn btn-link" onClick={onEditCommon}>
            Editar
          </button>
        </li>
        {ownLines.length === 0 && (
          <li className="audit-line muted">
            <span className="audit-line-label">Nenhum custo informado</span>
          </li>
        )}
        {ownLines.map(([label, value]) => (
          <AuditLine
            key={label}
            label={label}
            note={notes[label]}
            value={value}
            revenue={revenue}
          />
        ))}
        <AuditTotal
          label="Lucro líquido"
          value={result.complete ? formatMoney(result.profit) : "—"}
          tone={
            !result.complete
              ? "final"
              : result.profit >= 0
                ? "final positive"
                : "final negative"
          }
        />
      </ol>

      <dl className="audit-formulas">
        <div>
          <dt>Total descontado</dt>
          <dd>
            {formatMoney(result.marketplaceTotal + result.ownTotal)} ·{" "}
            {shareOf(result.marketplaceTotal + result.ownTotal, revenue)} da
            receita
          </dd>
        </div>
        <div>
          <dt>Margem</dt>
          <dd>
            {formatMoney(result.profit)} ÷ {formatMoney(revenue)} ={" "}
            {result.complete ? formatPercent(result.margin) : "—"}
          </dd>
        </div>
        <div>
          <dt>ROI</dt>
          <dd>
            {roiBase > 0
              ? `${formatMoney(result.profit)} ÷ ${formatMoney(roiBase)} = ${
                  result.complete && result.roi != null
                    ? formatPercent(result.roi)
                    : "—"
                }`
              : "Informe o custo do produto"}
          </dd>
        </div>
        <div>
          <dt>Meta</dt>
          <dd>{target}</dd>
        </div>
      </dl>
      <p className="audit-footnote">
        Cada cobrança é arredondada para centavos antes da soma. Margem e ROI
        usam os valores antes do arredondamento.
      </p>
    </section>
  );
}
