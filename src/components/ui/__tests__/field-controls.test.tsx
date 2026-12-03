// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

/**
 * One radius for every control.
 *
 * The field primitives were the last ones left on `rounded-md` (6px, `--radius`
 * minus 2px) while buttons, cards, dialogs and badges all draw `rounded-lg`
 * (8px, `--radius`): a form was the one place with a corner nobody else had.
 *
 * The change is presentation only, so the guard is the class each control
 * renders — plus the geometry it already had, which the change must not touch.
 */

function fieldOf(container: HTMLElement, slot: string): HTMLElement {
  const field = container.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
  if (!field) throw new Error(`no [data-slot="${slot}"] rendered`);
  return field;
}

describe("the field primitives' corners", () => {
  it("draws the input on the design system's radius", () => {
    const { container } = render(<Input aria-label="Teléfono" />);
    const field = fieldOf(container, "input");

    expect(field.className).toContain("rounded-lg");
    expect(field.className).not.toContain("rounded-md");

    // Untouched geometry: the height and the hairline are not part of this.
    expect(field.className.split(/\s+/)).toContain("h-10");
    expect(field.className).toContain("border-input");
  });

  it("draws the textarea on the design system's radius", () => {
    const { container } = render(<Textarea aria-label="Mensaje" />);
    const field = fieldOf(container, "textarea");

    expect(field.className).toContain("rounded-lg");
    expect(field.className).not.toContain("rounded-md");

    expect(field.className.split(/\s+/)).toContain("min-h-16");
    expect(field.className).toContain("border-input");
  });

  it("draws the select's trigger on the design system's radius", () => {
    const { container } = render(
      <Select>
        <SelectTrigger aria-label="Marca">
          <SelectValue placeholder="Marca" />
        </SelectTrigger>
      </Select>,
    );
    const trigger = fieldOf(container, "select-trigger");

    expect(trigger.className).toContain("rounded-lg");
    expect(trigger.className).not.toContain("rounded-md");

    expect(trigger.className).toContain("data-[size=default]:h-10");
    expect(trigger.className).toContain("border-input");
  });
});
