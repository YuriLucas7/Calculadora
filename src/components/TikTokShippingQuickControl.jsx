export default function TikTokShippingQuickControl({
  values,
  result,
  onChange,
}) {
  const rate = Number(values.shippingProgram) || 0;
  const cap = Number(values.shippingProgramCap) || 0;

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
          <strong>
            {result.shippingProgramEnabled ? "Ativo" : "Desativado"}
            {result.shippingProgramEnabled && (
              <>
                {` · +${rate.toLocaleString("pt-BR")}%`}
                {cap > 0 &&
                  ` (teto R$ ${cap.toLocaleString("pt-BR", { minimumFractionDigits: 2 })})`}
              </>
            )}
          </strong>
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
