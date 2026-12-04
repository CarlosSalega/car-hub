// @vitest-environment jsdom
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { LeadUnitOption } from "@/components/leads/lead-form-parts";

import { ReserveSection } from "../ReserveSection";

const CONTACT = {
  dealerName: "Autos del Sur",
  phoneDisplay: "+54 9 342 555 1234",
  telHref: "tel:+5493425551234",
  whatsappHref:
    "https://api.whatsapp.com/send?phone=5493425551234&text=Hola%2C%20quiero%20reservar",
};

const UNITS: LeadUnitOption[] = [
  {
    id: "car-taos",
    slug: "volkswagen-taos-2025",
    title: "Volkswagen Taos 2025",
    year: 2025,
    price: 39500000,
    currency: "ARS",
  },
  {
    id: "car-hilux",
    slug: "toyota-hilux-2022",
    title: "Toyota Hilux 2022",
    year: 2022,
    price: 45000000,
    currency: "ARS",
  },
];

const SEARCH_LABEL = "No la encontré: busco otra cosa";
const FINANCE_PREFIX = "Financiación: ";

const fetchMock = vi.fn();

function response(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

type User = ReturnType<typeof userEvent.setup>;

function renderLead(units: LeadUnitOption[] = UNITS) {
  return render(<ReserveSection units={units} contact={CONTACT} />);
}

function control<T extends HTMLElement>(name: RegExp): T {
  return screen.getByLabelText(name) as T;
}

function unitSelect(): HTMLSelectElement {
  const select = document.getElementById("lead-unidad") as HTMLSelectElement;
  if (!select) throw new Error("the unit select is not on screen");
  return select;
}

function unitOption(value: string): HTMLOptionElement {
  const option = [...unitSelect().options].find((item) => item.value === value);

  if (!option) throw new Error(`the unit select has no option for ${value}`);

  return option;
}

function searchOption(): HTMLOptionElement {
  const option = [...unitSelect().options].find(
    (item) => item.textContent === SEARCH_LABEL,
  );

  if (!option) throw new Error(`the unit select has no "${SEARCH_LABEL}"`);

  return option;
}

function intentRadio(label: RegExp): HTMLInputElement {
  return screen.getByRole("radio", { name: label }) as HTMLInputElement;
}

function submittedBody(): Record<string, unknown> {
  const init = fetchMock.mock.calls[0][1] as RequestInit;
  return JSON.parse(String(init.body)) as Record<string, unknown>;
}

async function fillContact(user: User) {
  await user.type(control(/Tu nombre/), "Ana Pérez");
  await user.type(control(/Tu teléfono/), "342 555 1234");
  await user.click(screen.getByRole("checkbox"));
}

async function fillUnit(user: User) {
  await user.selectOptions(unitSelect(), unitOption("toyota-hilux-2022"));
  await fillContact(user);
}

async function fillSearch(user: User) {
  await user.click(intentRadio(/Busco un auto que no veo/));
  await user.type(control(/¿Qué estás buscando\?/), "SUV automática 2022");
  await fillContact(user);
}

async function fillFinance(user: User, withUnit = true) {
  await user.click(intentRadio(/Quiero consultar financiación/));
  if (withUnit)
    await user.selectOptions(unitSelect(), unitOption("toyota-hilux-2022"));
  await user.type(
    control(/¿Qué querés saber de la financiación\?/),
    "¿El prendario pide recibo de sueldo?",
  );
  await fillContact(user);
}

const BRANCHES = [
  {
    branch: "a unit",
    submit: "Pedir reserva",
    fill: fillUnit,
    kept: () => unitSelect().value === "toyota-hilux-2022",
  },
  {
    branch: "a request",
    submit: "Pedir que la busquen.",
    fill: fillSearch,
    kept: () =>
      control<HTMLTextAreaElement>(/¿Qué estás buscando\?/).value ===
      "SUV automática 2022",
  },
  {
    branch: "financing",
    submit: "Consultar financiación",
    fill: fillFinance,
    kept: () =>
      control<HTMLTextAreaElement>(/¿Qué querés saber de la financiación\?/)
        .value === "¿El prendario pide recibo de sueldo?",
  },
];

describe("the landing's lead block", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(response({ ok: true }, 201));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders one form, with the three intents as its choice", () => {
    const { container } = renderLead();

    expect(container.querySelectorAll("form")).toHaveLength(1);

    const intents = screen.getAllByRole("radio");
    expect(intents).toHaveLength(3);
    expect(intents.map((intent) => intent.getAttribute("value"))).toEqual([
      "reserve",
      "search",
      "finance",
    ]);
    expect(intentRadio(/Quiero reservar un auto/).checked).toBe(true);
    expect(screen.getByText("¿Qué querés hacer?")).toBeTruthy();
  });

  it("keeps the unit select required on the reserve branch", () => {
    renderLead();

    const select = unitSelect();
    expect(select.hasAttribute("required")).toBe(true);
    expect(control(/¿Qué unidad te interesa\?/)).toBe(select);
  });

  it("lists every latest unit with its year and price, and the way out last", () => {
    renderLead();

    const select = unitSelect();
    const options = [...select.options].map((option) => option.textContent);

    expect(options).toHaveLength(UNITS.length + 2);
    expect(options[0]).toBe("Elegí una unidad");
    expect(select.options[0].value).toBe("");
    expect(options[1]).toContain("Volkswagen Taos 2025");
    expect(options[1]).toContain("2025");
    expect(options[1]).toContain("39.500.000");
    expect(select.options[1].value).toBe("volkswagen-taos-2025");
    expect(select.options[2].value).toBe("toyota-hilux-2022");
    expect(options[3]).toBe(SEARCH_LABEL);
    expect(select.options[3].value).not.toBe("");
  });

  it("offers the way out even when the inventory holds nothing to choose", () => {
    const { container } = renderLead([]);

    expect(
      [...unitSelect().options].map((option) => option.textContent),
    ).toEqual(["Elegí una unidad", SEARCH_LABEL]);
    expect(container.querySelector('a[href="#consulta"]')).toBeNull();
    expect(container.querySelectorAll("form")).toHaveLength(1);
  });

  it("reveals the request field on the search intent, and focuses it", async () => {
    const user = userEvent.setup();
    renderLead();

    await user.click(intentRadio(/Busco un auto que no veo/));

    const request = control<HTMLTextAreaElement>(/¿Qué estás buscando\?/);

    expect(request.tagName).toBe("TEXTAREA");
    expect(request.hasAttribute("required")).toBe(true);
    expect(document.activeElement).toBe(
      intentRadio(/Busco un auto que no veo/),
    );
    expect(screen.queryByLabelText(/¿Qué unidad te interesa\?/)).toBeNull();
    expect(
      within(
        screen.getByRole("checkbox").closest("label") as HTMLLabelElement,
      ).getByText("Acepto que me contacten por esta búsqueda."),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Pedir que la busquen." }),
    ).toBeTruthy();
  });

  it("reaches the search intent through the select's last option too", async () => {
    const user = userEvent.setup();
    renderLead();

    await user.selectOptions(unitSelect(), searchOption());

    const request = control<HTMLTextAreaElement>(/¿Qué estás buscando\?/);

    expect(request.tagName).toBe("TEXTAREA");
    expect(document.activeElement).toBe(request);
    expect(
      screen.getByRole("button", { name: "Pedir que la busquen." }),
    ).toBeTruthy();
  });

  it("takes the request field and the search copy away again for a unit", async () => {
    const user = userEvent.setup();
    renderLead();

    await user.click(intentRadio(/Busco un auto que no veo/));
    await user.click(intentRadio(/Quiero reservar un auto/));
    await user.selectOptions(unitSelect(), unitOption("toyota-hilux-2022"));

    expect(screen.queryByLabelText(/¿Qué estás buscando\?/)).toBeNull();
    expect(
      screen.getByText("Acepto que me contacten por esta reserva."),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Pedir reserva" })).toBeTruthy();
  });

  it("reveals the financing question with an optional unit, and focuses it", async () => {
    const user = userEvent.setup();
    renderLead();

    await user.click(intentRadio(/Quiero consultar financiación/));

    const unit = unitSelect();
    expect(unit.hasAttribute("required")).toBe(false);
    expect(control(/¿Para qué unidad es la consulta\?/)).toBe(unit);

    const question = control<HTMLTextAreaElement>(
      /¿Qué querés saber de la financiación\?/,
    );
    expect(question.tagName).toBe("TEXTAREA");
    expect(question.hasAttribute("required")).toBe(true);
    expect(document.activeElement).toBe(
      intentRadio(/Quiero consultar financiación/),
    );
    expect(
      within(
        screen.getByRole("checkbox").closest("label") as HTMLLabelElement,
      ).getByText("Acepto que me contacten por esta consulta."),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Consultar financiación" }),
    ).toBeTruthy();
  });

  it("waits for a field to lose focus before it reports its message", async () => {
    const user = userEvent.setup();
    renderLead();

    const name = control<HTMLInputElement>(/Tu nombre/);
    await user.type(name, "A");

    expect(name.getAttribute("aria-invalid")).toBe("false");

    await user.tab();

    expect(name.getAttribute("aria-invalid")).toBe("true");
    expect(name.getAttribute("aria-describedby")).toBe("lead-nombre-error");
    expect(screen.getByText("Decinos tu nombre")).toBeTruthy();
  });

  it("reports every missing field on submit, and focuses the unit first", async () => {
    const user = userEvent.setup();
    renderLead();

    await user.click(screen.getByRole("button", { name: "Pedir reserva" }));

    expect(fetchMock).not.toHaveBeenCalled();

    const select = unitSelect();
    expect(select.getAttribute("aria-invalid")).toBe("true");
    expect(select.getAttribute("aria-describedby")).toBe("lead-unidad-error");
    expect(document.activeElement).toBe(select);
    expect(
      screen.getByText("Elegí una unidad o contanos qué estás buscando"),
    ).toBeTruthy();

    expect(control(/Tu nombre/).getAttribute("aria-invalid")).toBe("true");
    expect(control(/Tu teléfono/).getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("checkbox").getAttribute("aria-describedby")).toBe(
      "lead-consentimiento-error",
    );
    expect(
      screen
        .getByRole("button", { name: "Pedir reserva" })
        .hasAttribute("disabled"),
    ).toBe(false);
  });

  it("requires the request text on the search branch and focuses it", async () => {
    const user = userEvent.setup();
    renderLead();

    await user.click(intentRadio(/Busco un auto que no veo/));
    await fillContact(user);
    await user.click(
      screen.getByRole("button", { name: "Pedir que la busquen." }),
    );

    expect(fetchMock).not.toHaveBeenCalled();

    const request = control<HTMLTextAreaElement>(/¿Qué estás buscando\?/);
    expect(request.getAttribute("aria-invalid")).toBe("true");
    expect(request.getAttribute("aria-describedby")).toBe("lead-buscas-error");
    expect(document.activeElement).toBe(request);
    expect(screen.getByText("Contanos qué estás buscando")).toBeTruthy();
  });

  it("requires the financing question on the financing branch", async () => {
    const user = userEvent.setup();
    renderLead();

    await user.click(intentRadio(/Quiero consultar financiación/));
    await user.selectOptions(unitSelect(), unitOption("toyota-hilux-2022"));
    await fillContact(user);
    await user.click(
      screen.getByRole("button", { name: "Consultar financiación" }),
    );

    expect(fetchMock).not.toHaveBeenCalled();

    const question = control<HTMLTextAreaElement>(
      /¿Qué querés saber de la financiación\?/,
    );
    expect(question.getAttribute("aria-invalid")).toBe("true");
    expect(question.getAttribute("aria-describedby")).toBe(
      "lead-financiacion-error",
    );
    expect(document.activeElement).toBe(question);
    expect(
      screen.getByText("Contanos qué querés saber de la financiación"),
    ).toBeTruthy();
  });

  it("files the reservation against the chosen unit and names who will answer", async () => {
    const user = userEvent.setup();
    renderLead();

    await fillUnit(user);
    await user.click(screen.getByRole("button", { name: "Pedir reserva" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    expect(fetchMock.mock.calls[0][0]).toBe("/api/leads");
    expect((fetchMock.mock.calls[0][1] as RequestInit).method).toBe("POST");
    expect(submittedBody()).toMatchObject({
      name: "Ana Pérez",
      phone: "342 555 1234",
      consent: true,
      carSlug: "toyota-hilux-2022",
    });

    const confirmation = await screen.findByRole("status");
    expect(document.activeElement).toBe(confirmation);
    expect(screen.queryByRole("button", { name: "Pedir reserva" })).toBeNull();
    expect(within(confirmation).getByText(/no queda confirmada/i)).toBeTruthy();
    expect(within(confirmation).getByText(CONTACT.phoneDisplay)).toBeTruthy();
    expect(
      within(confirmation)
        .getByRole("link", { name: "Escribinos por WhatsApp" })
        .getAttribute("href"),
    ).toBe(CONTACT.whatsappHref);
  });

  it("files the request with its text and no car at all", async () => {
    const user = userEvent.setup();
    renderLead();

    await fillSearch(user);
    await user.click(
      screen.getByRole("button", { name: "Pedir que la busquen." }),
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    const body = submittedBody();
    expect(body).toMatchObject({
      name: "Ana Pérez",
      phone: "342 555 1234",
      consent: true,
      message: "SUV automática 2022",
    });
    expect(body).not.toHaveProperty("carSlug");

    const confirmation = await screen.findByRole("status");
    expect(document.activeElement).toBe(confirmation);
    expect(
      within(confirmation).getByText(/Recibimos tu búsqueda/i),
    ).toBeTruthy();
    expect(
      within(confirmation)
        .getByRole("link", { name: "Escribinos por WhatsApp" })
        .getAttribute("href"),
    ).toBe(CONTACT.whatsappHref);
  });

  it("files the financing question against the chosen unit", async () => {
    const user = userEvent.setup();
    renderLead();

    await fillFinance(user);
    await user.click(
      screen.getByRole("button", { name: "Consultar financiación" }),
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    expect(submittedBody()).toMatchObject({
      name: "Ana Pérez",
      phone: "342 555 1234",
      consent: true,
      carSlug: "toyota-hilux-2022",
      message: `${FINANCE_PREFIX}¿El prendario pide recibo de sueldo?`,
    });

    const confirmation = await screen.findByRole("status");
    expect(document.activeElement).toBe(confirmation);
    expect(
      within(confirmation).getByText(/Recibimos tu consulta/i),
    ).toBeTruthy();
    expect(
      within(confirmation).getByText(/no aprueba el crédito/i),
    ).toBeTruthy();
    expect(
      within(confirmation)
        .getByRole("link", { name: "Escribinos por WhatsApp" })
        .getAttribute("href"),
    ).toBe(CONTACT.whatsappHref);
  });

  it("files the financing question with no car when no unit is chosen", async () => {
    const user = userEvent.setup();
    renderLead();

    await fillFinance(user, false);
    await user.click(
      screen.getByRole("button", { name: "Consultar financiación" }),
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    const body = submittedBody();
    expect(body).toMatchObject({
      name: "Ana Pérez",
      phone: "342 555 1234",
      consent: true,
      message: `${FINANCE_PREFIX}¿El prendario pide recibo de sueldo?`,
    });
    expect(body).not.toHaveProperty("carSlug");

    expect(await screen.findByRole("status")).toBeTruthy();
  });

  it("drops a stale search text when the visitor picks a unit instead", async () => {
    const user = userEvent.setup();
    renderLead();

    await user.click(intentRadio(/Busco un auto que no veo/));
    await user.type(control(/¿Qué estás buscando\?/), "SUV automática 2022");
    await user.click(intentRadio(/Quiero reservar un auto/));
    await user.selectOptions(unitSelect(), unitOption("toyota-hilux-2022"));
    await fillContact(user);
    await user.click(screen.getByRole("button", { name: "Pedir reserva" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    expect(submittedBody()).toMatchObject({
      carSlug: "toyota-hilux-2022",
      message: "",
    });
  });

  it.each(BRANCHES)(
    "shows the request in flight for $branch, and cannot send it twice",
    async ({ submit, fill }) => {
      const user = userEvent.setup();
      let settle: (value: Response) => void = () => {};
      fetchMock.mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            settle = resolve;
          }),
      );

      renderLead();
      await fill(user);
      await user.click(screen.getByRole("button", { name: submit }));

      const pending = screen.getByRole("button", { name: "Enviando…" });
      expect(pending.hasAttribute("disabled")).toBe(true);

      await user.click(pending);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      settle(response({ ok: true }, 201));
      await screen.findByRole("status");
    },
  );

  it.each(BRANCHES)(
    "keeps what the visitor typed for $branch when the network fails",
    async ({ submit, fill, kept }) => {
      const user = userEvent.setup();
      fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

      renderLead();
      await fill(user);
      await user.click(screen.getByRole("button", { name: submit }));

      const alert = await screen.findByRole("alert");
      expect(alert.textContent).toContain("Revisá tu conexión");
      expect(control<HTMLInputElement>(/Tu nombre/).value).toBe("Ana Pérez");
      expect(kept()).toBe(true);
      expect(
        screen.getByRole("button", { name: submit }).hasAttribute("disabled"),
      ).toBe(false);
    },
  );

  it.each(BRANCHES)(
    "prints the server's own message for a field it rejected on $branch",
    async ({ submit, fill }) => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce(
        response(
          {
            error: {
              fieldErrors: {
                phone: ["El teléfono debe tener al menos 6 dígitos"],
              },
            },
          },
          400,
        ),
      );

      renderLead();
      await fill(user);
      await user.click(screen.getByRole("button", { name: submit }));

      expect(
        await screen.findByText("El teléfono debe tener al menos 6 dígitos"),
      ).toBeTruthy();
      expect(control(/Tu teléfono/).getAttribute("aria-invalid")).toBe("true");
      expect(control<HTMLInputElement>(/Tu nombre/).value).toBe("Ana Pérez");
    },
  );
});
