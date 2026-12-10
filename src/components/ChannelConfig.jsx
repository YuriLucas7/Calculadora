import FormField from "./FormField";
import { usesShopeePreset } from "../services/shopeeRules";
import { mercadoLivreFixedFeeMode } from "../services/pricingEngine";

const Row = ({ children }) => <div className="advanced-grid">{children}</div>;

export default function ChannelConfig({
  channelId,
  marketplace,
  values,
  onChange,
  mode,
}) {
  const set = (field) => (event) =>
    onChange(
      field,
      event.target.type === "checkbox"
        ? event.target.checked
        : event.target.value,
    );
  const isTikTok = channelId === "tiktok";
  const isShopee = channelId === "shopee";
  const shopeePreset = isShopee && usesShopeePreset(values);
  const bands = values.bands ?? [];
  const updateBand = (index, field, value) => {
    const next = bands.map((band, bandIndex) =>
      bandIndex === index ? { ...band, [field]: value } : band,
    );
    onChange("bands", next);
  };
  const addBand = () =>
    onChange("bands", [
      ...bands,
      {
        min: 0,
        max: "",
        commission: "",
        fixedFee: "",
        label: `Faixa ${bands.length + 1}`,
      },
    ]);
  const removeBand = (index) =>
    onChange(
      "bands",
      bands.filter((_, bandIndex) => bandIndex !== index),
    );

  return (
    <details
      id="active-channel-rules"
      className="channel-config"
      open={mode === "advanced" ? true : undefined}
    >
      <summary>
        <i className="bi bi-sliders2" /> Ajustar regras deste canal
      </summary>
      <div className="config-body">
        {channelId === "mercadoLivre" && (
          <Row>
            <FormField
              label="Categoria"
              placeholder="Ex.: Casa e decoração"
              value={values.category || ""}
              onChange={set("category")}
            />
            <FormField
              label="Rebates / créditos"
              type="number"
              min="0"
              step="0.01"
              suffix="R$"
              value={values.rebate}
              onChange={set("rebate")}
              hint="Devoluções de tarifa que entram como crédito."
            />
          </Row>
        )}
        {channelId === "shein" && (
          <label className="form-field category-select">
            <span className="form-label">Categoria de comissão</span>
            <select
              className="form-select"
              value={String(values.commission)}
              onChange={set("commission")}
            >
              <option value="20">Vestuário feminino — 20%</option>
              <option value="18">Demais categorias — 18%</option>
            </select>
          </label>
        )}
        <Row>
          <FormField
            label="Preço exclusivo"
            type="number"
            min="0"
            step="0.01"
            suffix="R$"
            placeholder="Usar preço comum"
            value={values.priceOverride}
            onChange={set("priceOverride")}
          />
          {!shopeePreset && (
            <FormField
              label={
                channelId === "mercadoLivre"
                  ? "Comissão do Clássico"
                  : "Comissão"
              }
              type="number"
              min="0"
              step="0.01"
              suffix="%"
              disabled={isTikTok}
              placeholder={isTikTok ? "Automática" : "Não informada"}
              value={
                isTikTok ? "" : values.commission === "" ? 0 : values.commission
              }
              onChange={set("commission")}
              hint={
                isTikTok
                  ? "10% abaixo de R$ 50; 6% a partir de R$ 50."
                  : channelId === "mercadoLivre"
                    ? "Use a taxa do anúncio Clássico; o adicional Premium é somado automaticamente."
                    : undefined
              }
            />
          )}
          {channelId === "mercadoLivre" && (
            <FormField
              label="Adicional do Premium"
              type="number"
              min="0"
              step="0.01"
              suffix="p.p."
              value={values.premiumCommissionExtra ?? 5}
              onChange={set("premiumCommissionExtra")}
              hint="Padrão de 5 pontos percentuais; ajuste conforme sua conta."
            />
          )}
          {channelId === "mercadoLivre" && (
            <label className="form-field">
              <span className="form-label">Custo fixo por unidade</span>
              <select
                className="form-select"
                value={mercadoLivreFixedFeeMode(values)}
                onChange={set("mlFixedFeeMode")}
              >
                <option value="auto">Automático (Flex ou envio próprio)</option>
                <option value="none">
                  Sem custo fixo (Coleta, Agência, Full)
                </option>
                <option value="manual">Informar manualmente</option>
              </select>
              <small className="form-hint">
                Abaixo de R$ 79: 50% do preço até R$ 12,49; R$ 6,25, R$ 6,65 ou
                R$ 7,75 nas faixas seguintes.
              </small>
            </label>
          )}
          {!shopeePreset &&
            (channelId !== "mercadoLivre" ||
              mercadoLivreFixedFeeMode(values) === "manual") && (
              <FormField
                label="Tarifa fixa"
                type="number"
                min="0"
                step="0.01"
                suffix="R$"
                disabled={isTikTok}
                placeholder={isTikTok ? "Automática" : "0,00"}
                value={isTikTok ? "" : values.fixedFee}
                onChange={set("fixedFee")}
              />
            )}
          {isShopee && (
            <FormField
              label="Teto de comissão (opcional)"
              type="number"
              suffix="R$"
              value={values.shopeeCommissionCap ?? ""}
              onChange={set("shopeeCommissionCap")}
              hint="Deixe zero. Informe um teto somente se a sua conta tiver esse limite."
            />
          )}
        </Row>
        {isShopee && !shopeePreset && (
          <div className="bands-editor">
            <div className="subsection-label bands-heading">
              <span>Faixas manuais (opcional)</span>
              <button
                className="btn btn-sm btn-outline-primary"
                type="button"
                onClick={addBand}
              >
                <i className="bi bi-plus-lg" /> Adicionar faixa
              </button>
            </div>
            {bands.map((band, index) => (
              <div className="band-row" key={`${index}-${band.label}`}>
                <FormField
                  label="De (R$)"
                  type="number"
                  min="0"
                  step="0.01"
                  suffix="R$"
                  value={band.min}
                  onChange={(event) =>
                    updateBand(index, "min", event.target.value)
                  }
                />
                <FormField
                  label="Até (R$)"
                  type="number"
                  min="0"
                  step="0.01"
                  suffix="R$"
                  placeholder="Sem limite"
                  value={band.max}
                  onChange={(event) =>
                    updateBand(index, "max", event.target.value)
                  }
                />
                <FormField
                  label="Comissão (%)"
                  type="number"
                  min="0"
                  step="0.01"
                  value={band.commission}
                  onChange={(event) =>
                    updateBand(index, "commission", event.target.value)
                  }
                />
                <FormField
                  label="Fixa (R$)"
                  type="number"
                  min="0"
                  step="0.01"
                  suffix="R$"
                  value={band.fixedFee}
                  onChange={(event) =>
                    updateBand(index, "fixedFee", event.target.value)
                  }
                />
                <button
                  className="btn btn-sm btn-remove-band"
                  type="button"
                  onClick={() => removeBand(index)}
                  aria-label={`Remover faixa ${index + 1}`}
                >
                  <i className="bi bi-x-lg" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="subsection-label">Descontos e cupons</div>
        <Row>
          <FormField
            label="Desconto da loja"
            type="number"
            min="0"
            step="0.01"
            suffix="%"
            value={values.sellerDiscountPct}
            onChange={set("sellerDiscountPct")}
          />
          <FormField
            label="Desconto da loja"
            type="number"
            min="0"
            step="0.01"
            suffix="R$"
            value={values.sellerDiscountValue}
            onChange={set("sellerDiscountValue")}
          />
          <FormField
            label="Desconto da plataforma"
            type="number"
            min="0"
            step="0.01"
            suffix="%"
            value={values.platformDiscountPct}
            onChange={set("platformDiscountPct")}
            hint={
              channelId === "shopee"
                ? "Reduz a base da comissão extra de afiliado."
                : "Informativo: não reduz seu repasse."
            }
          />
          <FormField
            label="Desconto da plataforma"
            type="number"
            min="0"
            step="0.01"
            suffix="R$"
            value={values.platformDiscountValue}
            onChange={set("platformDiscountValue")}
            hint={
              channelId === "shopee"
                ? "Reduz a base da comissão extra de afiliado."
                : "Informativo: não reduz seu repasse."
            }
          />
        </Row>
        <div className="subsection-label">
          Programas, logística e outros custos
        </div>
        <Row>
          <FormField
            label="Programa de envio"
            type="number"
            min="0"
            step="0.01"
            suffix="%"
            value={values.shippingProgram}
            onChange={set("shippingProgram")}
          />
          <FormField
            label="Taxa máxima do programa"
            type="number"
            min="0"
            step="0.01"
            suffix="R$"
            value={values.shippingProgramCap}
            onChange={set("shippingProgramCap")}
            hint={isTikTok ? "Limite da cobrança por item vendido." : undefined}
          />
          <FormField
            label="Afiliado"
            type="number"
            min="0"
            step="0.01"
            suffix="%"
            value={values.affiliate}
            onChange={set("affiliate")}
          />
          <FormField
            label="Campanha/publicidade"
            type="number"
            min="0"
            step="0.01"
            suffix="%"
            value={values.campaign}
            onChange={set("campaign")}
          />
          <FormField
            label="Antecipação"
            type="number"
            min="0"
            step="0.01"
            suffix="%"
            value={values.anticipation}
            onChange={set("anticipation")}
          />
          <FormField
            label="Logística/armazenagem"
            type="number"
            min="0"
            step="0.01"
            suffix="R$"
            value={values.logisticsFee}
            onChange={set("logisticsFee")}
          />
          <FormField
            label="Outras no repasse"
            type="number"
            min="0"
            step="0.01"
            suffix="R$"
            value={values.otherMarketplaceFee}
            onChange={set("otherMarketplaceFee")}
          />
          <FormField
            label="Custos pagos fora"
            type="number"
            min="0"
            step="0.01"
            suffix="R$"
            value={values.outsideCosts}
            onChange={set("outsideCosts")}
          />
        </Row>
        {channelId !== "mercadoLivre" && !isShopee && (
          <div className="shipping-toggle">
            <label className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                checked={values.freeShipping}
                onChange={set("freeShipping")}
              />
              <span className="form-check-label">
                {values.freeShipping
                  ? "Frete grátis ao comprador"
                  : "Frete por conta do comprador"}
              </span>
            </label>
            {values.freeShipping && (
              <FormField
                label="Parcela real paga pela loja"
                type="number"
                min="0"
                step="0.01"
                suffix="R$"
                value={values.sellerShippingCost}
                onChange={set("sellerShippingCost")}
              />
            )}
          </div>
        )}
        <p className="config-note">
          <i className="bi bi-info-circle" /> {marketplace.note}
        </p>
      </div>
    </details>
  );
}
