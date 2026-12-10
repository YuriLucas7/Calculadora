import FormField, { MoneyInput } from "./FormField";
import { formatMoney } from "../utils/money";

export default function CommonCostsForm({
  values,
  onChange,
  mode,
  extraCosts,
}) {
  const set = (field) => (event) => onChange(field, event.target.value);
  return (
    <section className="input-panel" aria-labelledby="common-title">
      <div className="input-heading">
        <h2 id="common-title">Produto e custos</h2>
        <button
          className="btn btn-sm result-jump"
          type="button"
          onClick={() => {
            const heading = document.getElementById("result-title");
            heading?.focus({ preventScroll: true });
            document.getElementById("marketplace-result")?.scrollIntoView();
          }}
        >
          Ver resultado <i className="bi bi-arrow-down" aria-hidden="true" />
        </button>
      </div>

      <div className="essential-fields">
        <FormField
          label="Produto ou SKU (opcional)"
          placeholder="Ex.: Kit Essencial"
          value={values.product}
          onChange={set("product")}
        />
        <FormField
          label="Preço de venda"
          type="number"
          min="0"
          step="0.01"
          suffix="R$"
          placeholder="0,00"
          value={values.price}
          onChange={set("price")}
        />
        <FormField
          label="Custo do produto"
          type="number"
          min="0"
          step="0.01"
          suffix="R$"
          placeholder="Obrigatório"
          value={values.productCost}
          onChange={set("productCost")}
        />
        <FormField
          label="Embalagem"
          type="number"
          min="0"
          step="0.01"
          suffix="R$"
          value={values.packaging}
          onChange={set("packaging")}
        />
        <label className="form-field">
          <span className="form-label">Imposto</span>
          <div className="input-group">
            <select
              className="form-select tax-mode"
              value={values.taxMode}
              onChange={set("taxMode")}
              aria-label="Tipo de imposto"
            >
              <option value="percent">%</option>
              <option value="value">R$</option>
            </select>
            {values.taxMode === "value" ? (
              <MoneyInput value={values.tax} onChange={set("tax")} />
            ) : (
              <input
                className="form-control"
                type="number"
                min="0"
                step="0.01"
                value={values.tax}
                onChange={set("tax")}
              />
            )}
          </div>
        </label>
      </div>

      <details
        id="common-extra-costs"
        className="extra-costs"
        open={mode === "advanced" ? true : undefined}
      >
        <summary>
          <span>
            <i className="bi bi-sliders2" /> Outros custos e meta
          </span>
          <small>
            {extraCosts > 0
              ? `${formatMoney(extraCosts)} em custos extras`
              : "Opcional"}
          </small>
        </summary>
        <div className="extra-grid">
          <FormField
            label="Operação rateada"
            type="number"
            min="0"
            step="0.01"
            suffix="R$"
            value={values.operational}
            onChange={set("operational")}
          />
          <FormField
            label="Frete de compra"
            type="number"
            min="0"
            step="0.01"
            suffix="R$"
            value={values.purchaseShipping}
            onChange={set("purchaseShipping")}
          />
          <FormField
            label="Reserva para perdas"
            type="number"
            min="0"
            step="0.01"
            suffix="%"
            value={values.lossReserve}
            onChange={set("lossReserve")}
          />
          <label className="form-field">
            <span className="form-label">Meta de lucro</span>
            <div className="input-group">
              <select
                className="form-select tax-mode"
                value={values.targetType}
                onChange={set("targetType")}
                aria-label="Tipo de meta"
              >
                <option value="value">R$</option>
                <option value="margin">%</option>
              </select>
              {values.targetType === "value" ? (
                <MoneyInput
                  value={values.targetValue}
                  onChange={set("targetValue")}
                />
              ) : (
                <input
                  className="form-control"
                  type="number"
                  min="0"
                  step="0.01"
                  value={values.targetValue}
                  onChange={set("targetValue")}
                />
              )}
            </div>
          </label>
        </div>
        <p className="tax-note">
          <i className="bi bi-info-circle" /> Informe seu imposto efetivo; não
          presumimos regime tributário.
        </p>
      </details>

      <div className="auto-calc-note">
        <span className="pulse-dot" /> Cálculo automático
      </div>
    </section>
  );
}
