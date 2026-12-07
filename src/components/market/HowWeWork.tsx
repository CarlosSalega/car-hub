export function HowWeWork() {
  return (
    <section aria-labelledby="mk-how-title" className="mk-how">
      <div className="mk-container">
        <h2 id="mk-how-title">Cómo trabajamos</h2>
        <ol className="mk-how-grid" aria-label="Cómo trabajamos">
          <li className="mk-how-step">
            <h3>Tasamos tu usado</h3>
            <p>
              Traé tu auto al salón, lo revisamos y te decimos cuánto vale como
              parte de pago.
            </p>
          </li>
          <li className="mk-how-step">
            <h3>El saldo a crédito</h3>
            <p>
              +Autos con BNA, prendario o la combinación de los dos. La cuota te
              la mostramos por escrito antes de firmar; montos, plazos y tasas
              los define el banco según la evaluación crediticia.
            </p>
          </li>
          <li className="mk-how-step">
            <h3>Los papeles acá</h3>
            <p>
              Verificación del automotor, informe de dominio y revisión
              mecánica. La transferencia también la hacemos nosotros.
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}
