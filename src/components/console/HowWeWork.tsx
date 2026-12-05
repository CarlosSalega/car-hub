type HowWeWorkProps = {
  consultHref: string;
};

export function HowWeWork({ consultHref }: HowWeWorkProps) {
  return (
    <section
      id="como-trabajamos"
      aria-labelledby="trabajo-title"
      className="cs-section"
    >
      <div className="cs-container">
        <div className="cs-head">
          <h2 id="trabajo-title" className="cs-head__title">
            Cómo trabajamos
          </h2>
          <p className="cs-head__line">
            Tres pasos, cada uno con su responsable y su papel.
          </p>
        </div>
        <ol className="cs-steps">
          <li className="cs-step">
            <h3 className="cs-step__title">Tasamos tu usado</h3>
            <p className="cs-step__text">
              Traés el vehículo al salón, lo revisamos y te decimos cuánto vale
              como parte de pago. Ese valor se descuenta del precio de la unidad
              que te llevás.
            </p>
            <a className="cs-more" href={consultHref}>
              Contanos qué usado querés entregar
            </a>
          </li>
          <li className="cs-step">
            <h3 className="cs-step__title">El saldo va a crédito</h3>
            <p className="cs-step__text">
              Lo que queda después de tu parte de pago va a crédito: +Autos con
              BNA, prendario o una combinación de los dos. Montos, plazos y
              tasas los define cada banco según la evaluación crediticia.
            </p>
            <a className="cs-more" href={consultHref}>
              Consultá la financiación
            </a>
          </li>
          <li className="cs-step">
            <h3 className="cs-step__title">
              Los papeles los resolvemos nosotros
            </h3>
            <p className="cs-step__text">
              Verificación del automotor, informe de dominio y revisión
              mecánica. La transferencia también la hacemos nosotros.
            </p>
            <a className="cs-more" href={consultHref}>
              Dejanos tus datos y coordinamos
            </a>
          </li>
        </ol>
      </div>
    </section>
  );
}
