import Link from "next/link";

export interface WorkPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

interface HowWeWorkProps {
  consultHref: string;
  tradeIn: WorkPhoto;
  salon: WorkPhoto;
  papers: WorkPhoto;
}

export function HowWeWork({
  consultHref,
  tradeIn,
  salon,
  papers,
}: HowWeWorkProps) {
  return (
    <section
      id="como-trabajamos"
      aria-labelledby="trabajo-title"
      className="sr-how"
    >
      <div className="sr-how__grid">
        <h2 id="trabajo-title" className="sr-how__heading" data-reveal>
          Cómo trabajamos
        </h2>
        <ol className="sr-how__list">
          <li className="sr-how__stage" data-reveal>
            <figure className="sr-how__photo">
              <img
                src={tradeIn.src}
                alt={tradeIn.alt}
                width={tradeIn.width}
                height={tradeIn.height}
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="sr-how__text">
              <h3>
                <strong>Primero,</strong> tasamos tu usado
              </h3>
              <p>
                Traés el vehículo al salón, lo revisamos y te decimos cuánto
                vale como parte de pago: autos, motos, camionetas y utilitarios.
                Ese valor se descuenta del precio de la unidad que te llevás.
              </p>
              <Link href={consultHref} className="sr-link">
                Contanos qué usado querés entregar
              </Link>
            </div>
          </li>
          <li className="sr-how__stage" data-reveal>
            <div className="sr-how__text">
              <h3>
                <strong>Después,</strong> el saldo lo financiás
              </h3>
              <p>
                Lo que queda después de tu parte de pago va a crédito: +Autos
                con BNA, prendario o una combinación de los dos. Te mostramos la
                cuota por escrito antes de firmar. Montos, plazos y tasas los
                define cada banco según la evaluación crediticia.
              </p>
              <Link href={consultHref} className="sr-link">
                Consultá la financiación
              </Link>
            </div>
            <figure className="sr-how__photo">
              <img
                src={salon.src}
                alt={salon.alt}
                width={salon.width}
                height={salon.height}
                loading="lazy"
                decoding="async"
              />
            </figure>
          </li>
          <li className="sr-how__stage" data-reveal>
            <figure className="sr-how__photo">
              <img
                src={papers.src}
                alt={papers.alt}
                width={papers.width}
                height={papers.height}
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="sr-how__text">
              <h3>
                <strong>Al final,</strong> los papeles los resolvemos nosotros
              </h3>
              <p>
                Verificación del automotor, informe de dominio y revisión
                mecánica los coordinamos desde acá. La transferencia también la
                hacemos nosotros: te vas con el auto y con los papeles.
              </p>
              <Link href={consultHref} className="sr-link">
                Dejanos tus datos y coordinamos
              </Link>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
