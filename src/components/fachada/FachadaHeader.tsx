interface FachadaHeaderProps {
  siteName: string;
  phoneDisplay: string;
  telHref: string;
}

export function FachadaHeader({
  siteName,
  phoneDisplay,
  telHref,
}: FachadaHeaderProps) {
  return (
    <header className="dt-panel-head" role="banner">
      <a className="dt-lockup" href="/" aria-label={siteName}>
        <span className="dt-monogram" aria-hidden="true">
          DT
        </span>
        <span className="dt-plate">Automotores</span>
      </a>
      <nav aria-label="Secciones" className="dt-nav">
        <a href="#stock">Stock</a>
        <a href="/catalogo?maxKm=0">0 km</a>
        <a href="#permuta">Permuta</a>
        <a href="#preguntas">Preguntas</a>
      </nav>
      <p className="dt-panel-actions">
        <a className="dt-phone" href={telHref}>
          {phoneDisplay}
        </a>
        <a className="dt-pill" href="#stock">
          Ver el stock
        </a>
      </p>
    </header>
  );
}
