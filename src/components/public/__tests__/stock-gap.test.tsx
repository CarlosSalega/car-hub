// @vitest-environment jsdom
import { render, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { formatPrice } from "@/lib/utils";

import { StockGap, type StockGapUnit } from "../StockGap";

const UNITS: StockGapUnit[] = [
  {
    id: "car-focus",
    slug: "ford-focus-2018",
    title: "Ford Focus 2018",
    year: 2018,
    kilometers: 96000,
    price: 24000000,
    currency: "ARS",
  },
  {
    id: "car-ranger",
    slug: "ford-ranger-2021",
    title: "Ford Ranger 2021",
    year: 2021,
    kilometers: 78000,
    price: 38000000,
    currency: "ARS",
  },
  {
    id: "car-taos",
    slug: "volkswagen-taos-2025",
    title: "Volkswagen Taos 2025",
    year: 2025,
    kilometers: 0,
    price: 39500000,
    currency: "ARS",
  },
];

const AMOUNT = 30000000;

function renderGap(units: StockGapUnit[] = UNITS) {
  return render(<StockGap units={units} />);
}

function band(container: HTMLElement): HTMLElement {
  const element = container.querySelector<HTMLElement>(
    '[data-slot="gap-band"]',
  );

  if (!element) throw new Error("the band did not render");

  return element;
}

function rows(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>('[data-slot="gap-row"]')];
}

function amountField(container: HTMLElement): HTMLInputElement {
  const field = container.querySelector<HTMLInputElement>(
    '[data-slot="gap-amount"]',
  );

  if (!field) throw new Error("the band has no money field");

  return field;
}

function answer(container: HTMLElement): string {
  return container.querySelector('[data-slot="gap-answer"]')?.textContent ?? "";
}

function lines(container: HTMLElement): string[] {
  return [...container.querySelectorAll('[data-slot="gap-line"]')].map(
    (line) => line.textContent ?? "",
  );
}

function strapSelect(slug: string): HTMLSelectElement {
  const select = document.createElement("select");
  select.id = "lead-unidad";

  for (const unit of UNITS) {
    const option = document.createElement("option");
    option.value = unit.slug;
    option.textContent = unit.title;
    select.append(option);
  }

  document.body.append(select);
  select.value = slug;

  return select;
}

let scrollIntoView: ReturnType<typeof stubScrollIntoView>;

function stubScrollIntoView() {
  const spy = vi.fn<(arg?: boolean | ScrollIntoViewOptions) => void>();

  Element.prototype.scrollIntoView = spy;

  return spy;
}

