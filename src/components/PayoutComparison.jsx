import { useState } from "react";
import FormField from "./FormField";
import { formatMoney, toCents } from "../utils/money";

export default function PayoutComparison({ payout, price }) {
  const [actual, setActual] = useState("");
  const difference = actual === "" ? null : toCents(actual) - payout;

  return (
    <details className="operation-summary d-print-none">
      <summary>
        <span>
          <i className="bi bi-receipt-cutoff" aria-hidden="true" /> Conferir
          repasse com um pedido real
        </span>
      </summary>
      <div className="summary-body payout-comparison">
        <p>
          Use um pedido nas mesmas condições da simulação de{" "}
          {formatMoney(price)}. Informe o repasse do pedido no extrato.
        </p>
        <FormField
          label="Repasse recebido"
          type="number"
          min="0"
          step="0.01"
          suffix="R$"
          value={actual}
          onChange={(event) => setActual(event.target.value)}
        />
        <div className="summary-line">
          <span>Repasse estimado</span>
          <strong>{formatMoney(payout)}</strong>
        </div>
        {difference !== null && (
          <div className="summary-line total-line" aria-live="polite">
            <span>
              {difference === 0
                ? "Repasse bate com a estimativa"
                : difference > 0
                  ? "Recebido a mais"
                  : "Recebido a menos"}
            </span>
            <strong>{formatMoney(Math.abs(difference))}</strong>
          </div>
        )}
      </div>
    </details>
  );
}
