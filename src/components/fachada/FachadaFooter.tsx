interface FachadaFooterProps {
  siteName: string;
  addressDisplay: string;
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
  hoursDisplay: string[];
}

export function FachadaFooter({
  siteName,
  addressDisplay,
  phoneDisplay,
  telHref,
  whatsappHref,
  hoursDisplay,
}: FachadaFooterProps) {
  return (
    <footer className="dt-colophon dt-corrugated">
      <div className="dt-container dt-colophon-grid">
        <div>
          <p className="dt-colophon-name">{siteName}</p>
          <p>{addressDisplay}</p>
          <p>
            <a href={telHref}>{phoneDisplay}</a>
          </p>
          <p>
            <a href={whatsappHref}>WhatsApp</a>
          </p>
        </div>
        <div>
          <p className="dt-colophon-head">Horarios</p>
          {hoursDisplay.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <nav aria-label="Cierre">
          <p className="dt-colophon-head">La página</p>
          <p>
            <a href="/">Portada</a>
          </p>
          <p>
            <a href="/catalogo">Catálogo</a>
          </p>
          <p>
            <a href="/catalogo?maxKm=0">0 km</a>
          </p>
          <p>
            <a href="#stock">Stock</a>
          </p>
          <p>
            <a href="#permuta">Permuta</a>
          </p>
          <p>
            <a href="#preguntas">Preguntas</a>
          </p>
        </nav>
      </div>
      <div className="dt-container">
        <p className="dt-legal">
          {siteName}, {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
