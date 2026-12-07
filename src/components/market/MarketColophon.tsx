interface MarketColophonProps {
  siteName: string;
  addressDisplay: string;
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
  hoursDisplay: string[];
}

export function MarketColophon({
  siteName,
  addressDisplay,
  phoneDisplay,
  telHref,
  whatsappHref,
  hoursDisplay,
}: MarketColophonProps) {
  return (
    <footer className="mk-colophon">
      <div className="mk-container mk-colophon-grid">
        <div>
          <p className="mk-colophon-name">{siteName}</p>
          <p>{addressDisplay}</p>
          <p>
            <a href={telHref}>{phoneDisplay}</a>
          </p>
          <p>
            <a href={whatsappHref}>WhatsApp</a>
          </p>
        </div>
        <div>
          <p className="mk-colophon-head">Horarios</p>
          {hoursDisplay.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <nav aria-label="Cierre">
          <p className="mk-colophon-head">La página</p>
          <a href="/">Portada</a>
          <a href="/catalogo">Catálogo</a>
          <a href="/catalogo?maxKm=0">0 km</a>
          <a href="#permuta">Permuta</a>
          <a href="#preguntas">Preguntas</a>
        </nav>
      </div>
      <div className="mk-container">
        <p className="mk-legal">
          {siteName}, {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
