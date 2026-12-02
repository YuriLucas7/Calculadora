import FormField from "./FormField";

export default function MercadoLivreQuickControls({ values, onChange }) {
  const isPremium = (values.listingType || "classico") === "premium";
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
              {values.freeShipping ? "Frete grátis" : "Comprador paga"}
            </strong>
          </span>
          <span className="form-check form-switch m-0">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              checked={values.freeShipping}
              onChange={(event) => setShipping(event.target.checked)}
              aria-label="Ativar ou desativar frete grátis"
            />
          </span>
        </label>
      </div>
      {values.freeShipping && (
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
