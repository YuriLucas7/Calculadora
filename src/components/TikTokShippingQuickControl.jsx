import { formatMoney, toCents } from "../utils/money";

export default function TikTokShippingQuickControl({
  values,
  result,
  onChange,
}) {
  const rate = Number(values.shippingProgram) || 0;
  return (
    <section
      className="tiktok-quick-controls"
      aria-label="Programa da Taxa de Envio do TikTok Shop"
    >
      <label className="tiktok-toggle-item">
        <span className="tiktok-toggle-icon">
          <i className="bi bi-truck" />
        </span>
        <span className="tiktok-toggle-copy">
          <small>Programa da Taxa de Envio</small>
          <strong aria-live="polite">
            {result.shippingProgramEnabled ? "Ativo" : "Desativado"}
            {result.shippingProgramEnabled &&
              ` · Taxa nesta venda: ${result.price > 0 ? formatMoney(result.effectiveShippingProgram) : "—"}`}
          </strong>
          {result.shippingProgramEnabled && (
            <small>
              {rate.toLocaleString("pt-BR")}% do valor do produto após descontos
              da loja
              {values.shippingProgramCap
                ? ` · máximo de ${formatMoney(toCents(values.shippingProgramCap))} de taxa por item`
                : ""}
            </small>
          )}
        </span>
        <span className="form-check form-switch m-0">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            checked={result.shippingProgramEnabled}
            onChange={(event) =>
              onChange("shippingProgramEnabled", event.target.checked)
            }
            aria-label="Ativar ou desativar Programa da Taxa de Envio"
          />
        </span>
      </label>
    </section>
  );
}
