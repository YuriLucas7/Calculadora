import FormField from "./FormField";

export default function CommonCostsForm({ values, onChange }) {
  const set = (field) => (event) => onChange(field, event.target.value);
  return (
    <section className="panel-card common-panel" aria-labelledby="common-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Dados compartilhados</span>
          <h2 id="common-title">Produto e custos próprios</h2>
        </div>
        <span className="privacy-pill"><i className="bi bi-shield-check" /> Salvo só neste navegador</span>
      </div>

      <div className="form-grid common-grid">
        <FormField label="Produto ou SKU" placeholder="Ex.: Kit Essencial 01" value={values.product} onChange={set("product")} />
        <FormField label="Preço de anúncio comum" type="number" min="0" step="0.01" suffix="R$" placeholder="0,00" value={values.price} onChange={set("price")} />
        <FormField label="Custo do produto ou kit" type="number" min="0" step="0.01" suffix="R$" placeholder="Obrigatório" value={values.productCost} onChange={set("productCost")} />
        <FormField label="Embalagem" type="number" min="0" step="0.01" suffix="R$" value={values.packaging} onChange={set("packaging")} />
        <FormField label="Operação rateada" type="number" min="0" step="0.01" suffix="R$" value={values.operational} onChange={set("operational")} />
        <FormField label="Frete de compra rateado" type="number" min="0" step="0.01" suffix="R$" value={values.purchaseShipping} onChange={set("purchaseShipping")} />
        <label className="form-field">
          <span className="form-label">Imposto efetivo</span>
          <div className="input-group">
            <select className="form-select tax-mode" value={values.taxMode} onChange={set("taxMode")} aria-label="Tipo de imposto">
              <option value="percent">%</option>
              <option value="value">R$</option>
            </select>
            <input className="form-control" type="number" min="0" step="0.01" value={values.tax} onChange={set("tax")} />
          </div>
          <small className="form-hint">Não presumimos seu regime tributário.</small>
        </label>
        <FormField label="Reserva para perdas/devoluções" type="number" min="0" step="0.01" suffix="%" value={values.lossReserve} onChange={set("lossReserve")} />
        <label className="form-field">
          <span className="form-label">Meta desejada</span>
          <div className="input-group">
            <select className="form-select tax-mode" value={values.targetType} onChange={set("targetType")} aria-label="Tipo de meta">
              <option value="value">R$</option>
              <option value="margin">%</option>
            </select>
            <input className="form-control" type="number" min="0" step="0.01" value={values.targetValue} onChange={set("targetValue")} />
          </div>
        </label>
      </div>
    </section>
  );
}
