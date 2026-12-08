interface FachadaFooterProps {
  siteName: string;
  addressDisplay: string;
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
  hoursDisplay: string[];
  email?: string;
  socials: Array<{ label: string; href: string }>;
}

export function FachadaFooter({
  siteName,
  addressDisplay,
  phoneDisplay,
  telHref,
  whatsappHref,
  hoursDisplay,
  email,
  socials,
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
          {email ? (
            <p>
              <a href={`mailto:${email}`}>{email}</a>
            </p>
          ) : null}
          {socials.map((social) => (
            <p key={social.label}>
              <a href={social.href}>{social.label}</a>
            </p>
          ))}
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