beforeEach(() => {
  scrollIntoView = stubScrollIntoView();
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the band that closes the stock section", () => {
  it("lists every unit of the read, in its order, with its published price", () => {
    const { container } = renderGap();
    const list = rows(container);

    expect(list).toHaveLength(UNITS.length);
    expect(
      list.map(
        (row) =>
          row.querySelector('[data-slot="gap-title"]')?.textContent ?? "",
      ),
    ).toEqual(UNITS.map((unit) => unit.title));
    expect(
      list.map(
        (row) =>
          row.querySelector('[data-slot="gap-price"]')?.textContent ?? "",
      ),
    ).toEqual(UNITS.map((unit) => formatPrice(unit.price, unit.currency)));
  });

  it("renders nothing at all when the read found no purchasable unit", () => {
    const { container } = renderGap([]);

    expect(container.innerHTML).toBe("");
  });

  it("keeps the rows, the prices and the anchors in the markup, with no script", () => {
    const markup = renderToStaticMarkup(<StockGap units={UNITS} />);

    for (const unit of UNITS) {
      expect(markup).toContain(unit.title);
      expect(markup).toContain(formatPrice(unit.price, unit.currency));
    }

    expect(markup).toContain('href="#reserva"');
    expect(markup.match(/href="#reserva"/g)).toHaveLength(UNITS.length);
    expect(markup).toMatch(/inputmode="numeric"/i);
    expect(markup).not.toContain("te alcanza");
    expect(markup).not.toContain("te faltan");
    expect(markup).not.toContain("Alcanzás");
  });

  it("says «te alcanza» or the exact gap for each row, against its own price", async () => {
    const { container } = renderGap();

    await userEvent.type(amountField(container), String(AMOUNT));

    expect(lines(container)).toEqual([
      "te alcanza",
      `te faltan ${formatPrice(38000000 - AMOUNT, "ARS")}`,
      `te faltan ${formatPrice(39500000 - AMOUNT, "ARS")}`,
    ]);
  });

  it("counts how many units the amount reaches, out of every unit of the read", async () => {
    const { container } = renderGap();

    expect(answer(container)).toBe("");

    await userEvent.type(amountField(container), String(AMOUNT));

    expect(answer(container)).toBe("Alcanzás 1 de 3 unidades");

    await userEvent.clear(amountField(container));
    await userEvent.type(amountField(container), "39000000");

    expect(answer(container)).toBe("Alcanzás 2 de 3 unidades");
  });

  it("says one unit, in the singular, when the read holds just one", async () => {
    const { container } = renderGap([UNITS[0]]);

    await userEvent.type(amountField(container), String(AMOUNT));

    expect(answer(container)).toBe("Alcanzás 1 de 1 unidad");
  });

  it("prints the counted answer at its final value when less motion is asked for", async () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    const { container } = renderGap();

    await userEvent.type(amountField(container), String(AMOUNT));

    expect(answer(container)).toBe("Alcanzás 1 de 3 unidades");
  });

  it("takes plain digits and prints them with Argentine thousands", async () => {
    const { container } = renderGap();
    const field = amountField(container);

    await userEvent.type(field, "30000000");

    expect(field.value).toBe("30.000.000");

    await userEvent.clear(field);
    await userEvent.type(field, "30.000.000");

    expect(field.value).toBe("30.000.000");
    expect(answer(container)).toBe("Alcanzás 1 de 3 unidades");
  });

  it("computes the gap and nothing else: no rate, no instalment, no percentage", async () => {
    const { container } = renderGap();

    await userEvent.type(amountField(container), String(AMOUNT));

    const text = band(container).textContent ?? "";

    expect(text).not.toMatch(/%/);
    expect(text).not.toMatch(
      /cuota|tasa|inter[eé]s|instalaci[oó]n|mensual|anticipo|valuaci[oó]n/i,
    );

    const figures = [...text.matchAll(/\$\s*([\d.]+)/g)].map((hit) =>
      Number((hit[1] as string).replaceAll(".", "")),
    );
    const allowed = new Set([
      ...UNITS.map((unit) => unit.price),
      ...UNITS.map((unit) => Math.max(unit.price - AMOUNT, 0)),
    ]);

    expect(figures.length).toBeGreaterThan(0);

    for (const figure of figures) {
      expect(allowed.has(figure)).toBe(true);
    }
  });

  it("hands the row's unit over from its one action, and moves the focus to the form", async () => {
    const select = strapSelect("");
    const received = vi.fn();
    window.addEventListener("lead-unit", received);

    const { container } = renderGap();
    const row = rows(container)[1];
    const action = within(row).getByRole("link", { name: "Reservar" });

    expect(action.getAttribute("href")).toBe("#reserva");

    await userEvent.click(action);

    expect(received).toHaveBeenCalledTimes(1);
    expect((received.mock.calls[0][0] as CustomEvent).detail).toEqual({
      slug: "ford-ranger-2021",
    });
    expect(document.activeElement).toBe(select);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.calls[0][0]).toEqual({
      behavior: "smooth",
      block: "center",
    });

    window.removeEventListener("lead-unit", received);
  });

  it("leaves the anchor to the browser when the form is not on the page", async () => {
    const received = vi.fn();
    window.addEventListener("lead-unit", received);

    const { container } = renderGap();
    const action = within(rows(container)[0]).getByRole("link", {
      name: "Reservar",
    });

    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    action.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(received).not.toHaveBeenCalled();
    expect(scrollIntoView).not.toHaveBeenCalled();

    window.removeEventListener("lead-unit", received);
  });

  it("keeps every figure whole and the row stacked at 320 px", async () => {
    const { container } = renderGap();

    await userEvent.type(amountField(container), String(AMOUNT));

    for (const row of rows(container)) {
      const price = row.querySelector('[data-slot="gap-price"]');
      const line = row.querySelector('[data-slot="gap-line"]');

      expect(price?.className).toContain("whitespace-nowrap");
      expect(line?.className).toContain("whitespace-nowrap");
      expect(row.className).toContain("grid-cols-1");
      expect(row.className).toContain("min-w-0");
    }

    expect(amountField(container).className).toContain("w-full");
  });

  it("separates its rows with space and a tone step, and draws no rules", () => {
    const { container } = renderGap();
    const ruled = [...band(container).querySelectorAll("*")].filter((element) =>
      /(^|\s)border(-[trblxyse])?(\s|$)/.test(
        element.getAttribute("class") ?? "",
      ),
    );

    expect(ruled).toHaveLength(0);

    const field = amountField(container);

    expect(field.parentElement?.className).toMatch(/(^|\s)bg-/);
    expect(rows(container)[0].className).toMatch(/(^|\s)py-/);
  });
});
