"use client";

import { useCallback, useEffect } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Category, Work } from "@/lib/content";

/** Full-screen image viewer with previous/next and keyboard support. */
export function Lightbox({
  works,
  index,
  categories,
  onChange,
}: {
  works: Work[];
  index: number | null;
  categories: Category[];
  onChange: (index: number | null) => void;
}) {
  const close = useCallback(() => onChange(null), [onChange]);
  const step = useCallback(
    (d: number) => index !== null && onChange((index + d + works.length) % works.length),
    [index, works.length, onChange],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, close, step]);

  const current = index !== null ? works[index] : null;
  if (!current) return null;
  const cat = categories.find((c) => c.id === current.category_id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex flex-col bg-ink/95 p-3 text-white backdrop-blur-sm sm:p-6"
      onClick={close}
    >
      <div className="flex items-center justify-between gap-4 pb-3" onClick={(e) => e.stopPropagation()}>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{current.title}</p>
          <p className="text-sm text-white/60">
            {cat?.name}
            {cat && " · "}
            {(index ?? 0) + 1} / {works.length}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {current.link && (
            <a
              href={current.link}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-bold text-ink sm:inline-flex"
            >
              View project <ArrowUpRight className="size-4" />
            </a>
          )}
          <button type="button" onClick={close} className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close">
            <X />
          </button>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={current.image} alt={current.title} className="max-h-full max-w-full rounded-2xl object-contain" onClick={(e) => e.stopPropagation()} />
        {works.length > 1 && (
          <>
            <NavBtn side="left" onClick={(e) => { e.stopPropagation(); step(-1); }} />
            <NavBtn side="right" onClick={(e) => { e.stopPropagation(); step(1); }} />
          </>
        )}
      </div>
      {current.description && (
        <p className="mx-auto max-w-2xl pt-3 text-center text-white/80" onClick={(e) => e.stopPropagation()}>
          {current.description}
        </p>
      )}
    </div>
  );
}

function NavBtn({ side, onClick }: { side: "left" | "right"; onClick: (e: React.MouseEvent) => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous" : "Next"}
      className={`absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-lg transition hover:scale-110 ${
        side === "left" ? "left-1 sm:left-3" : "right-1 sm:right-3"
      }`}
    >
      <Icon />
    </button>
  );
}
