"use client";

import { useState } from "react";
import type { Photo } from "@/lib/content";

// How each polaroid sits, from the one on top (0) to the one at the back (3):
// rotation in degrees and offset in % of the stack's size.
const LAYOUT = [
  { r: -3, x: 0, y: 0 },
  { r: 7, x: 9, y: -4 },
  { r: -9, x: -9, y: -2 },
  { r: 12, x: 5, y: 5 },
];

/** Up to 4 photos as a fanned stack of polaroids. Tapping the top one sends it to the back. */
export function PhotoStack({ photos }: { photos: Photo[] }) {
  const shown = photos.slice(0, LAYOUT.length);
  // order[0] is the photo on top.
  const [order, setOrder] = useState(() => shown.map((_, i) => i));
  const canShuffle = shown.length > 1;

  if (shown.length === 0) return null;

  return (
    <div className="mx-auto w-full max-w-[16.5rem] sm:max-w-sm">
      <div className="relative aspect-[4/5]">
        {shown.map((p, i) => {
          const depth = order.indexOf(i);
          const spot = LAYOUT[depth];
          const top = depth === 0;
          return (
            <button
              key={p.id}
              type="button"
              disabled={!canShuffle || !top}
              tabIndex={top && canShuffle ? 0 : -1}
              aria-label={top && canShuffle ? "Show the next photo" : undefined}
              onClick={() => setOrder((o) => [...o.slice(1), o[0]])}
              className="group absolute inset-0 rounded-2xl bg-white p-3 pb-14 text-left shadow-[0_25px_50px_-20px_rgba(20,17,15,0.55)] transition-transform duration-500 ease-out enabled:cursor-pointer motion-reduce:transition-none sm:p-4 sm:pb-16"
              style={{
                zIndex: shown.length - depth,
                transform: `translate(${spot.x}%, ${spot.y}%) rotate(${spot.r}deg)`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.thumb || p.image}
                alt={p.caption || "Photo of me"}
                loading="lazy"
                className="size-full rounded-lg bg-paper-2 object-cover"
              />
              {p.caption && (
                <span className="absolute inset-x-3 bottom-4 truncate text-center text-lg font-bold text-ink sm:bottom-5">{p.caption}</span>
              )}
            </button>
          );
        })}
      </div>
      {canShuffle && <p className="mt-14 text-center text-sm font-semibold opacity-70">Tap the photo to shuffle</p>}
    </div>
  );
}
