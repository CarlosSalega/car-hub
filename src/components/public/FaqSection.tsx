import { FAQS } from "@/lib/faqs/curated";

import { FLOW_PART } from "./flow";
import { Container } from "./ui/Container";

const ROW =
  "text-field-ink focus-visible:ring-field-ink flex min-h-11 list-none cursor-pointer items-start justify-between gap-6 py-5 focus-visible:ring-2 focus-visible:outline-none [&::-webkit-details-marker]:hidden";

const QUESTION = "text-lead min-w-0 text-balance wrap-anywhere";

const MARKER = "text-field-muted text-body mt-0.5 shrink-0 select-none";

const ANSWER =
  "text-field-ink text-body max-w-[62ch] pb-6 text-pretty wrap-anywhere";

export function FaqSection() {
  return (
    <section
      id="preguntas-frecuentes"
      aria-labelledby="preguntas-frecuentes-title"
      data-flow=""
      className="bg-field text-field-ink pt-16 pb-14 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20"
    >
      <Container>
        <div className="grid min-w-0 gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-4">
            <h2
              id="preguntas-frecuentes-title"
              data-flow-part=""
              className={`text-heading max-w-[16ch] text-balance wrap-anywhere ${FLOW_PART}`}
            >
              Preguntas frecuentes
            </h2>

            <p
              data-flow-part=""
              className={`text-lead text-field-muted mt-5 max-w-[42ch] text-pretty ${FLOW_PART}`}
            >
              Las dudas que aparecen siempre antes de cerrar la compra,
              respondidas sin vueltas.
            </p>
          </div>

          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            {FAQS.map((faq) => (
              <details
                key={faq.id}
                data-flow-part=""
                className={`group ${FLOW_PART}`}
              >
                <summary className={ROW}>
                  <h3 className={QUESTION}>{faq.question}</h3>
                  <span aria-hidden="true" className={MARKER}>
                    <span className="block group-open:hidden">+</span>
                    <span className="hidden group-open:block">−</span>
                  </span>
                </summary>
                <p className={ANSWER}>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
