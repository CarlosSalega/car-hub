import { FAQS } from "@/lib/faqs/curated";

export function FachadaFaq() {
  return (
    <section
      id="preguntas"
      aria-labelledby="preguntas-title"
      className="dt-section"
    >
      <div className="dt-container">
        <p className="dt-eyebrow">Las dudas</p>
        <h2 id="preguntas-title">Preguntas frecuentes</h2>
        <p className="dt-lead">Lo que nos preguntan antes de venir al salón.</p>
        <div className="dt-faq-list">
          {FAQS.map((faq) => (
            <details key={faq.id} name="preguntas">
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
