// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Pagination } from "../pagination";

/**
 * The arrows must not offer what does not exist.
 *
 * On the first page there is no previous page and on the last one there is no
 * next one. The component used to keep rendering both arrows as links to the
 * page you were already on, with `aria-disabled` and a `preventDefault` that
 * only cancelled the ordinary click: the control still looked like a live button
 * (same background, same hover), still carried an `href` — so middle-click and
 * "open in new tab" worked — and still announced itself as a link.
 *
 * These assertions are on the rendered control, not on the helper booleans, so
 * they fail if the styling ever stops matching the state again.
 */
const PREV = /página anterior/i;
const NEXT = /página siguiente/i;

function prevControl() {
  return screen.getByLabelText(PREV);
}

function nextControl() {
  return screen.getByLabelText(NEXT);
}

describe("Pagination", () => {
  it("offers no previous page on the first one", () => {
    render(<Pagination currentPage={1} totalPages={3} baseUrl="/admin/cars" />);

    const prev = prevControl();

    // A disabled control, not a link that hijacks the click: no destination at
    // all, and the native attribute that keeps it out of the tab order.
    expect(prev.tagName).toBe("BUTTON");
    expect(prev.getAttribute("href")).toBeNull();
    expect((prev as HTMLButtonElement).disabled).toBe(true);
    expect(prev.getAttribute("aria-disabled")).toBe("true");

    // And the forward arrow still works, one page ahead.
    expect(nextControl().getAttribute("href")).toBe("/admin/cars?page=2");
  });

  it("offers no next page on the last one", () => {
    render(<Pagination currentPage={3} totalPages={3} baseUrl="/admin/cars" />);

    const next = nextControl();

    expect(next.tagName).toBe("BUTTON");
    expect(next.getAttribute("href")).toBeNull();
    expect((next as HTMLButtonElement).disabled).toBe(true);

    expect(prevControl().getAttribute("href")).toBe("/admin/cars?page=2");
  });

  it("offers both arrows in the middle", () => {
    render(<Pagination currentPage={2} totalPages={3} baseUrl="/admin/cars" />);

    expect(prevControl().getAttribute("href")).toBe("/admin/cars?page=1");
    expect(nextControl().getAttribute("href")).toBe("/admin/cars?page=3");
  });

  it("keeps the query-string form the admin pages use", () => {
    render(
      <Pagination currentPage={1} totalPages={2} baseUrl="/admin/cars?" />,
    );

    expect(nextControl().getAttribute("href")).toBe("/admin/cars?&page=2");
  });

  it("renders nothing when there is one page", () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} baseUrl="/admin/cars" />,
    );

    expect(container.firstChild).toBeNull();
  });
});
