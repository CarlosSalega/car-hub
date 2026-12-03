// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { SquareLoader } from "@/components/ui/square-loader";

/**
 * The shared chrome painted with values the palette does not name.
 *
 * Both overlays dimmed with `bg-black/50`, a raw colour that ignores the theme;
 * the loader's box carried `border-line-strong`, which has no `--color-*` token
 * behind it, so the class did nothing and the hairline fell back to `--border`
 * anyway. They now read the palette (`bg-foreground/50`, `border-border`) at the
 * weight they already had.
 */

function slot(slotName: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(
    `[data-slot="${slotName}"]`,
  );
  if (!element) throw new Error(`no [data-slot="${slotName}"] rendered`);
  return element;
}

describe("the shared chrome's palette tokens", () => {
  it("dims the dialog's backdrop with the palette, not with `black`", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Consultar</DialogTitle>
        </DialogContent>
      </Dialog>,
    );

    const backdrop = slot("dialog-overlay");

    expect(backdrop.className).toContain("bg-foreground/50");
    expect(backdrop.className).not.toContain("bg-black");

    // Same weight: still a full-bleed dimming layer under the same stacking.
    expect(backdrop.className.split(/\s+/)).toContain("inset-0");
    expect(backdrop.className).toContain("transition-opacity");
  });

  it("dims the sheet's backdrop with the palette, not with `black`", () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Consultar</SheetTitle>
        </SheetContent>
      </Sheet>,
    );

    const backdrop = slot("sheet-overlay");

    expect(backdrop.className).toContain("bg-foreground/50");
    expect(backdrop.className).not.toContain("bg-black");

    expect(backdrop.className.split(/\s+/)).toContain("inset-0");
    expect(backdrop.className).toContain("transition-opacity");
  });

  it("borders the square loader with the palette's line", () => {
    const { container } = render(<SquareLoader />);
    const box = container.querySelector<HTMLElement>('[aria-hidden="true"]');
    if (!box) throw new Error("no loader box rendered");

    expect(box.className).toContain("border-border");
    expect(box.className).not.toContain("border-line-strong");

    // The hairline itself stays: one 1px border, the shape it already had.
    expect(box.className.split(/\s+/)).toContain("border");
    expect(box.className.split(/\s+/)).toContain("size-14");
  });
});
