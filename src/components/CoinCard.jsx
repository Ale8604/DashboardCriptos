import Sparkline from "./Sparkline.jsx";
import { money, pct, trend } from "../lib/format.js";

export default function CoinCard({ coin, cur, active, onSelect }) {
  const ch = coin.price_change_percentage_7d_in_currency;
  return (
    <button className={`panel mini ${active ? "is-active" : ""}`} onClick={() => onSelect(coin.id)} aria-pressed={active}>
      <div className="mini__top">
        <img src={coin.image} alt="" width="28" height="28" />
        <span className="mini__name">{coin.name}</span>
        <span className="sym">{coin.symbol.toUpperCase()}</span>
      </div>
      <p className="mini__price">{money(coin.current_price, cur)}</p>
      <div className="mini__bottom">
        <span className={`t-${trend(ch)}`}>{pct(ch)} <small>7d</small></span>
        <Sparkline data={coin.sparkline_in_7d?.price} up={ch >= 0} width={110} height={34} fill />
      </div>
    </button>
  );
}
