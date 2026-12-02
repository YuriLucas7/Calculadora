import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import MarketplaceLogo from "../components/MarketplaceLogo";
import { MARKETPLACES } from "../config/marketplaces";
import { formatMoney } from "../utils/money";
import {
  calculateMarketStats,
  MARKETPLACE_SEARCH_LINKS,
  searchMercadoLivre,
} from "../services/hunterService";

const PROVIDERS = [
  {
    id: "mercadoLivre",
    status: "ready",
    label: "API estruturada",
    detail: "Pronta para ativar com credenciais oficiais.",
  },
  {
    id: "tiktok",
    status: "planned",
    label: "Conector preparado",
    detail: "Depende da autorização da conta TikTok Shop.",
  },
  {
    id: "shein",
    status: "planned",
    label: "Conector preparado",
    detail: "Aguardando acesso à integração de vendedor.",
  },
  {
    id: "shopee",
    status: "planned",
    label: "Conector preparado",
    detail: "Aguardando credenciais da Open Platform.",
  },
];

const moneyFromNumber = (value) => formatMoney(Math.round(value * 100));

export default function HunterPage() {
  const navigate = useNavigate();
  const requestRef = useRef(null);
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [limit, setLimit] = useState(24);
  const [sort, setSort] = useState("relevance");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const sortedResults = useMemo(() => {
    if (sort === "price-asc")
      return [...results].sort((a, b) => a.price - b.price);
    if (sort === "price-desc")
      return [...results].sort((a, b) => b.price - a.price);
    return results;
  }, [results, sort]);
  const stats = useMemo(() => calculateMarketStats(results), [results]);

  const handleSearch = async (event) => {
    event.preventDefault();
    const cleanQuery = query.trim();
    if (cleanQuery.length < 2) {
      setError("Digite pelo menos 2 caracteres para pesquisar.");
      return;
    }

    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setSubmittedQuery(cleanQuery);
    setStatus("loading");
    setError("");
    setResults([]);

    try {
      const items = await searchMercadoLivre(
        cleanQuery,
        limit,
        controller.signal,
      );
      setResults(items);
      setStatus("success");
    } catch (searchError) {
      if (searchError.name === "AbortError") return;
      setStatus("error");
      setError(searchError.message || "Não foi possível concluir a busca.");
    }
  };

  const useInCalculator = (item) => {
    localStorage.setItem(
      "paviosi-hunter-selection-v1",
      JSON.stringify({ title: item.title, price: item.price }),
    );
    navigate("/calculadora");
  };

  return (
    <div className="hunter-page">
      <div className="container-fluid app-container">
        <section className="hunter-hero">
          <div className="hunter-hero-copy">
            <span className="eyebrow">Pesquisa de mercado</span>
            <h1>Encontre o preço certo antes de anunciar.</h1>
            <p>
              Pesquise produtos semelhantes, compare a faixa de preços e envie
              um anúncio direto para a calculadora.
            </p>
          </div>

          <form className="hunter-search" onSubmit={handleSearch}>
            <div className="hunter-search-main">
              <i className="bi bi-search" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: Kit 6 potes herméticos 1 litro"
                aria-label="Produto que deseja pesquisar"
              />
              <select
                value={limit}
                onChange={(event) => setLimit(Number(event.target.value))}
                aria-label="Quantidade de anúncios"
              >
                <option value="12">12 anúncios</option>
                <option value="24">24 anúncios</option>
                <option value="48">48 anúncios</option>
              </select>
              <button className="btn btn-primary" type="submit">
                {status === "loading" ? (
                  <>
                    <span className="spinner-border spinner-border-sm" />
                    Buscando
                  </>
                ) : (
                  <>
                    <i className="bi bi-binoculars" /> Buscar
                  </>
                )}
              </button>
            </div>
            <small>
              Quanto mais específico o nome, marca ou modelo, melhores serão os
              resultados.
            </small>
          </form>
        </section>

        <section className="hunter-providers" aria-label="Fontes de pesquisa">
          {PROVIDERS.map((provider) => {
            const marketplace = MARKETPLACES[provider.id];
            return (
              <article className="hunter-provider" key={provider.id}>
                <MarketplaceLogo
                  channelId={provider.id}
                  marketplace={marketplace}
                />
                <div>
                  <strong>{marketplace.name}</strong>
                  <span className={`provider-status ${provider.status}`}>
                    {provider.label}
                  </span>
                  <small>{provider.detail}</small>
                </div>
                {submittedQuery && (
                  <a
                    href={MARKETPLACE_SEARCH_LINKS[provider.id](submittedQuery)}
                    target="_blank"
                    rel="noreferrer"
                    className="provider-open"
                    aria-label={`Abrir pesquisa no ${marketplace.name}`}
                    title={`Abrir no ${marketplace.name}`}
                  >
                    <i className="bi bi-box-arrow-up-right" />
                  </a>
                )}
              </article>
            );
          })}
        </section>

        {error && (
          <div className="hunter-alert" role="alert">
            <i className="bi bi-exclamation-circle" />
            <div>
              <strong>Não conseguimos carregar os anúncios.</strong>
              <span>{error}</span>
            </div>
          </div>
        )}

        {status === "loading" && (
          <section className="hunter-loading" aria-label="Buscando anúncios">
            {Array.from({ length: 8 }, (_, index) => (
              <div className="hunter-loading-card" key={index}>
                <span />
                <div>
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            ))}
          </section>
        )}

        {status === "idle" && (
          <section className="hunter-empty">
            <div className="hunter-empty-icon">
              <i className="bi bi-search-heart" />
            </div>
            <h2>Comece pelo produto</h2>
            <p>
              Digite o nome completo, marca, modelo ou EAN. O Hunter organizará
              os anúncios encontrados para facilitar sua comparação.
            </p>
            <div className="hunter-tips">
              <span>
                <i className="bi bi-check2" /> Compare produtos equivalentes
              </span>
              <span>
                <i className="bi bi-check2" /> Veja média e mediana
              </span>
              <span>
                <i className="bi bi-check2" /> Leve o preço à calculadora
              </span>
            </div>
          </section>
        )}

        {status === "success" && (
          <>
            <section className="hunter-summary">
              <div className="hunter-summary-title">
                <span className="eyebrow">Resultado da pesquisa</span>
                <h2>{submittedQuery}</h2>
                <p>{results.length} anúncios encontrados no Mercado Livre.</p>
              </div>
              {stats && (
                <div className="hunter-stats">
                  <div>
                    <span>Menor</span>
                    <strong>{moneyFromNumber(stats.minimum)}</strong>
                  </div>
                  <div>
                    <span>Mediana</span>
                    <strong>{moneyFromNumber(stats.median)}</strong>
                  </div>
                  <div>
                    <span>Média</span>
                    <strong>{moneyFromNumber(stats.average)}</strong>
                  </div>
                  <div>
                    <span>Maior</span>
                    <strong>{moneyFromNumber(stats.maximum)}</strong>
                  </div>
                </div>
              )}
              <label className="hunter-sort">
                <span>Ordenar</span>
                <select
                  className="form-select"
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                >
                  <option value="relevance">Mais relevantes</option>
                  <option value="price-asc">Menor preço</option>
                  <option value="price-desc">Maior preço</option>
                </select>
              </label>
            </section>

            {results.length > 0 ? (
              <section
                className="hunter-results"
                aria-label="Anúncios encontrados"
              >
                {sortedResults.map((item) => (
                  <article className="hunter-result-card" key={item.id}>
                    <a
                      className="result-image"
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {item.thumbnail ? (
                        <img src={item.thumbnail} alt="" loading="lazy" />
                      ) : (
                        <i className="bi bi-image" />
                      )}
                      {item.freeShipping && <span>Frete grátis</span>}
                    </a>
                    <div className="result-body">
                      <div className="result-source">
                        <MarketplaceLogo
                          channelId="mercadoLivre"
                          marketplace={MARKETPLACES.mercadoLivre}
                        />
                        <span>{item.condition}</span>
                      </div>
                      <a
                        className="result-title"
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {item.title}
                      </a>
                      <div className="result-price">
                        {item.originalPrice > item.price && (
                          <del>{moneyFromNumber(item.originalPrice)}</del>
                        )}
                        <strong>{moneyFromNumber(item.price)}</strong>
                        {item.installments && (
                          <small>{item.installments}</small>
                        )}
                      </div>
                      <div className="result-actions">
                        <button
                          className="btn btn-primary"
                          type="button"
                          onClick={() => useInCalculator(item)}
                        >
                          <i className="bi bi-calculator" /> Calcular margem
                        </button>
                        <a
                          className="btn btn-outline-secondary"
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Abrir anúncio"
                        >
                          <i className="bi bi-box-arrow-up-right" />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            ) : (
              <section className="hunter-empty compact">
                <h2>Nenhum anúncio encontrado</h2>
                <p>Tente retirar detalhes ou usar outro nome para o produto.</p>
              </section>
            )}
          </>
        )}

        <footer className="hunter-footnote">
          <i className="bi bi-shield-check" /> Os preços pertencem aos anúncios
          consultados e podem mudar. Confirme produto, variação e frete antes de
          comparar.
        </footer>
      </div>
    </div>
  );
}
