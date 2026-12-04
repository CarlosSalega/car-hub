import { FAQS } from "@/lib/faqs/curated";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

const ROW =
  "flex min-h-11 list-none cursor-pointer items-start justify-between gap-4 py-4 transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden";

const QUESTION =
  "min-w-0 text-[1rem] leading-[1.4] font-bold text-pretty wrap-anywhere sm:text-[1.0625rem]";

const MARKER =
  "text-stone mt-0.5 flex size-5 shrink-0 items-center justify-center text-base leading-none";

const ANSWER =
  "text-stone max-w-[68ch] pb-5 text-[0.9375rem] leading-[1.65] text-pretty wrap-anywhere";

export function FaqSection() {
  return (
    <section
      id="preguntas-frecuentes"
      aria-labelledby="preguntas-frecuentes-title"
      className="border-ink bg-paper text-ink border-t-2 pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      <Container>
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-4">
            <SectionIntro
              id="preguntas-frecuentes-title"
              title="Preguntas frecuentes"
              description="Las dudas que aparecen siempre antes de cerrar la compra, respondidas sin vueltas."
            />
          </div>

          <div className="border-ink min-w-0 border-t lg:col-span-8">
            {FAQS.map((faq) => (
              <details key={faq.id} className="group border-ink border-b">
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
