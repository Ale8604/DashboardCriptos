import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import GlobalStrip from "./components/GlobalStrip.jsx";
import CoinHero from "./components/CoinHero.jsx";
import CoinCard from "./components/CoinCard.jsx";
import Converter from "./components/Converter.jsx";
import MarketTable from "./components/MarketTable.jsx";
import Footer from "./components/Footer.jsx";
import useLocal from "./hooks/useLocal.js";
import { getGlobal, getMarkets } from "./lib/api.js";

const REFRESH_MS = 120_000;

export default function App() {
  const [cur, setCur] = useLocal("cs-cur", "usd");
  const [theme, setTheme] = useLocal("cs-theme", "dark");
  const [favs, setFavs] = useLocal("cs-favs", []);
  const [selected, setSelected] = useState("bitcoin");
  const [coins, setCoins] = useState(null);
  const [global, setGlobal] = useState(null);
  const [error, setError] = useState(null);
  const [updated, setUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [stale, setStale] = useState(false);
  const retries = useRef(0);
  const retryTimer = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0b0e13" : "#f6f7f9");
  }, [theme]);

  const load = useCallback(async (force = false) => {
    clearTimeout(retryTimer.current);
    setRefreshing(true);
    let ok = false;
    try {
      const res = await getMarkets(cur, { force });
      setCoins(res.data);
      setStale(res.stale);
      setUpdated(new Date(res.savedAt ?? Date.now()));
      setError(null);
      ok = !res.stale;
    } catch {
      setError("api");
    } finally {
      setRefreshing(false);
    }
    // reintento automático con espera creciente: 20 s, 40 s, 80 s
    if (ok) retries.current = 0;
    else if (retries.current < 3) {
      const wait = 20_000 * 2 ** retries.current++;
      retryTimer.current = setTimeout(() => load(true), wait);
    }
    getGlobal().then((r) => setGlobal(r.data)).catch(() => {});
  }, [cur]);

  useEffect(() => {
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), REFRESH_MS);
    return () => { clearInterval(t); clearTimeout(retryTimer.current); };
  }, [load]);

  const toggleFav = (id) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const select = (id) => {
    setSelected(id);
    document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
  };

  const coin = coins?.find((c) => c.id === selected) ?? coins?.[0];
  const highlights = coins ? coins.filter((c) => c.id !== coin?.id).slice(0, 4) : [];

  return (
    <>
      <Header
        cur={cur}
        setCur={setCur}
        theme={theme}
        toggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        updated={updated}
        refreshing={refreshing}
        onRefresh={() => load(true)}
      />
      <GlobalStrip global={global} cur={cur} />

      <main id="top" className="wrap main">
        {(error || stale) && (
          <div className="alert" role="alert">
            <strong>CoinGecko no respondió.</strong>
            <span>
              {stale
                ? `Mostrando los últimos datos guardados (${updated?.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}). `
                : "Puede ser el límite de peticiones de la API gratuita. "}
              {retries.current > 0 && retries.current <= 3 ? "Reintentando automáticamente…" : ""}
            </span>
            <button className="btn btn--sm" onClick={() => { retries.current = 0; load(true); }} disabled={refreshing}>
              {refreshing ? "Cargando…" : "Reintentar"}
            </button>
          </div>
        )}

        {!coins && !error && <Skeleton />}

        {coins && coin && (
          <>
            <div className="layout">
              <CoinHero coin={coin} cur={cur} theme={theme} key={coin.id + cur} />
              <aside className="side">
                <div className="cards">
                  {highlights.map((c) => (
                    <CoinCard key={c.id} coin={c} cur={cur} active={false} onSelect={select} />
                  ))}
                </div>
                <Converter coins={coins} />
              </aside>
            </div>
            <MarketTable coins={coins} cur={cur} selected={coin.id} onSelect={select} favs={favs} toggleFav={toggleFav} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}

function Skeleton() {
  return (
    <div className="layout" aria-busy="true" aria-label="Cargando datos">
      <div className="panel skel skel--hero" />
      <aside className="side">
        <div className="cards">{[0, 1, 2, 3].map((i) => <div key={i} className="panel skel skel--card" />)}</div>
        <div className="panel skel skel--conv" />
      </aside>
    </div>
  );
}
