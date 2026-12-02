import { useEffect, useState } from "react";
import {
  HashRouter,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import CalculatorPage from "./App";
import HunterPage from "./pages/HunterPage";
import { useTheme } from "./hooks/useTheme";

const NAV_ITEMS = [
  {
    to: "/calculadora",
    icon: "bi-calculator",
    label: "Calculadora",
    detail: "Margem e preço",
  },
  {
    to: "/hunter",
    icon: "bi-binoculars",
    label: "Hunter",
    detail: "Pesquisa de mercado",
  },
];

function PlatformLayout() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "auto" });
    document.title =
      location.pathname === "/hunter"
        ? "Hunter de Produtos | Paviosi"
        : "Calculadora de Precificação Paviosi";
  }, [location.pathname]);

  const pageTitle = location.pathname === "/hunter" ? "Hunter" : "Calculadora";

  return (
    <div className="platform-shell">
      <aside className={`app-sidebar ${menuOpen ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">P</span>
          <span>
            <strong>PAVIOSI</strong>
            <small>Central de vendas</small>
          </span>
        </div>

        <nav className="sidebar-nav" aria-label="Navegação principal">
          <span className="sidebar-label">Ferramentas</span>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="sidebar-icon">
                <i className={`bi ${item.icon}`} />
              </span>
              <span>
                <strong>{item.label}</strong>
                <small>{item.detail}</small>
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-theme" type="button" onClick={toggleTheme}>
            <i
              className={`bi ${theme === "dark" ? "bi-sun" : "bi-moon-stars"}`}
            />
            <span>{theme === "dark" ? "Tema claro" : "Tema escuro"}</span>
          </button>
          <small>Dados salvos neste navegador</small>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="Fechar menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="platform-content">
        <header className="mobile-appbar">
          <button
            className="mobile-menu-button"
            type="button"
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <i className="bi bi-list" />
          </button>
          <strong>{pageTitle}</strong>
          <span className="mobile-brand-mark">P</span>
        </header>

        <main className="route-stage">
          <Routes>
            <Route path="/" element={<Navigate to="/calculadora" replace />} />
            <Route path="/calculadora" element={<CalculatorPage />} />
            <Route path="/hunter" element={<HunterPage />} />
            <Route path="*" element={<Navigate to="/calculadora" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function PlatformApp() {
  return (
    <HashRouter>
      <PlatformLayout />
    </HashRouter>
  );
}
