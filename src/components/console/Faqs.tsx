import { FAQS } from "@/lib/faqs/curated";

export function Faqs() {
  return (
    <section aria-labelledby="faq-title" className="cs-section">
      <div className="cs-container">
        <div className="cs-head">
          <h2 id="faq-title" className="cs-head__title">
            Preguntas frecuentes
          </h2>
          <p className="cs-head__line">
            Seis respuestas, las mismas que lee el buscador.
          </p>
        </div>
        <div className="cs-faq">
          {FAQS.map((faq) => (
            <details key={faq.id} name="preguntas" className="cs-faq__item">
              <summary>
                <span>{faq.question}</span>
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
