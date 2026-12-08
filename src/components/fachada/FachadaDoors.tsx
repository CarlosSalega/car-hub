interface FachadaDoorsProps {
  totalCars: number;
  zeroKmCars: number;
}

export function FachadaDoors({ totalCars, zeroKmCars }: FachadaDoorsProps) {
  const usedCars = totalCars - zeroKmCars;
  return (
    <nav aria-label="Las dos puertas" className="dt-container">
      <div className="dt-doors">
        <a className="dt-door" href="/catalogo?maxKm=0">
          <span className="dt-door-name">0 KM</span>
          <span className="dt-door-count">
            {zeroKmCars} {zeroKmCars === 1 ? "unidad" : "unidades"} para
            estrenar
          </span>
          <span className="dt-door-note">
            A estrenar, con papeles y garantía de fábrica.
          </span>
        </a>
        <a className="dt-door" href="/catalogo">
          <span className="dt-door-name">Usados seleccionados</span>
          <span className="dt-door-count">
            {usedCars} {usedCars === 1 ? "unidad" : "unidades"} en el salón
          </span>
          <span className="dt-door-note">
            Con verificación hecha y el historial a la vista.
          </span>
        </a>
      </div>
    </nav>
  );
}
