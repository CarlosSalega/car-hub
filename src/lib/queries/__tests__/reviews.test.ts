import { beforeEach, describe, expect, it, vi } from "vitest";

const { reviewMocks, cacheKeys } = vi.hoisted(() => ({
  reviewMocks: {
    findMany: vi.fn(),
  },
  /** The key of every `unstable_cache` call, captured as it is built. */
  cacheKeys: [] as string[][],
}));

vi.mock("next/cache", () => ({
  unstable_cache: (
    callback: (...args: unknown[]) => unknown,
    key: string[],
  ) => {
    cacheKeys.push(key);
    return callback;
  },
}));

vi.mock("@/lib/db", () => ({
  prisma: { review: reviewMocks },
}));

import {
  getPublishedReviewSummary,
  getPublishedReviews,
} from "@/lib/queries/reviews";

/**
 * The public read is the boundary that decides what a visitor can see, so it is
 * pinned here instead of being inferred from the component: an unpublished
 * testimonial must never leave this function, and the order the section renders
 * in is a decision, not whatever the database happens to return.
 *
 * One site, one set of testimonials: the reads take no slug any more, and the
 * `where` is the publish flag alone. The cache is one entry for the site, which
 * is what replaced the per-tenants key that used to keep two dealerships' rows
 * apart.
 */

const rows = [
  {
    id: "r1",
    authorName: "Ana",
    rating: 5,
    text: "Excelente",
    reviewedAt: new Date("2026-08-01T12:00:00.000Z"),
    photoPath: "/reviews/ana-perez.webp",
    sortOrder: 1,
  },
  {
    id: "r2",
    authorName: "Diego",
    rating: 4,
    text: "Muy bien",
    reviewedAt: new Date("2026-07-01T12:00:00.000Z"),
    photoPath: null,
    sortOrder: 2,
  },
];

function lastCacheKey(): string[] {
  const key = cacheKeys.at(-1);
  if (!key) throw new Error("unstable_cache was not called");
  return key;
}

describe("getPublishedReviews", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cacheKeys.length = 0;
    reviewMocks.findMany.mockResolvedValue(rows);
  });

  it("asks only for published rows, with no site scope", async () => {
    await getPublishedReviews();

    expect(reviewMocks.findMany).toHaveBeenCalledWith({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { reviewedAt: "desc" }],
      select: {
        id: true,
        authorName: true,
        rating: true,
        text: true,
        reviewedAt: true,
        photoPath: true,
        sortOrder: true,
      },
    });
  });

  it("orders by the manual sort order, then newest first", async () => {
    await getPublishedReviews();

    expect(reviewMocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ sortOrder: "asc" }, { reviewedAt: "desc" }],
      }),
    );
  });

  it("uses one cache entry for the site, not one per slug", async () => {
    await getPublishedReviews();
    const first = lastCacheKey();

    await getPublishedReviews();

    expect(first).toContain("published-reviews");
    expect(lastCacheKey()).toEqual(first);
  });

  it("returns the rows with a JSON-safe date", async () => {
    // `unstable_cache` serializes to JSON, so a `Date` that crosses it comes back
    // as a string. A test that mocked the cache as identity hid exactly this and
    // the landing 500'd on the first real request, so the conversion is asserted
    // here instead of being implicit.
    await expect(getPublishedReviews()).resolves.toEqual([
      { ...rows[0], reviewedAt: "2026-08-01T12:00:00.000Z" },
      { ...rows[1], reviewedAt: "2026-07-01T12:00:00.000Z" },
    ]);
  });
});

describe("getPublishedReviewSummary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cacheKeys.length = 0;
  });

  it("is null when there is nothing published", async () => {
    reviewMocks.findMany.mockResolvedValue([]);

    await expect(getPublishedReviewSummary()).resolves.toBeNull();
  });

  it("counts and averages the published rows of the site", async () => {
    reviewMocks.findMany.mockResolvedValue([
      ...rows,
      { ...rows[0], id: "r3", rating: 5 },
    ]);

    // (5 + 4 + 5) / 3 = 4.666… -> 4.7, never 4.9 typed by hand.
    await expect(getPublishedReviewSummary()).resolves.toEqual({
      count: 3,
      average: 4.7,
    });

    expect(reviewMocks.findMany).toHaveBeenCalledWith({
      where: { isPublished: true },
      select: { rating: true },
    });
  });

  it("uses one cache entry for the site, not one per slug", async () => {
    reviewMocks.findMany.mockResolvedValue(rows);

    await getPublishedReviewSummary();
    const first = lastCacheKey();

    await getPublishedReviewSummary();

    expect(first).toContain("published-review-summary");
    expect(lastCacheKey()).toEqual(first);
  });

  it("keeps a whole average whole instead of padding it", async () => {
    reviewMocks.findMany.mockResolvedValue(rows);

    await expect(getPublishedReviewSummary()).resolves.toEqual({
      count: 2,
      average: 4.5,
    });
  });
});
