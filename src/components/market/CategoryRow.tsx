interface CategoryRowProps {
  totalCars: number;
  zeroKmCars: number;
  sellHref: string;
}

export function CategoryRow({
  totalCars,
  zeroKmCars,
  sellHref,
}: CategoryRowProps) {
  return (
    <section aria-labelledby="mk-categories-title" className="mk-categories">
      <div className="mk-container">
        <h2 id="mk-categories-title" className="mk-eyebrow">
          Por dónde empezar
        </h2>
        <ul className="mk-category-list">
          <li>
            <a className="mk-category" href="/catalogo?maxKm=0">
              <span>
                <span className="mk-category-name">0 km</span>
                <span className="mk-category-note">
                  A estrenar, con papeles y garantía de fábrica.
                </span>
              </span>
              <span className="mk-category-count">
                {zeroKmCars} {zeroKmCars === 1 ? "unidad" : "unidades"}
              </span>
            </a>
          </li>
          <li>
            <a className="mk-category" href="/catalogo">
              <span>
                <span className="mk-category-name">Usados</span>
                <span className="mk-category-note">
                  Con verificación hecha y el historial a la vista.
                </span>
              </span>
              <span className="mk-category-count">
                {totalCars - zeroKmCars}{" "}
                {totalCars - zeroKmCars === 1 ? "unidad" : "unidades"}
              </span>
            </a>
          </li>
          <li>
            <a className="mk-category" href={sellHref}>
              <span>
                <span className="mk-category-name">Vendé el tuyo</span>
                <span className="mk-category-note">
                  Tomamos tu auto como parte de pago.
                </span>
              </span>
              <span className="mk-category-count">Tasación</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
