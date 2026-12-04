import FormField from "./FormField";
import { SHEIN_SFS_FEE } from "../config/marketplaces";
import { formatMoney } from "../utils/money";

export default function SheinFulfillmentControl({ values, result, onChange }) {
  const usesSfs = values.sheinFulfillment === "sfs";
  return (
    <div className="shein-fulfillment d-print-none">
      <label className="form-field">
        <span className="form-label">Logística SHEIN</span>
        <select
          className="form-select"
          value={usesSfs ? "sfs" : "own"}
          onChange={(event) => onChange("sheinFulfillment", event.target.value)}
        >
          <option value="own">Envio próprio</option>
          <option value="sfs">Fulfillment SHEIN (SFS)</option>
        </select>
      </label>
      {usesSfs && (
        <FormField
          label="Taxa operacional SFS por item"
          type="number"
          min="0"
          step="0.01"
          suffix="R$"
          value={values.sheinSfsFee ?? SHEIN_SFS_FEE}
          onChange={(event) => onChange("sheinSfsFee", event.target.value)}
        />
      )}
      <small className="form-hint">
        Taxa operacional SFS no repasse: {formatMoney(result.sheinSfsFee)}.
        {usesSfs &&
          " Use R$ 0,00 durante a isenção. Informe só os custos adicionais, como armazenagem, nos campos de logística."}
      </small>
    </div>
  );
}
