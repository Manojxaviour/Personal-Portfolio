"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { color } from "@/lib/colors";
import type { Category, Work } from "@/lib/content";
import { Lightbox } from "./lightbox";

/** The full gallery on /work: category filters + masonry grid + viewer. */
export function WorkGallery({ works, categories, initialSlug }: { works: Work[]; categories: Category[]; initialSlug?: string }) {
  const used = categories.filter((c) => works.some((w) => w.category_id === c.id));
  const initial = used.find((c) => c.slug === initialSlug)?.id ?? "all";
  const [filter, setFilter] = useState<number | "all">(initial);
  const [open, setOpen] = useState<number | null>(null);

  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const visible = filter === "all" ? works : works.filter((w) => w.category_id === filter);

  function choose(next: number | "all") {
    setFilter(next);
    const slug = next === "all" ? "" : catById.get(next)?.slug;
    // Keep the address bar in sync so a filtered view can be shared.
    window.history.replaceState(null, "", slug ? `/work?category=${slug}` : "/work");
  }

  return (
    <>
      <div
        className="-mx-4 mb-8 flex gap-2.5 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Filter work"
      >
        <FilterChip active={filter === "all"} onClick={() => choose("all")} bg="#14110F" fg="#FFFFFF">
          All <span className="opacity-60">{works.length}</span>
        </FilterChip>
        {used.map((c) => {
          const col = color(c.color);
          return (
            <FilterChip key={c.id} active={filter === c.id} onClick={() => choose(c.id)} bg={col.bg} fg={col.fg}>
              {c.name} <span className="opacity-60">{works.filter((w) => w.category_id === c.id).length}</span>
            </FilterChip>
          );
        })}
      </div>

      <ul className="columns-2 gap-3 sm:gap-4 lg:columns-3 xl:columns-4">
        {visible.map((w, i) => {
          const cat = w.category_id ? catById.get(w.category_id) : undefined;
          const col = color(cat?.color);
          return (
            <li key={w.id} className="mb-3 break-inside-avoid sm:mb-4">
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group relative block w-full overflow-hidden rounded-3xl bg-paper-2 text-left"
                aria-label={`Open ${w.title}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.thumb || w.image} alt={w.title} loading="lazy" className="w-full transition duration-500 group-hover:scale-[1.04]" />
                <span
                  className="absolute inset-x-2 bottom-2 flex translate-y-3 items-center justify-between gap-2 rounded-2xl px-4 py-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                  style={{ background: col.bg, color: col.fg }}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{w.title}</span>
                    {cat && <span className="block text-xs opacity-75">{cat.name}</span>}
                  </span>
                  <ArrowUpRight className="size-5 shrink-0" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <Lightbox works={visible} index={open} categories={categories} onChange={setOpen} />
    </>
  );
}

function FilterChip({
  active,
  onClick,
  bg,
  fg,
  children,
}: {
  active: boolean;
  onClick: () => void;
  bg: string;
  fg: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className="shrink-0 rounded-full border-2 px-5 py-2.5 font-bold whitespace-nowrap transition hover:-translate-y-0.5"
      style={active ? { background: bg, color: fg, borderColor: bg } : { borderColor: "rgba(20,17,15,0.15)", background: "white" }}
    >
      {children}
    </button>
  );
}
