import { usesShopeePreset } from "../services/shopeeRules";
import { formatMoney, formatPercent } from "../utils/money";
import FormField from "./FormField";

export default function ShopeeQuickControls({ values, result, onChange }) {
  const preset = usesShopeePreset(values);
  const cpf = values.shopeeSellerType === "cpf";
  const highVolume = cpf && values.shopeeCpfHighVolume === true;
  const hasCustomFreight = Boolean(values.freeShipping);
  const lowPriceItem = values.shopeeCpfLowPrice;

  return (
    <section
      className="shopee-quick-controls"
      aria-label="Regras da venda na Shopee"
    >
      <label className="form-field">
        <span className="form-label">Regra de tarifas</span>
        <select
          className="form-select"
          value={preset ? "preset" : "manual"}
          onChange={(event) => onChange("shopeeRateMode", event.target.value)}
        >
          <option value="preset">Tabela de referência</option>
          <option value="manual">Tarifas da minha conta</option>
        </select>
      </label>
      {preset && (
        <label className="form-field">
          <span className="form-label">Tipo de vendedor</span>
          <select
            className="form-select"
            value={cpf ? "cpf" : "cnpj"}
            onChange={(event) =>
              onChange("shopeeSellerType", event.target.value)
            }
          >
            <option value="cnpj">CNPJ</option>
            <option value="cpf">CPF</option>
          </select>
        </label>
      )}
      {preset && cpf && (
        <label className="form-check shopee-control-wide">
          <input
            className="form-check-input"
            type="checkbox"
            checked={highVolume}
            onChange={(event) =>
              onChange("shopeeCpfHighVolume", event.target.checked)
            }
          />
          <span className="form-check-label">
            Mais de 450 pedidos em 90 dias
          </span>
        </label>
      )}
      {preset && highVolume && result.revenue > 0 && result.revenue < 1200 && (
        <FormField
          label="Taxa por item do CPF (valor total)"
          type="number"
          suffix="R$"
          value={
            lowPriceItem?.revenue === result.revenue ? lowPriceItem.fee : ""
          }
          onChange={(event) =>
            onChange("shopeeCpfLowPrice", {
              revenue: result.revenue,
              fee: event.target.value,
            })
          }
          hint="Abaixo de R$ 12, informe o valor da tarifa regressiva indicado pela Shopee para este item."
        />
      )}
      <label className="form-check form-switch shopee-control-wide">
        <input
          className="form-check-input"
          type="checkbox"
          checked={hasCustomFreight}
          onChange={(event) => onChange("freeShipping", event.target.checked)}
        />
        <span className="form-check-label">Frete personalizado</span>
      </label>
      {hasCustomFreight && (
        <FormField
          label="Frete descontado da loja"
          type="number"
          suffix="R$"
          value={values.sellerShippingCost}
          onChange={(event) =>
            onChange("sellerShippingCost", event.target.value)
          }
          hint="Informe a parcela que sai do seu repasse por item."
        />
      )}
      {!hasCustomFreight && (
        <small className="form-hint shopee-control-wide">
          Frete da loja na simulação: R$ 0,00.
        </small>
      )}
      {result.price > 0 &&
        !result.missing.some(
          (field) => field.includes("Shopee") || field.includes("CPF"),
        ) && (
          <small className="form-hint shopee-control-wide">
            Comissão de {formatPercent(result.effectiveCommission)} +{" "}
            {formatMoney(result.effectiveFixedFee)} por item
            {result.effectiveShopeeCommissionCap > 0 &&
              ` · teto da comissão: ${formatMoney(result.effectiveShopeeCommissionCap)}`}
            .
          </small>
        )}
    </section>
  );
}
