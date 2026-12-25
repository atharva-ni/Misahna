"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { swatch } from "@/lib/options";
import { ChevronDown, SearchIcon } from "./icons";

type Opt = { value: string; label: string; swatch?: string };

type Props = {
  categories: { slug: string; name: string }[];
  activeCategory: string | null;
  colours: string[];
  sizes: string[];
  sorts: readonly { value: string; label: string }[];
  count: number;
};

export function ShopSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [, startTransition] = useTransition();

  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get("q") ?? "") === q.trim()) return;
      const next = new URLSearchParams(params);
      if (q.trim()) next.set("q", q.trim());
      else next.delete("q");
      startTransition(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
    }, 300);
    return () => clearTimeout(t);
  }, [q, params, pathname, router]);

  return (
    <form id="search" className="search" role="search" onSubmit={(e) => e.preventDefault()}>
      <label htmlFor="shop-search" className="sr-only">
        Search
      </label>
      <SearchIcon />
      <input
        id="shop-search"
        type="search"
        placeholder="Search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
      />
    </form>
  );
}

export function ShopFilters({ categories, activeCategory, colours, sizes, sorts, count }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();
  const sheet = useRef<HTMLDialogElement>(null);

  const query = params.toString();
  const keep = query ? `?${query}` : "";

  function set(key: string, value: string | null) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    startTransition(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
  }

  function clear() {
    const next = new URLSearchParams(params);
    ["colour", "size", "sort"].forEach((k) => next.delete(k));
    startTransition(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
  }

  const colour = params.get("colour");
  const active = (colour ? 1 : 0) + (params.get("size") ? 1 : 0) + (params.get("sort") ? 1 : 0);

  const colourOptions: Opt[] = [
    { value: "", label: "All" },
    ...colours.map((c) => ({ value: c.toLowerCase(), label: c, swatch: swatch(c) })),
  ];
  const sizeOptions: Opt[] = [{ value: "", label: "All" }, ...sizes.map((s) => ({ value: s.toLowerCase(), label: s }))];
  const sortOptions: Opt[] = sorts.map((s) => ({ value: s.value, label: s.label }));

  // the same three choices: drop-downs in the desktop bar, chips in the phone sheet
  const refine = (variant: "menu" | "chips") => (
    <>
      {colours.length > 0 && (
        <Choice
          variant={variant}
          label="Colour"
          value={colour?.toLowerCase() ?? ""}
          options={colourOptions}
          onChange={(v) => set("colour", v || null)}
        />
      )}
      {sizes.length > 0 && (
        <Choice
          variant={variant}
          label="Size"
          value={params.get("size") ?? ""}
          options={sizeOptions}
          onChange={(v) => set("size", v || null)}
        />
      )}
      <Choice
        variant={variant}
        label="Sort"
        value={params.get("sort") ?? "newest"}
        options={sortOptions}
        onChange={(v) => set("sort", v === "newest" ? null : v)}
      />
    </>
  );

  return (
    <div className="filters">
      <nav className="filter-cats" aria-label="Category">
        <Link href={`/shop${keep}`} aria-current={activeCategory === null ? "page" : undefined} scroll={false}>
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/shop/${c.slug}${keep}`}
            aria-current={activeCategory === c.slug ? "page" : undefined}
            scroll={false}
          >
            {c.name}
          </Link>
        ))}
      </nav>

      {/* desktop: colour, size and sort sit in the bar */}
      <div className="filter-refine">{refine("menu")}</div>

      {/* phones: one button opens them in a sheet */}
      <button type="button" className="filter-open" onClick={() => sheet.current?.showModal()} aria-haspopup="dialog">
        <FilterIcon />
        Filters{active > 0 && <span className="filter-count"> ({active})</span>}
      </button>
      <dialog
        ref={sheet}
        className="sheet"
        aria-label="Filters"
        onClick={(e) => e.target === sheet.current && sheet.current?.close()}
      >
        <div className="sheet-head">
          <span className="tag">Filters</span>
          <button type="button" className="icon-link" onClick={() => sheet.current?.close()} aria-label="Close filters">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="m5 5 14 14M19 5 5 19" />
            </svg>
          </button>
        </div>
        <div className="sheet-body">{refine("chips")}</div>
        <div className="sheet-foot">
          <button type="button" className="btn btn-line" onClick={clear} disabled={active === 0}>
            Clear
          </button>
          <button type="button" className="btn" onClick={() => sheet.current?.close()}>
            Show {count} {count === 1 ? "piece" : "pieces"}
          </button>
        </div>
      </dialog>
    </div>
  );
}

function FilterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 7h12M19 7h2M3 17h4M11 17h10" />
      <circle cx="17" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </svg>
  );
}

/**
 * One filter choice. "menu": a button that opens a small list (desktop bar).
 * "chips": every option as a button in a row (phone sheet).
 */
function Choice({
  variant,
  label,
  value,
  options,
  onChange,
}: {
  variant: "menu" | "chips";
  label: string;
  value: string;
  options: Opt[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (variant === "chips") {
    return (
      <div className="filter-group" role="group" aria-label={label}>
        <span className="filter-label">{label}</span>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className="chip"
            aria-pressed={o.value === current.value}
            onClick={() => onChange(o.value)}
          >
            {o.swatch && <span className="dot-square" style={{ background: o.swatch }} aria-hidden="true" />}
            {o.label}
          </button>
        ))}
      </div>
    );
  }

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
    button.current?.focus();
  };

  return (
    <div className="dd" ref={root}>
      <button
        ref={button}
        type="button"
        className="dd-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="dd-label">{label}</span>
        {current.swatch && <span className="dot-square" style={{ background: current.swatch }} aria-hidden="true" />}
        <span className="dd-value">{current.label}</span>
        <ChevronDown />
      </button>
      {open && (
        <ul ref={list} id={id} role="listbox" aria-label={label} className="dd-list">
          {options.map((o) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === current.value}
              tabIndex={0}
              onClick={() => pick(o.value)}
              onKeyDown={(e) => {
                const items = [...(list.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
                const i = items.indexOf(e.currentTarget);
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  pick(o.value);
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  items[Math.min(i + 1, items.length - 1)]?.focus();
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  items[Math.max(i - 1, 0)]?.focus();
                } else if (e.key === "Tab") {
                  setOpen(false);
                }
              }}
            >
              {o.swatch && <span className="dot-square" style={{ background: o.swatch }} aria-hidden="true" />}
              {o.label}
              {o.value === current.value && <Tick />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Tick() {
  return (
    <svg className="dd-tick" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  );
}
