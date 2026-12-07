interface MarketHeaderProps {
  siteName: string;
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
  sellHref: string;
}

export function MarketHeader({
  siteName,
  phoneDisplay,
  telHref,
  whatsappHref,
  sellHref,
}: MarketHeaderProps) {
  return (
    <header className="mk-header">
      <div className="mk-container mk-header-row">
        <a className="mk-wordmark" href="/">
          {siteName}
        </a>
        <nav aria-label="Puertas">
          <ul className="mk-doors">
            <li>
              <a href="/catalogo">Comprar</a>
            </li>
            <li>
              <a href={sellHref}>Vendé tu auto</a>
            </li>
          </ul>
        </nav>
        <p className="mk-contact">
          <a href={telHref}>{phoneDisplay}</a>
          <a className="mk-contact-flat" href={whatsappHref}>
            WhatsApp
          </a>
        </p>
      </div>
    </header>
  );
}
