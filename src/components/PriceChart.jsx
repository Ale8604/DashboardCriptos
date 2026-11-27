import { useEffect, useMemo, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler,
} from "chart.js";
import { getChart } from "../lib/api.js";
import { money } from "../lib/format.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export const RANGES = [
  { days: 1, label: "24H" },
  { days: 7, label: "7D" },
  { days: 30, label: "1M" },
  { days: 90, label: "3M" },
  { days: 365, label: "1A" },
];

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export default function PriceChart({ coin, cur, days, theme }) {
  const [state, setState] = useState({ status: "loading", points: [] });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, status: "loading" }));
    getChart(coin.id, cur, days)
      .then(({ data }) => alive && setState({ status: "ok", points: data.prices }))
      .catch(() => {
        if (!alive) return;
        // sin datos del rango: usa los 7 días que ya tenemos
        const spark = coin.sparkline_in_7d?.price ?? [];
        const now = Date.now(), n = spark.length;
        const pts = spark.map((v, i) => [now - (n - 1 - i) * 3600_000, v]);
        setState({ status: pts.length ? "fallback" : "error", points: pts });
      });
    return () => { alive = false; };
  }, [coin.id, cur, days, retry]);

  const up = state.points.length > 1 && state.points.at(-1)[1] >= state.points[0][1];

  const { data, options } = useMemo(() => {
    const color = up ? css("--up") : css("--down");
    const grid = css("--grid");
    const muted = css("--muted");
    const narrow = window.innerWidth < 640;
    const fmt = days <= 1
      ? { hour: "2-digit", minute: "2-digit" }
      : days <= 90 ? (narrow ? { day: "numeric", month: "numeric" } : { day: "2-digit", month: "short" }) : { month: "short", year: "2-digit" };
    return {
      data: {
        labels: state.points.map(([t]) => new Date(t).toLocaleString("es-CO", fmt)),
        datasets: [{
          data: state.points.map(([, v]) => v),
          borderColor: color,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: color,
          tension: 0.25,
          fill: true,
          backgroundColor: (ctx) => {
            const { chart } = ctx;
            if (!chart.chartArea) return "transparent";
            const g = chart.ctx.createLinearGradient(0, chart.chartArea.top, 0, chart.chartArea.bottom);
            g.addColorStop(0, color + "55");
            g.addColorStop(1, color + "00");
            return g;
          },
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        interaction: { mode: "index", intersect: false },
        layout: { padding: { right: 4, top: 6 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            displayColors: false,
            backgroundColor: css("--surface-2"),
            titleColor: muted,
            bodyColor: css("--text"),
            borderColor: css("--line"),
            borderWidth: 1,
            padding: 10,
            callbacks: { label: (c) => money(c.parsed.y, cur) },
          },
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { color: muted, maxTicksLimit: narrow ? 4 : 6, maxRotation: 0, autoSkipPadding: 12, font: { family: "IBM Plex Mono", size: 11 } } },
          y: { position: "right", grid: { color: grid }, border: { display: false }, ticks: { color: muted, maxTicksLimit: 5, font: { family: "IBM Plex Mono", size: 11 }, callback: (v) => money(v, cur, { compact: true }) } },
        },
      },
    };
    // theme: recalcula los colores al cambiar de tema
  }, [state.points, up, cur, days, theme]);

  return (
    <div className="chart-box">
    <div className="chart">
      {state.status === "loading" && !state.points.length && <div className="chart__msg"><span className="loader" />Cargando gráfica…</div>}
      {state.status === "error" && (
        <div className="chart__msg">
          No se pudo cargar la gráfica.
          <button className="link" onClick={() => setRetry((r) => r + 1)}>Reintentar</button>
        </div>
      )}
      {state.points.length > 1 && <Line data={data} options={options} />}
    </div>
      {state.status === "fallback" && (
        <p className="chart__note">Mostrando los últimos 7 días (la API está limitando peticiones). <button className="link" onClick={() => setRetry((r) => r + 1)}>Reintentar</button></p>
      )}
    </div>
  );
}
