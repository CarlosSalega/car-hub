// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { demo } from "@/site/demo";

import Reviews from "../Reviews";

/**
 * The public section's contract: what is published is what renders, nothing renders
 * when nothing is published, and the aggregate is the one the rows support.
 */

const { getPublishedReviews, getPublishedReviewSummary } = vi.hoisted(() => ({
  getPublishedReviews: vi.fn(),
  getPublishedReviewSummary: vi.fn(),
}));

vi.mock("@/lib/queries/reviews", () => ({
  getPublishedReviews,
  getPublishedReviewSummary,
}));

const published = [
  {
    id: "review-1",
    authorName: "Ana Pérez",
    rating: 5,
    text: "Atención clara y sin vueltas.",
    reviewedAt: "2026-07-01T12:00:00.000Z",
    photoPath: "/reviews/ana-perez.webp",
    sortOrder: 1,
  },
  {
    id: "review-2",
    authorName: "Diego Gómez",
    rating: 4,
    text: "Me explicaron todo antes de firmar.",
    reviewedAt: "2026-10-11T12:00:00.000Z",
    photoPath: null,
    sortOrder: 2,
  },
];

describe("the public reviews section", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getPublishedReviews.mockResolvedValue([]);
    getPublishedReviewSummary.mockResolvedValue(null);
  });

  it("renders nothing when no review is published", async () => {
    await expect(Reviews({ site: demo })).resolves.toBeNull();
  });

  it("reads the one site's testimonials, with no scope to resolve", async () => {
    await Reviews({ site: demo });

    expect(getPublishedReviews).toHaveBeenCalledWith();
    expect(getPublishedReviewSummary).toHaveBeenCalledWith();
  });

  it("renders the published testimonial, verbatim", async () => {
    getPublishedReviews.mockResolvedValue(published);

    render(await Reviews({ site: demo }));

    expect(screen.getByText("Ana Pérez")).toBeTruthy();
    expect(screen.getByText(/Atención clara y sin vueltas/)).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Diego Gómez · 4★" })).toBeTruthy();
  });

  it("switches the quote when a different author is chosen", async () => {
    getPublishedReviews.mockResolvedValue(published);

    render(await Reviews({ site: demo }));
    await userEvent.click(
      screen.getByRole("tab", { name: "Diego Gómez · 4★" }),
    );

    expect(screen.getByText(/Me explicaron todo antes de firmar/)).toBeTruthy();
    expect(
      screen.getByRole("tab", { name: "Diego Gómez · 4★" }),
    ).toHaveProperty("ariaSelected", "true");
  });

  it("prints the aggregate the published rows support, not a typed-in number", async () => {
    getPublishedReviews.mockResolvedValue(published);
    // Two rows rated 5 and 4: the mean is 4.5 and the count is 2, not literals.
    getPublishedReviewSummary.mockResolvedValue({ count: 2, average: 4.5 });

    render(await Reviews({ site: demo }));

    expect(screen.getByText(/4\.5 \/ 5 · 2 reseñas/)).toBeTruthy();
    expect(screen.queryByText(/6 reseñas/)).toBeNull();
    expect(screen.getByText("Reseñas")).toBeTruthy();
  });

  it("still renders the testimonials when there is no aggregate to print", async () => {
    getPublishedReviews.mockResolvedValue(published);
    getPublishedReviewSummary.mockResolvedValue(null);

    render(await Reviews({ site: demo }));

    expect(screen.getByText("Ana Pérez")).toBeTruthy();
    // No mean, no count: the section publishes nothing rather than guessing.
    expect(screen.queryByText(/\/ 5/)).toBeNull();
    expect(screen.queryByText(/reseñas$/)).toBeNull();
  });
});
