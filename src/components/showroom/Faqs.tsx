import { FAQS } from "@/lib/faqs/curated";

export function Faqs() {
  return (
    <section aria-labelledby="faq-title" className="sr-faq">
      <h2 id="faq-title" className="sr-faq__heading" data-reveal>
        Preguntas frecuentes
      </h2>
      <div className="sr-faq__list" data-reveal>
        {FAQS.map((faq) => (
          <details key={faq.id} name="preguntas">
            <summary>
              <span>{faq.question}</span>
            </summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
