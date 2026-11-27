import { money, pct, trend } from "../lib/format.js";

export default function GlobalStrip({ global, cur }) {
  if (!global) return null;
  const g = global.data;
  const mcap = g.total_market_cap?.[cur];
  const vol = g.total_volume?.[cur];
  const ch = g.market_cap_change_percentage_24h_usd;
  return (
    <div className="strip wrap" role="region" aria-label="Resumen del mercado">
      <div><span>Capitalización total</span><strong>{money(mcap, cur, { compact: true })}</strong><em className={`t-${trend(ch)}`}>{pct(ch)}</em></div>
      <div><span>Volumen 24h</span><strong>{money(vol, cur, { compact: true })}</strong></div>
      <div><span>Dominancia BTC</span><strong>{g.market_cap_percentage?.btc?.toFixed(1)}%</strong></div>
      <div><span>Dominancia ETH</span><strong>{g.market_cap_percentage?.eth?.toFixed(1)}%</strong></div>
      <div><span>Criptomonedas activas</span><strong>{g.active_cryptocurrencies?.toLocaleString("es-CO")}</strong></div>
    </div>
  );
}
