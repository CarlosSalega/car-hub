// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CarDetailGallery } from "../car-detail-gallery";

/**
 * The gallery's controls are the site's controls, and its surfaces take the
 * site's corners: `rounded-xl` for the photo, `rounded-lg` for the small
 * controls that sit on it, and palette tokens for every colour — a raw
 * `bg-black` is a second palette nobody keeps in sync.
 */
const images = ["img-1", "img-2", "img-3", "img-4", "img-5", "img-6"];

function stage(container: HTMLElement): HTMLElement {
  const element = [...container.querySelectorAll("div")].find((candidate) =>
    candidate.className.includes("cursor-zoom-in"),
  );
  if (!element) throw new Error("the main photo is not on the page");
  return element as HTMLElement;
}

function thumbnailsOf(container: HTMLElement): HTMLElement[] {
  return container
    .querySelectorAll('[alt*="Miniatura"]')
    .values()
    .map((image) => image.closest("button") as HTMLElement)
    .toArray();
}

describe("the detail gallery", () => {
  it("draws every thumbnail with the design system's button", () => {
    const { container } = render(
      <CarDetailGallery images={images} title="Volkswagen Taos" />,
    );

    const thumbnails = thumbnailsOf(container);

    expect(thumbnails).toHaveLength(4);
    for (const thumbnail of thumbnails) {
      expect(thumbnail.getAttribute("data-slot")).toBe("button");
    }
  });

  it("announces which image is on show", () => {
    const { container } = render(
      <CarDetailGallery images={images} title="Volkswagen Taos" />,
    );

    const [first, second] = thumbnailsOf(container);

    expect(first.getAttribute("aria-pressed")).toBe("true");
    expect(second.getAttribute("aria-pressed")).toBe("false");
  });

  it("rounds the photo with the card step and its controls with the small one", () => {
    const { container } = render(
      <CarDetailGallery images={images} title="Volkswagen Taos" />,
    );

    const photo = stage(container);
    expect(photo.className).toContain("rounded-xl");
    expect(photo.className).not.toContain("rounded-none");

    for (const arrow of photo.querySelectorAll("button")) {
      expect(arrow.className).toContain("rounded-lg");
    }
    for (const thumbnail of thumbnailsOf(container)) {
      expect(thumbnail.className).toContain("rounded-lg");
    }
  });

  it("paints the remaining-images overlay with palette tokens", () => {
    render(<CarDetailGallery images={images} title="Volkswagen Taos" />);

    const overlay = screen.getByText("+2");

    expect(overlay.className).toContain("bg-foreground/60");
    expect(overlay.className).toContain("text-background");
    expect(overlay.className).not.toContain("bg-black");
    expect(overlay.className).not.toContain("text-white");
  });

  it("opens the lightbox on a design-system control, in palette colours", async () => {
    const { container } = render(
      <CarDetailGallery images={images} title="Volkswagen Taos" />,
    );

    fireEvent.click(stage(container));

    const close = await screen.findByRole("button", { name: "Cerrar" });
    expect(close.getAttribute("data-slot")).toBe("button");
    expect(close.className).toContain("rounded-lg");

    const dialog = close.closest('[data-slot="dialog-content"]') as HTMLElement;
    expect(dialog.className).toContain("bg-foreground/90");
    expect(dialog.className).not.toContain("bg-black");

    // The photo keeps the card step even fullscreen, where it is the only
    // surface on show.
    const fullscreen = screen.getByAltText(/Fullscreen/);
    expect(fullscreen.closest("div.rounded-xl")?.contains(fullscreen)).toBe(
      true,
    );
  });
});
