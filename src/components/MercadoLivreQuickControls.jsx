import FormField from "./FormField";

export default function MercadoLivreQuickControls({
  values,
  result,
  onChange,
}) {
  const isPremium = (values.listingType || "classico") === "premium";
  const baseCommission = Number(values.commission) || 0;
  const premiumExtra =
    values.premiumCommissionExtra === "" ||
    values.premiumCommissionExtra == null
      ? 5
      : Number(values.premiumCommissionExtra) || 0;
  const effectiveCommission =
    isPremium && baseCommission > 0
      ? baseCommission + premiumExtra
      : baseCommission;
  const freeShippingActive = result.freeShippingActive;
  const setShipping = (freeShipping) => {
    onChange("freeShipping", freeShipping);
    onChange(
      "logisticsMode",
      freeShipping ? "Frete grátis" : "Frete por conta do comprador",
    );
  };

  return (
    <section
      className="ml-quick-controls"
      aria-label="Configuração rápida do Mercado Livre"
    >
      <div className="ml-quick-heading">
        <span>
          <i className="bi bi-lightning-charge-fill" /> Configuração do anúncio
        </span>
        <small>Ajustes principais do canal</small>
      </div>
      <div className="ml-toggle-grid">
        <label className="ml-toggle-item">
          <span className="ml-toggle-copy">
            <small>Tipo de anúncio</small>
            <strong>{isPremium ? "Premium" : "Clássico"}</strong>
            <em>
              Comissão: {effectiveCommission.toLocaleString("pt-BR")}%
              {isPremium && baseCommission > 0
                ? ` (${baseCommission.toLocaleString("pt-BR")}% + ${premiumExtra.toLocaleString("pt-BR")} p.p.)`
                : ""}
            </em>
          </span>
          <span className="form-check form-switch m-0">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              checked={isPremium}
              onChange={(event) =>
                onChange(
                  "listingType",
                  event.target.checked ? "premium" : "classico",
                )
              }
              aria-label="Alternar entre anúncio Clássico e Premium"
            />
          </span>
        </label>
        <label className="ml-toggle-item">
          <span className="ml-toggle-copy">
            <small>Responsável pelo frete</small>
            <strong>
              {result.mandatoryFreeShipping
                ? "Frete grátis obrigatório"
                : freeShippingActive
                  ? "Frete grátis"
                  : "Comprador paga"}
            </strong>
            <em>
              {result.mandatoryFreeShipping
                ? "Ativado porque o preço chegou a R$ 79,00"
                : "Obrigatório a partir de R$ 79,00"}
            </em>
          </span>
          <span className="form-check form-switch m-0">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              checked={freeShippingActive}
              disabled={result.mandatoryFreeShipping}
              onChange={(event) => setShipping(event.target.checked)}
              aria-label="Ativar ou desativar frete grátis"
            />
          </span>
        </label>
      </div>
      {freeShippingActive && (
        <div className="ml-freight-cost">
          <FormField
            label="Custo do frete pago pela loja"
            type="number"
            min="0"
            step="0.01"
            suffix="R$"
            value={values.sellerShippingCost}
            onChange={(event) =>
              onChange("sellerShippingCost", event.target.value)
            }
            hint="Informe somente a parcela realmente descontada da sua venda."
          />
        </div>
      )}
    </section>
  );
}
