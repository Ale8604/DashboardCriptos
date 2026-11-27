import { useMemo, useState } from "react";
import { FiSearch, FiStar, FiChevronUp, FiChevronDown, FiX } from "react-icons/fi";
import Sparkline from "./Sparkline.jsx";
import { money, pct, trend } from "../lib/format.js";

const COLS = [
  { key: "market_cap_rank", label: "#", cls: "c-rank" },
  { key: "name", label: "Moneda", cls: "c-name" },
  { key: "current_price", label: "Precio", cls: "c-num" },
  { key: "price_change_percentage_1h_in_currency", label: "1h", cls: "c-num c-hide-md" },
  { key: "price_change_percentage_24h_in_currency", label: "24h", cls: "c-num" },
  { key: "price_change_percentage_7d_in_currency", label: "7d", cls: "c-num c-hide-sm" },
  { key: "total_volume", label: "Volumen 24h", cls: "c-num c-hide-md" },
  { key: "market_cap", label: "Capitalización", cls: "c-num c-hide-sm" },
];

export default function MarketTable({ coins, cur, selected, onSelect, favs, toggleFav }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState({ key: "market_cap_rank", dir: 1 });
  const [onlyFavs, setOnlyFavs] = useState(false);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return coins
      .filter((c) => !onlyFavs || favs.includes(c.id))
      .filter((c) => !term || c.name.toLowerCase().includes(term) || c.symbol.toLowerCase().includes(term))
      .sort((a, b) => {
        const x = a[sort.key], y = b[sort.key];
        if (typeof x === "string") return x.localeCompare(y, "es") * sort.dir;
        return ((x ?? -Infinity) - (y ?? -Infinity)) * sort.dir;
      });
  }, [coins, q, sort, onlyFavs, favs]);

  const sortBy = (key) =>
    setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: key === "market_cap_rank" || key === "name" ? 1 : -1 }));

  return (
    <section className="panel table-panel" aria-labelledby="mkt-title">
      <div className="panel__head panel__head--wrap">
        <div>
          <h2 id="mkt-title">Mercado</h2>
          <span className="muted small">Top 50 por capitalización</span>
        </div>
        <div className="table-tools">
          <div className="seg">
            <button className={!onlyFavs ? "is-active" : ""} onClick={() => setOnlyFavs(false)}>Todas</button>
            <button className={onlyFavs ? "is-active" : ""} onClick={() => setOnlyFavs(true)}>
              <FiStar aria-hidden="true" /> Favoritas {favs.length > 0 && <span className="count">{favs.length}</span>}
            </button>
          </div>
          <label className="search">
            <FiSearch aria-hidden="true" />
            <input type="search" placeholder="Buscar moneda" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar moneda" />
            {q && <button onClick={() => setQ("")} aria-label="Borrar búsqueda"><FiX /></button>}
          </label>
        </div>
      </div>

      <div className="table-wrap">
        <table className="mkt">
          <thead>
            <tr>
              <th className="c-fav"><span className="sr-only">Favorita</span></th>
              {COLS.map((c) => (
                <th key={c.key} className={c.cls} aria-sort={sort.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
                  <button onClick={() => sortBy(c.key)}>
                    {c.label}
                    {sort.key === c.key && (sort.dir === 1 ? <FiChevronUp /> : <FiChevronDown />)}
                  </button>
                </th>
              ))}
              <th className="c-spark c-hide-sm">Últimos 7 días</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const ch7 = c.price_change_percentage_7d_in_currency;
              const isFav = favs.includes(c.id);
              return (
                <tr key={c.id} className={selected === c.id ? "is-active" : ""} onClick={() => onSelect(c.id)}>
                  <td className="c-fav">
                    <button
                      className={`fav ${isFav ? "is-on" : ""}`}
                      onClick={(e) => { e.stopPropagation(); toggleFav(c.id); }}
                      aria-label={isFav ? `Quitar ${c.name} de favoritas` : `Agregar ${c.name} a favoritas`}
                      aria-pressed={isFav}
                    >
                      <FiStar />
                    </button>
                  </td>
                  <td className="c-rank mono">{c.market_cap_rank}</td>
                  <td className="c-name">
                    <button className="coin" onClick={(e) => { e.stopPropagation(); onSelect(c.id); }}>
                      <img src={c.image} alt="" width="24" height="24" loading="lazy" />
                      <span className="coin__name">{c.name}</span>
                      <span className="sym">{c.symbol.toUpperCase()}</span>
                    </button>
                  </td>
                  <td className="c-num mono">{money(c.current_price, cur)}</td>
                  <td className={`c-num c-hide-md mono t-${trend(c.price_change_percentage_1h_in_currency)}`}>{pct(c.price_change_percentage_1h_in_currency)}</td>
                  <td className={`c-num mono t-${trend(c.price_change_percentage_24h_in_currency)}`}>{pct(c.price_change_percentage_24h_in_currency)}</td>
                  <td className={`c-num c-hide-sm mono t-${trend(ch7)}`}>{pct(ch7)}</td>
                  <td className="c-num c-hide-md mono">{money(c.total_volume, cur, { compact: true })}</td>
                  <td className="c-num c-hide-sm mono">{money(c.market_cap, cur, { compact: true })}</td>
                  <td className="c-spark c-hide-sm"><Sparkline data={c.sparkline_in_7d?.price} up={ch7 >= 0} width={130} height={36} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && (
          <p className="table-empty">{onlyFavs && !favs.length ? "Aún no tienes favoritas. Toca la ★ de una moneda para guardarla." : "No hay monedas que coincidan con tu búsqueda."}</p>
        )}
      </div>
    </section>
  );
}
