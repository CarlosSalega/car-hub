import { FAQS } from "@/lib/faqs/curated";

export function FaqBlock() {
  return (
    <section aria-labelledby="preguntas-title" className="bs-faq">
      <div className="bs-container">
        <h2 id="preguntas-title">Preguntas frecuentes</h2>
        <div className="bs-faq-list">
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
