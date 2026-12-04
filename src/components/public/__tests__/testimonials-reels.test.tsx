// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/images/resolve-image-url", () => ({
  resolveImageUrl: (key: string) => `https://cdn.example/${key}.jpg`,
}));

import { TestimonialsReels } from "../TestimonialsReels";

const CARS = [
  {
    id: "car-taos",
    slug: "volkswagen-taos-2025",
    title: "Volkswagen Taos 2025",
    imageKey: "volkswagen_taos_2025_1",
  },
  {
    id: "car-hilux",
    slug: "toyota-hilux-2022",
    title: "Toyota Hilux 2022",
    imageKey: null,
  },
];

describe("the vertical catalogue frames", () => {
  it("renders the catalogue photo when the resolver has one", () => {
    render(<TestimonialsReels cars={CARS} />);

    const photo = screen.getByRole("img", { name: "Volkswagen Taos 2025" });

    expect(photo.getAttribute("src")).toBe(
      "https://cdn.example/volkswagen_taos_2025_1.jpg",
    );
    expect(photo.getAttribute("loading")).toBe("lazy");
  });

  it("falls back to the placeholder when the photo fails or is missing", () => {
    render(<TestimonialsReels cars={CARS} />);

    const photo = screen.getByRole("img", { name: "Volkswagen Taos 2025" });
    fireEvent.error(photo);

    expect(photo.getAttribute("src")).toBe("/placeholder.webp");
    expect(
      screen
        .getByRole("img", { name: "Toyota Hilux 2022" })
        .getAttribute("src"),
    ).toBe("/placeholder.webp");
  });

  it("renders nothing when the catalogue is empty", () => {
    const { container } = render(<TestimonialsReels cars={[]} />);

    expect(container.firstElementChild).toBeNull();
  });
});
