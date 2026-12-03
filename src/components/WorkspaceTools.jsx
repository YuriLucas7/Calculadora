import { useRef, useState } from "react";
import ComparisonExport from "./ComparisonExport";

export default function WorkspaceTools({
  scenarios,
  onLoadScenario,
  onDeleteScenario,
  onDuplicateScenario,
  onRenameScenario,
  productProfiles,
  tariffProfiles,
  activeChannel,
  onSaveProduct,
  onLoadProduct,
  onDeleteProduct,
  onSaveTariff,
  onLoadTariff,
  onDeleteTariff,
  onExportJson,
  onExportCsv,
  onImport,
  canInstall,
  onInstall,
  computed,
  marketplaces,
}) {
  const [productName, setProductName] = useState("");
  const [tariffName, setTariffName] = useState("");
  const fileRef = useRef(null);
  const channelTariffs = tariffProfiles.filter(
    (item) => item.channelId === activeChannel,
  );

  const importFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      onImport(JSON.parse(await file.text()));
    } catch {
      window.alert(
        "O arquivo selecionado não é um backup válido da calculadora.",
      );
    }
    event.target.value = "";
  };

  const library = (
    <details className="workspace-tools">
      <summary>
        <span>
          <i className="bi bi-collection" /> Biblioteca e ferramentas
        </span>
        <small>Perfis e cenários</small>
      </summary>
      <div className="tools-grid">
        <section className="tool-section">
          <h3>
            <i className="bi bi-box-seam" /> Produtos
          </h3>
          <div className="tool-save-row">
            <input
              className="form-control"
              placeholder="Nome do produto"
              value={productName}
              onChange={(event) => setProductName(event.target.value)}
            />
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                onSaveProduct(productName);
                setProductName("");
              }}
            >
              Salvar perfil
            </button>
          </div>
          <div className="saved-list">
            {productProfiles.length === 0 && (
              <small>Nenhum produto salvo.</small>
            )}
            {productProfiles.map((item) => (
              <div className="saved-item" key={item.id}>
                <button type="button" onClick={() => onLoadProduct(item.id)}>
                  <strong>{item.name}</strong>
                  <small>Carregar custos</small>
                </button>
                <button
                  className="icon-action danger"
                  type="button"
                  onClick={() => onDeleteProduct(item.id)}
                  aria-label={`Excluir ${item.name}`}
                >
                  <i className="bi bi-trash3" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="tool-section">
          <h3>
            <i className="bi bi-percent" /> Tarifas do canal
          </h3>
          <div className="tool-save-row">
            <input
              className="form-control"
              placeholder="Ex.: Clássico decoração"
              value={tariffName}
              onChange={(event) => setTariffName(event.target.value)}
            />
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                onSaveTariff(tariffName);
                setTariffName("");
              }}
            >
              Salvar perfil
            </button>
          </div>
          <div className="saved-list">
            {channelTariffs.length === 0 && (
              <small>Nenhum perfil para este canal.</small>
            )}
            {channelTariffs.map((item) => (
              <div className="saved-item" key={item.id}>
                <button type="button" onClick={() => onLoadTariff(item.id)}>
                  <strong>{item.name}</strong>
                  <small>Aplicar regras</small>
                </button>
                <button
                  className="icon-action danger"
                  type="button"
                  onClick={() => onDeleteTariff(item.id)}
                  aria-label={`Excluir ${item.name}`}
                >
                  <i className="bi bi-trash3" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="tool-section scenarios-section">
          <h3>
            <i className="bi bi-bookmarks" /> Cenários
          </h3>
          <div className="saved-list">
            {scenarios.length === 0 && <small>Nenhum cenário salvo.</small>}
            {scenarios.map((item) => (
              <div className="saved-item scenario-item" key={item.id}>
                <button type="button" onClick={() => onLoadScenario(item.id)}>
                  <strong>{item.name}</strong>
                  <small>
                    {new Date(item.savedAt).toLocaleDateString("pt-BR")}
                  </small>
                </button>
                <div className="item-actions">
                  <button
                    className="icon-action"
                    type="button"
                    onClick={() => onDuplicateScenario(item.id)}
                    aria-label={`Duplicar ${item.name}`}
                  >
                    <i className="bi bi-copy" />
                  </button>
                  <button
                    className="icon-action"
                    type="button"
                    onClick={() => {
                      const name = window.prompt(
                        "Novo nome do cenário",
                        item.name,
                      );
                      if (name) onRenameScenario(item.id, name);
                    }}
                    aria-label={`Renomear ${item.name}`}
                  >
                    <i className="bi bi-pencil" />
                  </button>
                  <button
                    className="icon-action danger"
                    type="button"
                    onClick={() => onDeleteScenario(item.id)}
                    aria-label={`Excluir ${item.name}`}
                  >
                    <i className="bi bi-trash3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </details>
  );

  return (
    <>
      <section
        className="tool-section export-section workspace-exports d-print-none"
        aria-labelledby="workspace-exports-title"
      >
        <h3 id="workspace-exports-title">
          <i className="bi bi-download" /> Exportar e instalar
        </h3>
        <ComparisonExport computed={computed} marketplaces={marketplaces}>
          <button
            className="btn btn-outline-primary"
            type="button"
            onClick={onExportJson}
          >
            <i className="bi bi-filetype-json" /> Backup
          </button>
          <button
            className="btn btn-outline-primary"
            type="button"
            onClick={onExportCsv}
          >
            <i className="bi bi-filetype-csv" /> CSV
          </button>
          <button
            className="btn btn-outline-primary"
            type="button"
            onClick={() => window.print()}
          >
            <i className="bi bi-file-earmark-pdf" /> PDF
          </button>
          <button
            className="btn btn-outline-primary"
            type="button"
            onClick={() => fileRef.current?.click()}
          >
            <i className="bi bi-upload" /> Importar
          </button>
          {canInstall && (
            <button
              className="btn btn-primary"
              type="button"
              onClick={onInstall}
            >
              <i className="bi bi-phone" /> Instalar app
            </button>
          )}
        </ComparisonExport>
        <input
          ref={fileRef}
          className="visually-hidden"
          type="file"
          accept="application/json,.json"
          onChange={importFile}
        />
        <small>
          O backup inclui dados, perfis e cenários. “PDF” abre a impressão
          otimizada.
        </small>
      </section>
      {library}
    </>
  );
}
