import { FAQS } from "@/lib/faqs/curated";

export function FaqBlock() {
  return (
    <section
      id="preguntas"
      aria-labelledby="preguntas-title"
      className="mk-faq"
    >
      <div className="mk-container">
        <h2 id="preguntas-title">Preguntas frecuentes</h2>
        <div className="mk-faq-list">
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
