// @vitest-environment jsdom
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MapEmbed } from "../MapEmbed";

function requestedSrc(latitude: number, longitude: number) {
  const { container, getByRole } = render(
    <MapEmbed
      latitude={latitude}
      longitude={longitude}
      title="Ubicación"
      address="Calle de Ejemplo 123, Ciudad de Ejemplo"
    />,
  );

  expect(container.querySelector("iframe")).toBeNull();
  fireEvent.click(getByRole("button", { name: "Ver el mapa" }));

  return container.querySelector("iframe")?.getAttribute("src");
}

describe("the map asks for a place a person would recognise", () => {
  it("uses the coordinates when the row carries a real geo", () => {
    expect(requestedSrc(-31.6107, -60.6973)).toBe(
      "https://maps.google.com/maps?q=-31.6107,-60.6973&z=16&hl=es&output=embed",
    );
  });

  it("falls back to the address when the row's geo is empty", () => {
    expect(requestedSrc(0, 0)).toBe(
      "https://maps.google.com/maps?q=Calle%20de%20Ejemplo%20123%2C%20Ciudad%20de%20Ejemplo&z=16&hl=es&output=embed",
    );
  });
});
