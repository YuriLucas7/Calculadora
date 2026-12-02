import { useMemo, useState } from "react";
import CommonCostsForm from "./components/CommonCostsForm";
import FocusResult from "./components/FocusResult";
import ComparisonOverview from "./components/ComparisonOverview";
import SourcesPanel from "./components/SourcesPanel";
import { MARKETPLACES } from "./config/marketplaces";
import { usePricingScenarios } from "./hooks/usePricingScenarios";
import { useTheme } from "./hooks/useTheme";
import {
  calculatePricing,
  detectPriceCliff,
  findMinimumPrice,
} from "./services/pricingEngine";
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
  rebate: 0,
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
  channels: Object.fromEntries(
    Object.entries(MARKETPLACES).map(([id, item]) => [
      id,
      emptyChannel(item.defaults),
    ]),
  ),
};

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { data, setData, scenarios, saveScenario, loadScenario, clearAll } =
    usePricingScenarios(INITIAL_STATE);
  const [scenarioName, setScenarioName] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [activeChannel, setActiveChannel] = useState("tiktok");
  const [showScenarios, setShowScenarios] = useState(false);

  const computed = useMemo(
    () =>
      Object.fromEntries(
        Object.keys(MARKETPLACES).map((channelId) => {
          const config = data.channels[channelId];
          const result = calculatePricing(channelId, data.common, config);
          const breakEven = result.complete
            ? findMinimumPrice(channelId, data.common, config, "value", 0)
            : null;
          const target = result.complete
            ? findMinimumPrice(
                channelId,
                data.common,
                config,
                data.common.targetType,
                Number(data.common.targetValue) || 0,
              )
            : null;
          const boundaries = [result.price];
          if (channelId === "tiktok") boundaries.push(4999);
          if (channelId === "shopee")
            config.bands.forEach((band) => {
              if (band.max !== "" && band.max != null)
                boundaries.push(toCents(band.max));
            });
          const cliff =
            boundaries
              .map((price) =>
                detectPriceCliff(channelId, data.common, config, price),
              )
              .find(Boolean) || null;
          return [channelId, { result, breakEven, target, cliff }];
        }),
      ),
    [data],
  );

  const updateCommon = (field, value) =>
    setData((current) => ({
      ...current,
      common: { ...current.common, [field]: value },
    }));
  const updateChannel = (channelId, field, value) =>
    setData((current) => ({
      ...current,
      channels: {
        ...current.channels,
        [channelId]: { ...current.channels[channelId], [field]: value },
      },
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
          <a className="brand" href="#inicio" aria-label="Paviosi, início">
            <span className="brand-mark">P</span>
            <span>PAVIOSI</span>
            <span className="brand-product">Precificação</span>
          </a>
          <nav className="top-actions" aria-label="Ações principais">
            <button
              className="btn btn-ghost"
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
              }
              title={theme === "dark" ? "Tema claro" : "Tema escuro"}
            >
              <i
                className={`bi ${theme === "dark" ? "bi-sun" : "bi-moon-stars"}`}
              />{" "}
              <span>{theme === "dark" ? "Tema claro" : "Tema escuro"}</span>
            </button>
            <a href="#fontes" className="btn btn-ghost">
              <i className="bi bi-journal-check" /> <span>Fontes</span>
            </a>
            <button
              className="btn btn-ghost danger-hover"
              type="button"
              onClick={() =>
                window.confirm(
                  "Limpar o rascunho e todos os cenários salvos neste navegador?",
                ) && clearAll()
              }
            >
              <i className="bi bi-trash3" /> <span>Limpar dados</span>
            </button>
          </nav>
        </div>
      </header>

      <main id="inicio" className="container-fluid app-container">
        <section className="page-intro">
          <div>
            <span className="eyebrow">Calculadora multicanal</span>
            <h1>Quanto sobra em cada venda?</h1>
            <p>
              Informe os dados principais. O resultado é atualizado
              automaticamente.
            </p>
          </div>
          <button
            className="btn btn-soft"
            type="button"
            onClick={() => setShowScenarios((current) => !current)}
            aria-expanded={showScenarios}
          >
            <i className="bi bi-bookmark" /> Cenários{" "}
            {scenarios.length > 0 && (
              <span className="count-badge">{scenarios.length}</span>
            )}
          </button>
        </section>

        {showScenarios && (
          <section className="scenario-bar" aria-label="Cenários salvos">
            <div className="scenario-controls">
              {scenarios.length > 0 && (
                <select
                  className="form-select"
                  defaultValue=""
                  onChange={(event) => {
                    loadScenario(event.target.value);
                    event.target.value = "";
                  }}
                  aria-label="Carregar cenário"
                >
                  <option value="" disabled>
                    Carregar cenário…
                  </option>
                  {scenarios.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              )}
              <input
                className="form-control"
                placeholder="Nome do cenário"
                value={scenarioName}
                onChange={(event) => setScenarioName(event.target.value)}
              />
              <button
                className="btn btn-primary btn-save"
                type="button"
                onClick={handleSave}
              >
                <i className="bi bi-bookmark-plus" />{" "}
                {savedNotice ? "Salvo!" : "Salvar"}
              </button>
            </div>
            <small>
              <i className="bi bi-shield-check" /> Os cenários ficam somente
              neste navegador.
            </small>
          </section>
        )}

        <section className="calculator-workspace">
          <CommonCostsForm values={data.common} onChange={updateCommon} />
          <FocusResult
            channelId={activeChannel}
            marketplace={MARKETPLACES[activeChannel]}
            {...computed[activeChannel]}
            values={data.channels[activeChannel]}
            onChange={(field, value) =>
              updateChannel(activeChannel, field, value)
            }
            marketplaces={MARKETPLACES}
            onSelectChannel={setActiveChannel}
          />
        </section>

        <ComparisonOverview
          computed={computed}
          marketplaces={MARKETPLACES}
          activeChannel={activeChannel}
          onSelect={setActiveChannel}
        />

        <SourcesPanel />
        <footer className="app-footer">
          <span>Calculadora de Precificação Paviosi</span>
          <span>
            Estimativa para apoio à decisão · confirme sempre as regras na sua
            conta
          </span>
        </footer>
      </main>
    </div>
  );
}
