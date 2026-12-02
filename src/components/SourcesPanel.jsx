import { SOURCE_LINKS } from "../config/marketplaces";

export default function SourcesPanel() {
  return (
    <section className="panel-card sources-panel" id="fontes" aria-labelledby="sources-title">
      <div className="section-heading">
        <div><span className="eyebrow">Transparência</span><h2 id="sources-title">Regras e fontes oficiais</h2></div>
        <span className="consulted-date">Consulta: 01/12/2026</span>
      </div>
      <p className="sources-intro">Taxas mudam por categoria, contrato e conta. Use esta simulação como apoio e confirme o extrato antes de publicar preços.</p>
      <div className="source-list">
        {SOURCE_LINKS.map((source) => (
          <a className="source-item" href={source.url} target="_blank" rel="noreferrer" key={`${source.marketplace}-${source.title}`}>
            <span className="source-market">{source.marketplace}</span>
            <span className="source-copy"><strong>{source.title}</strong><small>{source.detail}</small><em>{source.effective}</em></span>
            <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
