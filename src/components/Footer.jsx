const team = import.meta.glob("../assets/team/*", { eager: true, import: "default" });
// dark: logos blancos que necesitan fondo oscuro
const DARK = ["Brayan"];
const members = ["Angela", "Andres", "Brayan", "Camila", "Jesus", "Alejandro", "Nicolas", "Druck"].map((name) => ({
  name,
  dark: DARK.includes(name),
  src: Object.entries(team).find(([path]) => path.includes(`Logo${name}.`))?.[1],
}));

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <div className="footer__team">
          <p className="footer__label">Desarrollado por</p>
          <ul>
            {members.map((m) => m.src && (
              <li key={m.name} title={m.name} className={m.dark ? "is-dark" : undefined}><img src={m.src} alt={`Logo de ${m.name}`} loading="lazy" /></li>
            ))}
          </ul>
        </div>
        <p className="footer__legal small">
          Aviso: la información es solo de referencia y no constituye asesoría financiera. Datos proporcionados por{" "}
          <a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">CoinGecko</a>.
        </p>
        <p className="footer__copy small">© {new Date().getFullYear()} Crypto Statistics</p>
      </div>
    </footer>
  );
}
