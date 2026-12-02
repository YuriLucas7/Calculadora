import { useMemo, useState } from "react";
import CommonCostsForm from "./components/CommonCostsForm";
import MarketplaceCard from "./components/MarketplaceCard";
import SourcesPanel from "./components/SourcesPanel";
import { MARKETPLACES } from "./config/marketplaces";
import { usePricingScenarios } from "./hooks/usePricingScenarios";
import { calculatePricing, detectPriceCliff, findMinimumPrice } from "./services/pricingEngine";
import { toCents } from "./utils/money";

const emptyChannel = (defaults) => ({
  ...defaults,
  priceOverride: "",
  sellerDiscountPct: 0,
  sellerDiscountValue: 0,
  platformDiscountPct: 0,
  platformDiscountValue: 0,
  shippingProgramCap: "",
  affiliate: 0,
  campaign: 0,
  anticipation: 0,
  logisticsFee: 0,
  otherMarketplaceFee: 0,
  freeShipping: false,
  sellerShippingCost: 0,
  outsideCosts: 0,
  bands: [],
});

const INITIAL_STATE = {
  common: {
    product: "",
    price: "",
    productCost: "",
    packaging: 0,
    operational: 0,
    purchaseShipping: 0,
    taxMode: "percent",
    tax: 0,
    lossReserve: 0,
    targetType: "value",
    targetValue: 0,
  },
  channels: Object.fromEntries(Object.entries(MARKETPLACES).map(([id, item]) => [id, emptyChannel(item.defaults)])),
};

export default function App() {
  const { data, setData, scenarios, saveScenario, loadScenario, clearAll } = usePricingScenarios(INITIAL_STATE);
  const [scenarioName, setScenarioName] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const computed = useMemo(() => Object.fromEntries(Object.keys(MARKETPLACES).map((channelId) => {
    const config = data.channels[channelId];
    const result = calculatePricing(channelId, data.common, config);
    const breakEven = result.complete ? findMinimumPrice(channelId, data.common, config, "value", 0) : null;
    const target = result.complete ? findMinimumPrice(channelId, data.common, config, data.common.targetType, Number(data.common.targetValue) || 0) : null;
    const boundaries = [result.price];
    if (channelId === "tiktok") boundaries.push(4999);
    if (channelId === "shopee") config.bands.forEach((band) => {
      if (band.max !== "" && band.max != null) boundaries.push(toCents(band.max));
    });
    const cliff = boundaries.map((price) => detectPriceCliff(channelId, data.common, config, price)).find(Boolean) || null;
    return [channelId, { result, breakEven, target, cliff }];
  })), [data]);

  const updateCommon = (field, value) => setData((current) => ({ ...current, common: { ...current.common, [field]: value } }));
  const updateChannel = (channelId, field, value) => setData((current) => ({
    ...current,
    channels: { ...current.channels, [channelId]: { ...current.channels[channelId], [field]: value } },
  }));

  const handleSave = () => {
    saveScenario(scenarioName || data.common.product || "Novo cenário");
    setScenarioName("");
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container-fluid app-container topbar-inner">
          <a className="brand" href="#inicio" aria-label="Paviosi, início"><span className="brand-mark">P</span><span>PAVIOSI</span></a>
          <nav className="top-actions" aria-label="Ações principais">
            <a href="#fontes" className="btn btn-ghost"><i className="bi bi-journal-check" /> <span>Fontes</span></a>
            <button className="btn btn-ghost danger-hover" type="button" onClick={() => window.confirm("Limpar o rascunho e todos os cenários salvos neste navegador?") && clearAll()}><i className="bi bi-trash3" /> <span>Limpar dados</span></button>
          </nav>
        </div>
      </header>

      <main id="inicio" className="container-fluid app-container">
        <section className="hero-section">
          <div className="hero-copy">
            <span className="hero-kicker"><i className="bi bi-calculator" /> Precificação multicanal</span>
            <h1>Calculadora de<br /><span>Precificação Paviosi</span></h1>
            <p>Compare repasse, lucro, margem e preço mínimo em quatro marketplaces — com cada tarifa à vista.</p>
          </div>
          <div className="hero-visual" aria-hidden="true"><span className="orbit orbit-one" /><span className="orbit orbit-two" /><i className="bi bi-bar-chart-line-fill" /></div>
        </section>

        <section className="scenario-bar" aria-label="Cenários salvos">
          <div className="scenario-copy"><i className="bi bi-bookmark-star" /><div><strong>Cenários</strong><small>Salve comparações sem enviar dados para nenhum servidor.</small></div></div>
          <div className="scenario-controls">
            {scenarios.length > 0 && <select className="form-select" defaultValue="" onChange={(event) => { loadScenario(event.target.value); event.target.value = ""; }} aria-label="Carregar cenário"><option value="" disabled>Carregar cenário…</option>{scenarios.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>}
            <input className="form-control" placeholder="Nome do cenário" value={scenarioName} onChange={(event) => setScenarioName(event.target.value)} />
            <button className="btn btn-primary btn-save" type="button" onClick={handleSave}><i className="bi bi-bookmark-plus" /> {savedNotice ? "Salvo!" : "Salvar"}</button>
          </div>
        </section>

        <CommonCostsForm values={data.common} onChange={updateCommon} />

        <section className="comparison-section" aria-labelledby="comparison-title">
          <div className="section-heading comparison-heading">
            <div><span className="eyebrow">Comparação simultânea</span><h2 id="comparison-title">Resultado por canal</h2></div>
            <div className="margin-explainer"><i className="bi bi-info-circle" /> Margem = lucro ÷ receita após desconto pago pela loja</div>
          </div>
          <div className="marketplace-grid">
            {Object.entries(MARKETPLACES).map(([channelId, marketplace]) => (
              <MarketplaceCard key={channelId} channelId={channelId} marketplace={marketplace} {...computed[channelId]} values={data.channels[channelId]} onChange={(field, value) => updateChannel(channelId, field, value)} />
            ))}
          </div>
        </section>

        <SourcesPanel />
        <footer className="app-footer"><span>Calculadora de Precificação Paviosi</span><span>Estimativa para apoio à decisão · confirme sempre as regras na sua conta</span></footer>
      </main>
    </div>
  );
}
