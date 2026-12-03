import { useEffect, useState } from "react";
import { createComparisonImage } from "../services/comparisonImage";

export default function ComparisonExport({ computed, marketplaces, children }) {
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [shareFailed, setShareFailed] = useState(false);
  const current = report?.computed === computed ? report : null;
  const hasPrice = Object.values(computed).some(
    ({ result }) => result.price > 0,
  );
  const canShare =
    current &&
    typeof navigator.share === "function" &&
    navigator.canShare?.({ files: [current.file] });

  useEffect(() => {
    if (!report) return;
    return () => URL.revokeObjectURL(report.url);
  }, [report]);

  async function prepareImage() {
    setBusy(true);
    setError("");
    setShareFailed(false);
    try {
      const file = await createComparisonImage({
        computed,
        marketplaces,
      });
      setReport({ file, computed, url: URL.createObjectURL(file) });
    } catch {
      setError("Não foi possível gerar a imagem. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function shareImage() {
    if (!current) return;
    setShareFailed(false);
    try {
      await navigator.share({ files: [current.file] });
    } catch (failure) {
      if (failure.name !== "AbortError") setShareFailed(true);
    }
  }

  return (
    <div className="comparison-export d-print-none">
      <div className="export-actions">
        {children}
        <button
          className="btn btn-outline-primary"
          type="button"
          onClick={prepareImage}
          disabled={busy || !hasPrice}
        >
          <i className="bi bi-image" aria-hidden="true" />{" "}
          {busy ? "Gerando imagem…" : "Exportar imagem"}
        </button>
      </div>
      {!hasPrice && (
        <p className="comparison-export-hint">
          Informe o preço de venda para gerar a imagem.
        </p>
      )}
      {error && (
        <p className="mb-0" role="alert">
          {error}
        </p>
      )}
      {current && (
        <section className="mt-3" aria-label="Exportação do comparativo">
          <div className="d-flex flex-wrap gap-2 align-items-center">
            <a
              className="btn btn-primary"
              href={current.url}
              download={current.file.name}
            >
              <i className="bi bi-download" aria-hidden="true" /> Baixar PNG
            </a>
            {canShare && (
              <button
                className="btn btn-soft"
                type="button"
                onClick={shareImage}
              >
                <i className="bi bi-share" aria-hidden="true" /> Compartilhar
                imagem
              </button>
            )}
            {(!canShare || shareFailed) && (
              <a
                className="btn btn-soft"
                href="https://web.whatsapp.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="bi bi-whatsapp" aria-hidden="true" /> Abrir
                WhatsApp
              </a>
            )}
          </div>
          <p className="comparison-export-hint" aria-live="polite">
            {canShare && !shareFailed
              ? "Escolha WhatsApp ou outro app no menu de compartilhamento."
              : "Baixe a imagem e anexe o PNG na conversa ou no app de sua escolha."}
          </p>
          <details>
            <summary>Prévia da imagem</summary>
            <img
              className="comparison-export-preview"
              src={current.url}
              alt="Quatro cards com o lucro e a margem de cada marketplace."
            />
          </details>
        </section>
      )}
    </div>
  );
}
