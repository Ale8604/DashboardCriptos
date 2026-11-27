import { FiMoon, FiSun, FiRefreshCw } from "react-icons/fi";
import { CURRENCIES } from "../lib/format.js";

export default function Header({ cur, setCur, theme, toggleTheme, updated, refreshing, onRefresh }) {
  return (
    <header className="topbar">
      <div className="wrap topbar__inner">
        <a href="/" className="brand" aria-label="Crypto Statistics, inicio">
          <span className="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M4 16 L9 11 L13 14 L20 6" /></svg>
          </span>
          <span className="brand__name">Crypto<b>Statistics</b></span>
        </a>

        <div className="topbar__right">
          <span className="live small">
            <span className="live__dot" aria-hidden="true" />
            {updated ? `Actualizado ${updated.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}` : "Conectando…"}
          </span>
          <button className="icon-btn" onClick={onRefresh} aria-label="Actualizar datos" disabled={refreshing}>
            <FiRefreshCw className={refreshing ? "spin" : ""} />
          </button>
          <label className="cur">
            <span className="sr-only">Divisa</span>
            <select value={cur} onChange={(e) => setCur(e.target.value)}>
              {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
            </select>
          </label>
          <button className="icon-btn" onClick={toggleTheme} aria-label={theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}>
            {theme === "dark" ? <FiSun /> : <FiMoon />}
          </button>
        </div>
      </div>
    </header>
  );
}
