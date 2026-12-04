import type {
  PublicReview,
  PublishedReviewSummary,
} from "@/lib/queries/reviews";

export const CURATED_REVIEWS: PublicReview[] = [
  {
    id: "curated-review-1",
    authorName: "Mariana Ferreyra",
    rating: 5,
    text: "Compré un Corolla usado y me lo entregaron con la verificación y el informe de dominio ya hechos. Fui con dos dudas, me las contestaron con el auto adelante y no me apuraron nunca.",
    reviewedAt: "2025-11-18T12:00:00.000Z",
    photoPath: null,
    sortOrder: 1,
  },
  {
    id: "curated-review-2",
    authorName: "Sebastián Ríos",
    rating: 5,
    text: "Me tomaron el Gol como parte de pago por un valor mejor que el de la agencia de la otra cuadra. La cuota del prendario me la mostraron por escrito antes de firmar nada.",
    reviewedAt: "2025-09-30T12:00:00.000Z",
    photoPath: null,
    sortOrder: 2,
  },
  {
    id: "curated-review-3",
    authorName: "Carla Benítez",
    rating: 4,
    text: "El auto estaba impecable y el precio era el mismo que había visto publicado. Tardaron unos días más de lo prometido con la transferencia, pero me avisaron en cada paso.",
    reviewedAt: "2025-08-12T12:00:00.000Z",
    photoPath: null,
    sortOrder: 3,
  },
  {
    id: "curated-review-4",
    authorName: "Diego Quiroga",
    rating: 5,
    text: "Fui por un 0 km y terminé con la Amarok que tenían en el salón. Me explicaron el crédito de BNA con números, sin vueltas, y resolví todo en dos visitas.",
    reviewedAt: "2025-06-24T12:00:00.000Z",
    photoPath: null,
    sortOrder: 4,
  },
  {
    id: "curated-review-5",
    authorName: "Lucía Sosa",
    rating: 5,
    text: "Atención de barrio con seriedad de concesionaria. Me dejaron probar el auto, revisarlo con mi mecánico y volver al día siguiente para cerrar tranquila.",
    reviewedAt: "2025-04-07T12:00:00.000Z",
    photoPath: null,
    sortOrder: 5,
  },
  {
    id: "curated-review-6",
    authorName: "Martín Etcheverry",
    rating: 5,
    text: "Les escribí un domingo por una Ranger publicada y el lunes ya tenía turno para verla. Cerramos esa misma semana y me la entregaron con el service hecho y la VTV al día.",
    reviewedAt: "2025-02-15T12:00:00.000Z",
    photoPath: null,
    sortOrder: 6,
  },
];

export const CURATED_REVIEW_SUMMARY: PublishedReviewSummary = {
  count: CURATED_REVIEWS.length,
  average:
    Math.round(
      (CURATED_REVIEWS.reduce((sum, review) => sum + review.rating, 0) /
        CURATED_REVIEWS.length) *
        10,
    ) / 10,
};

export function visibleReviewSummary(
  published: PublishedReviewSummary | null,
): PublishedReviewSummary {
  if (published && published.count > 0) return published;

  return CURATED_REVIEW_SUMMARY;
}
