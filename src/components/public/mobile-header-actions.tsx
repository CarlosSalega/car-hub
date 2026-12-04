"use client";

import { Menu, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { sitePath } from "@/site/paths";

import { useSectionNavigation } from "./site-nav";

type Panel = "search" | "menu";

export function MobileHeaderActions({
  sections,
}: {
  sections: readonly { label: string; href: string }[];
}) {
  const [open, setOpen] = useState<Panel | null>(null);
  const onNavigate = useSectionNavigation();
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (searchButtonRef.current?.contains(target)) return;
      if (menuButtonRef.current?.contains(target)) return;
      setOpen(null);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const opener = open === "search" ? searchButtonRef : menuButtonRef;
      setOpen(null);
      opener.current?.focus();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open === "search") inputRef.current?.focus();
  }, [open]);

  const toggle = (panel: Panel) =>
    setOpen((current) => (current === panel ? null : panel));

  const buttonClass = (active: boolean) =>
    `border-ink text-ink flex size-10 shrink-0 cursor-pointer items-center justify-center border transition-colors duration-150 ease-out motion-reduce:transition-none ${
      active ? "bg-ink text-paper" : "hover:bg-paper-2"
    }`;

  return (
    <>
      <div className="ml-auto flex items-center gap-2 xl:hidden">
        <button
          ref={searchButtonRef}
          type="button"
          onClick={() => toggle("search")}
          aria-expanded={open === "search"}
          aria-controls="mobile-panel"
          aria-label={open === "search" ? "Cerrar el buscador" : "Buscar"}
          className={`${buttonClass(open === "search")} md:hidden`}
        >
          <Search
            aria-hidden="true"
            strokeWidth={2}
            className={`absolute size-4 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
              open === "search" ? "scale-75 opacity-0" : "scale-100 opacity-100"
            }`}
          />
          <X
            aria-hidden="true"
            strokeWidth={2}
            className={`size-4 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
              open === "search" ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}
          />
        </button>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => toggle("menu")}
          aria-expanded={open === "menu"}
          aria-controls="mobile-panel"
          aria-label={open === "menu" ? "Cerrar el menú" : "Abrir el menú"}
          className={buttonClass(open === "menu")}
        >
          <Menu
            aria-hidden="true"
            strokeWidth={2}
            className={`absolute size-4 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
              open === "menu" ? "scale-75 opacity-0" : "scale-100 opacity-100"
            }`}
          />
          <X
            aria-hidden="true"
            strokeWidth={2}
            className={`size-4 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
              open === "menu" ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}
          />
        </button>
      </div>

      {open ? (
        <div
          ref={panelRef}
          id="mobile-panel"
          className="border-ink bg-paper absolute top-full right-0 z-50 w-full max-w-[22rem] border-b border-l"
        >
          {open === "search" ? (
            <div className="p-4">
              <SearchForm
                id="mobile-search-field"
                inputRef={inputRef}
                catalogHref={sitePath("/catalogo")}
              />
            </div>
          ) : (
            <nav aria-label="Secciones" className="px-4 py-2">
              {sections.map((section) => (
                <a
                  key={section.href}
                  href={section.href}
                  onClick={(event) => {
                    setOpen(null);
                    onNavigate(event, section.href.slice(1));
                  }}
                  className="border-rule text-ink hover:bg-paper-2 font-body flex items-center justify-between border-b py-3.5 text-sm last:border-b-0"
                >
                  {section.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      ) : null}
    </>
  );
}

export function SearchForm({
  id,
  inputRef,
  catalogHref,
}: {
  id: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  catalogHref: string;
}) {
  return (
    <form
      role="search"
      action={catalogHref}
      className="border-ink bg-plate flex w-full items-center overflow-hidden rounded-none border transition-colors duration-150 ease-out motion-reduce:transition-none"
    >
      <label htmlFor={id} className="sr-only">
        Buscar en el catálogo
      </label>
      <input
        ref={inputRef}
        id={id}
        type="search"
        name="q"
        placeholder="Marca, modelo o versión"
        className="text-ink placeholder:text-stone font-body h-[38px] w-full min-w-0 flex-1 border-0 bg-transparent px-3 text-sm"
      />
      <button
        type="submit"
        className="border-ink text-ink hover:bg-ink hover:text-paper active:bg-ink active:text-paper font-body h-[38px] shrink-0 cursor-pointer border-0 border-l px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none"
      >
        Buscar
      </button>
    </form>
  );
}
