import { useState } from "react";
import PriceChart, { RANGES } from "./PriceChart.jsx";
import { money, pct, trend } from "../lib/format.js";

const CHANGES = [
  ["1h", "price_change_percentage_1h_in_currency"],
  ["24h", "price_change_percentage_24h_in_currency"],
  ["7d", "price_change_percentage_7d_in_currency"],
  ["30d", "price_change_percentage_30d_in_currency"],
  ["1a", "price_change_percentage_1y_in_currency"],
];

export default function CoinHero({ coin, cur, theme }) {
  const [days, setDays] = useState(7);
  const ch24 = coin.price_change_percentage_24h_in_currency;

  return (
    <section className="panel hero" aria-labelledby="hero-title">
      <div className="hero__top">
        <div className="hero__id">
          <img src={coin.image} alt="" width="44" height="44" />
          <div>
            <h1 id="hero-title">{coin.name} <span className="sym">{coin.symbol.toUpperCase()}</span></h1>
            <p className="muted">Puesto #{coin.market_cap_rank} por capitalización</p>
          </div>
        </div>
        <div className="hero__price">
          <p className="price-xl">{money(coin.current_price, cur)}</p>
          <span className={`chip chip--${trend(ch24)}`}>{pct(ch24)} · 24h</span>
        </div>
      </div>

      <div className="hero__bar">
        <ul className="changes">
          {CHANGES.map(([label, key]) => (
            <li key={label}>
              <span>{label}</span>
              <strong className={`t-${trend(coin[key])}`}>{pct(coin[key])}</strong>
            </li>
          ))}
        </ul>
        <div className="seg" role="tablist" aria-label="Rango de la gráfica">
          {RANGES.map((r) => (
            <button key={r.days} role="tab" aria-selected={days === r.days} className={days === r.days ? "is-active" : ""} onClick={() => setDays(r.days)}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <PriceChart coin={coin} cur={cur} days={days} theme={theme} />

      <dl className="hero__stats">
        <div><dt>Capitalización</dt><dd>{money(coin.market_cap, cur, { compact: true })}</dd></div>
        <div><dt>Volumen 24h</dt><dd>{money(coin.total_volume, cur, { compact: true })}</dd></div>
        <div><dt>Máx. 24h</dt><dd>{money(coin.high_24h, cur)}</dd></div>
        <div><dt>Mín. 24h</dt><dd>{money(coin.low_24h, cur)}</dd></div>
        <div><dt>Máximo histórico</dt><dd>{money(coin.ath, cur)}</dd></div>
        <div><dt>En circulación</dt><dd>{coin.circulating_supply ? `${Math.round(coin.circulating_supply).toLocaleString("es-CO")} ${coin.symbol.toUpperCase()}` : "—"}</dd></div>
      </dl>
    </section>
  );
}
