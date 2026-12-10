import { useEffect, useMemo, useState } from "react";
import CommonCostsForm from "./components/CommonCostsForm";
import FocusResult from "./components/FocusResult";
import ComparisonOverview from "./components/ComparisonOverview";
import SourcesPanel from "./components/SourcesPanel";
import WorkspaceTools from "./components/WorkspaceTools";
import { MARKETPLACES } from "./config/marketplaces";
import { usePricingLibrary } from "./hooks/usePricingLibrary";
import { usePwaInstall } from "./hooks/usePwaInstall";
import { usePricingScenarios } from "./hooks/usePricingScenarios";
import {
  calculatePricing,
  detectPriceCliff,
  findMinimumPrice,
  getPriceBoundaries,
  suggestCommercialPrice,
} from "./services/pricingEngine";

const emptyChannel = (defaults) => ({
  ...defaults,
  priceOverride: "",
  sellerDiscountPct: 0,
  sellerDiscountValue: 0,
  platformDiscountPct: 0,
  platformDiscountValue: 0,
  shippingProgramCap: defaults.shippingProgramCap ?? "",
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
  rulesVersion: 4,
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

const downloadFile = (name, content, type) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
};

export default function App() {
  const {
    data,
    setData,
    scenarios,
    saveScenario,
    loadScenario,
    deleteScenario,
    duplicateScenario,
    renameScenario,
    importScenarios,
    clearAll,
  } = usePricingScenarios(INITIAL_STATE);
  const library = usePricingLibrary();
  const pwa = usePwaInstall();
  const [scenarioName, setScenarioName] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [activeChannel, setActiveChannel] = useState("tiktok");
  const [showScenarios, setShowScenarios] = useState(false);
  const [mode, setMode] = useState("quick");

  useEffect(() => {
    const stored = localStorage.getItem("paviosi-hunter-selection-v1");
    if (!stored) return;
    try {
      const selection = JSON.parse(stored);
      if (selection?.title && Number(selection?.price) > 0) {
        setData((current) => ({
          ...current,
          common: {
            ...current.common,
            product: selection.title,
            price: Number(selection.price),
          },
        }));
      }
    } catch {
      // Ignora uma seleção antiga ou inválida sem interromper a calculadora.
    } finally {
      localStorage.removeItem("paviosi-hunter-selection-v1");
    }
  }, [setData]);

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
          // Mostra a mudança de faixa mais próxima acima do preço atual (ou a mais próxima abaixo).
          const cliffs = [
            result.price,
            ...getPriceBoundaries(channelId, config).map((value) => value - 1),
          ]
            .filter((price) => price > 0)
            .map((price) =>
              detectPriceCliff(channelId, data.common, config, price),
            )
            .filter(Boolean);
          const distance = (item) =>
            item.fromPrice >= result.price
              ? item.fromPrice - result.price
              : Number.MAX_SAFE_INTEGER / 2 + (result.price - item.fromPrice);
          const cliff =
            cliffs.sort((a, b) => distance(a) - distance(b))[0] || null;
          const suggested = suggestCommercialPrice(
            channelId,
            data.common,
            config,
            target,
          );
          return [channelId, { result, breakEven, target, suggested, cliff }];
        }),
      ),
    [data],
  );

  const completeResults = Object.entries(computed).filter(
    ([, item]) => item.result.complete,
  );
  const bestChannel = completeResults.sort(
    ([, a], [, b]) => b.result.profit - a.result.profit,
  )[0]?.[0];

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
        [channelId]:
          field === "__profile__"
            ? value
            : { ...current.channels[channelId], [field]: value },
      },
    }));

  const exportJson = () =>
    downloadFile(
      `paviosi-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(
        {
          version: 1,
          exportedAt: new Date().toISOString(),
          data,
          scenarios,
          products: library.productProfiles,
          tariffs: library.tariffProfiles,
        },
        null,
        2,
      ),
      "application/json",
    );

  const exportCsv = () => {
    const quote = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const lines = [
      ["Marketplace", "Preço", "Repasse", "Lucro", "Margem (%)", "Faixa"],
      ...Object.entries(computed).map(([id, item]) => [
        MARKETPLACES[id].name,
        (item.result.price / 100).toFixed(2),
        (item.result.payout / 100).toFixed(2),
        item.result.complete ? (item.result.profit / 100).toFixed(2) : "",
        item.result.complete ? item.result.margin.toFixed(2) : "",
        item.result.band || "",
      ]),
    ];
    downloadFile(
      `paviosi-resultados-${new Date().toISOString().slice(0, 10)}.csv`,
      `\ufeff${lines.map((line) => line.map(quote).join(";")).join("\n")}`,
      "text/csv;charset=utf-8",
    );
  };

  const importBackup = (backup) => {
    if (!backup || backup.version !== 1 || !backup.data?.common) {
      throw new Error("Backup inválido");
    }
    setData(backup.data);
    importScenarios(backup.scenarios);
    library.importLibrary({
      products: backup.products,
      tariffs: backup.tariffs,
    });
  };

  const handleSave = () => {
    saveScenario(scenarioName || data.common.product || "Novo cenário");
    setScenarioName("");
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="calculator-page" id="inicio">
      <div className="container-fluid app-container">
        <section className="page-intro">
          <div>
            <h1>Calculadora de preços</h1>
            <p>
              Compare quanto você recebe e quanto sobra em cada marketplace.
            </p>
          </div>
          <div className="intro-actions">
            <div
              className="mode-switch"
              role="group"
              aria-label="Modo da calculadora"
            >
              <button
                className={mode === "quick" ? "active" : ""}
                type="button"
                aria-pressed={mode === "quick"}
                onClick={() => setMode("quick")}
              >
                Rápido
              </button>
              <button
                className={mode === "advanced" ? "active" : ""}
                type="button"
                aria-pressed={mode === "advanced"}
                onClick={() => setMode("advanced")}
              >
                Avançado
              </button>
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
            <button
              className="btn btn-soft"
              type="button"
              onClick={() =>
                window.confirm(
                  "Limpar o rascunho e todos os cenários salvos neste navegador?",
                ) && clearAll()
              }
            >
              <i className="bi bi-trash3" /> Limpar
            </button>
          </div>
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
          <CommonCostsForm
            values={data.common}
            onChange={updateCommon}
            mode={mode}
            extraCosts={computed[activeChannel].result.costSummary.commonExtras}
          />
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
            common={data.common}
            mode={mode}
            bestChannelName={
              bestChannel ? MARKETPLACES[bestChannel].name : null
            }
          />
        </section>

        <ComparisonOverview
          computed={computed}
          marketplaces={MARKETPLACES}
          activeChannel={activeChannel}
          onSelect={setActiveChannel}
        />

        <WorkspaceTools
          scenarios={scenarios}
          onLoadScenario={loadScenario}
          onDeleteScenario={deleteScenario}
          onDuplicateScenario={duplicateScenario}
          onRenameScenario={renameScenario}
          productProfiles={library.productProfiles}
          tariffProfiles={library.tariffProfiles}
          activeChannel={activeChannel}
          onSaveProduct={(name) => library.saveProduct(name, data.common)}
          onLoadProduct={(id) => {
            const item = library.productProfiles.find(
              (profile) => profile.id === id,
            );
            if (item)
              setData((current) => ({ ...current, common: item.common }));
          }}
          onDeleteProduct={library.deleteProduct}
          onSaveTariff={(name) =>
            library.saveTariff(
              name,
              activeChannel,
              data.channels[activeChannel],
            )
          }
          onLoadTariff={(id) => {
            const item = library.tariffProfiles.find(
              (profile) => profile.id === id,
            );
            if (item) updateChannel(activeChannel, "__profile__", item.config);
          }}
          onDeleteTariff={library.deleteTariff}
          onExportJson={exportJson}
          onExportCsv={exportCsv}
          onImport={importBackup}
          canInstall={pwa.canInstall}
          onInstall={pwa.install}
          computed={computed}
          marketplaces={MARKETPLACES}
        />

        <SourcesPanel />
        <footer className="app-footer">
          <span>Calculadora de Precificação Paviosi</span>
          <span>
            Estimativa para apoio à decisão · confirme sempre as regras na sua
            conta
          </span>
        </footer>
      </div>
    </div>
  );
}
