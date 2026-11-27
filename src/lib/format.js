export const CURRENCIES = [
  { code: "usd", label: "USD" },
  { code: "eur", label: "EUR" },
  { code: "cop", label: "COP" },
  { code: "mxn", label: "MXN" },
  { code: "ars", label: "ARS" },
  { code: "brl", label: "BRL" },
  { code: "clp", label: "CLP" },
  { code: "gbp", label: "GBP" },
  { code: "btc", label: "BTC" },
];

const crypto = { btc: "₿" };

export function money(value, cur, { compact = false } = {}) {
  if (value == null || Number.isNaN(value)) return "—";
  if (crypto[cur]) {
    const digits = value < 0.001 ? 8 : value < 1 ? 6 : 4;
    return `${crypto[cur]}${value.toLocaleString("es-CO", { maximumFractionDigits: compact ? 2 : digits })}`;
  }
  const abs = Math.abs(value);
  if (compact && abs >= 1000) {
    // formato de mercado: K (miles), M (millones), B (miles de millones), T (billones)
    const units = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];
    const [div, suf] = units.find(([d]) => abs >= d);
    const n = (value / div).toLocaleString("es-CO", { maximumFractionDigits: value / div >= 100 ? 0 : 1 });
    const symbol = new Intl.NumberFormat("es-CO", { style: "currency", currency: cur.toUpperCase(), currencyDisplay: "narrowSymbol" })
      .formatToParts(0).find((x) => x.type === "currency")?.value ?? "";
    return `${symbol}${n}${suf}`;
  }
  const digits = compact ? 2 : abs >= 1000 ? 0 : abs >= 1 ? 2 : abs >= 0.01 ? 4 : 8;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: cur.toUpperCase(),
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: digits,
    minimumFractionDigits: compact ? 0 : Math.min(digits, 2),
  }).format(value);
}

export function pct(value) {
  if (value == null || Number.isNaN(value)) return "—";
  if (Math.abs(value) < 0.005) return "0.00%";
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

export const trend = (v) => (v == null || Math.abs(v) < 0.005 ? "flat" : v > 0 ? "up" : "down");

export const num = (v, digits = 6) =>
  v == null || Number.isNaN(v) ? "" : Number(v.toFixed(digits)).toLocaleString("es-CO", { maximumFractionDigits: digits });
