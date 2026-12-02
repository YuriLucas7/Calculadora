import { SOURCE_LINKS } from "../config/marketplaces";

export default function SourcesPanel() {
  return (
    <details className="sources-panel" id="fontes">
      <summary>
        <span>
          <i className="bi bi-journal-check" /> Regras e fontes oficiais
        </span>
        <small>Consulta: 01/12/2026</small>
      </summary>
      <div className="sources-body">
        <p>
          Taxas mudam por categoria, contrato e conta. Confirme o extrato antes
          de publicar preços.
        </p>
        <div className="source-list">
          {SOURCE_LINKS.map((source) => (
            <a
              className="source-item"
              href={source.url}
              target="_blank"
              rel="noreferrer"
              key={`${source.marketplace}-${source.title}`}
            >
              <span className="source-market">{source.marketplace}</span>
              <span className="source-copy">
                <strong>{source.title}</strong>
                <small>{source.detail}</small>
                <em>{source.effective}</em>
              </span>
              <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </details>
  );
}
