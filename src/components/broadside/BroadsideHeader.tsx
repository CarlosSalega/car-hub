interface BroadsideHeaderProps {
  siteName: string;
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
  sellHref: string;
}

export function BroadsideHeader({
  siteName,
  phoneDisplay,
  telHref,
  whatsappHref,
  sellHref,
}: BroadsideHeaderProps) {
  return (
    <header className="bs-header">
      <div className="bs-container bs-header-row">
        <a className="bs-wordmark" href="/">
          {siteName}
        </a>
        <nav aria-label="Puertas">
          <ul className="bs-doors">
            <li>
              <a href="/catalogo">Comprar</a>
            </li>
            <li>
              <a href={sellHref}>Vendé tu auto</a>
            </li>
          </ul>
        </nav>
        <p className="bs-tel">
          <strong>
            <a href={telHref}>{phoneDisplay}</a>
          </strong>
          <a href={whatsappHref}>WhatsApp</a>
        </p>
      </div>
    </header>
  );
}
