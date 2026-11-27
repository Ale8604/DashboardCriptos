import { useEffect, useMemo, useState } from "react";
import { FiRepeat } from "react-icons/fi";
import { num } from "../lib/format.js";

function CoinSelect({ coins, value, onChange, label }) {
  const coin = coins.find((c) => c.id === value);
  return (
    <label className="csel">
      <span className="sr-only">{label}</span>
      {coin && <img src={coin.image} alt="" width="22" height="22" />}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {coins.map((c) => (
          <option key={c.id} value={c.id}>{c.symbol.toUpperCase()} · {c.name}</option>
        ))}
      </select>
    </label>
  );
}

export default function Converter({ coins }) {
  const [from, setFrom] = useState("bitcoin");
  const [to, setTo] = useState("ethereum");
  const [amount, setAmount] = useState("1");

  useEffect(() => {
    if (coins.length && !coins.some((c) => c.id === to)) setTo(coins[1]?.id);
  }, [coins, to]);

  const a = coins.find((c) => c.id === from);
  const b = coins.find((c) => c.id === to);
  const value = parseFloat(amount.replace(",", "."));
  const rate = a && b ? a.current_price / b.current_price : null;
  const result = useMemo(() => (rate && !Number.isNaN(value) ? value * rate : null), [rate, value]);

  const swap = () => { setFrom(to); setTo(from); };

  return (
    <section className="panel conv" aria-labelledby="conv-title">
      <div className="panel__head">
        <h2 id="conv-title">Conversor</h2>
        <span className="muted small">Entre criptomonedas</span>
      </div>
      <div className="conv__row">
        <input
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))}
          aria-label="Cantidad a convertir"
        />
        <CoinSelect coins={coins} value={from} onChange={setFrom} label="Moneda de origen" />
      </div>
      <button className="conv__swap" onClick={swap} aria-label="Intercambiar monedas"><FiRepeat /></button>
      <div className="conv__row conv__row--out">
        <output aria-live="polite">{result == null ? "0" : num(result, result < 1 ? 8 : 6)}</output>
        <CoinSelect coins={coins} value={to} onChange={setTo} label="Moneda de destino" />
      </div>
      {rate && a && b && (
        <p className="conv__rate mono">1 {a.symbol.toUpperCase()} = {num(rate, rate < 1 ? 8 : 4)} {b.symbol.toUpperCase()}</p>
      )}
    </section>
  );
}
