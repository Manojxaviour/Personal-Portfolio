import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { color } from "@/lib/colors";
import type { Category, Work } from "@/lib/content";
import { Burst } from "../icons";
import { Reveal } from "./reveal";

// Where each of the three fanned photos sits, and how far it spreads on hover.
const FAN = [
  "-rotate-[10deg] -translate-x-[38%] group-hover:-rotate-[16deg] group-hover:-translate-x-[62%]",
  "rotate-[9deg] translate-x-[38%] group-hover:rotate-[15deg] group-hover:translate-x-[62%]",
  "rotate-0 -translate-y-1 group-hover:-translate-y-4",
];

/** Option B: one big colour "folder" per category, with three of its pieces fanned out. */
export function WorkFolders({ works, categories }: { works: Work[]; categories: Category[] }) {
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c, i) => {
          const col = color(c.color);
          const items = works.filter((w) => w.category_id === c.id);
          const thumbs = items.slice(0, 3);
          return (
            <Reveal as="li" key={c.id} delay={i * 90}>
              <Link
                href={`/work?category=${c.slug}`}
                className="group relative flex h-[26rem] flex-col justify-between overflow-hidden rounded-[2rem] p-6 transition duration-300 hover:-translate-y-1 sm:h-[30rem] sm:p-7"
                style={{ background: col.bg, color: col.fg }}
              >
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <span className="rounded-full border-2 border-current px-3 py-1 text-sm font-bold tabular-nums opacity-80">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-ink transition group-hover:rotate-45">
                    <ArrowUpRight className="size-6" />
                  </span>
                </div>

                <div className="pointer-events-none absolute inset-x-0 top-[22%] flex h-[45%] justify-center">
                  {/* Last one in the list is drawn on top, so draw the middle photo last. */}
                  {[thumbs[1], thumbs[2], thumbs[0]].map((w, j) =>
                    w ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={w.id}
                        src={w.thumb || w.image}
                        alt=""
                        loading="lazy"
                        className={`absolute h-full w-[44%] rounded-2xl border-4 border-white object-cover shadow-[0_18px_40px_-16px_rgba(20,17,15,0.55)] transition duration-500 ${FAN[j]}`}
                      />
                    ) : null,
                  )}
                </div>

                <div className="relative z-10">
                  {/* Size follows the card width so long names like "Photography" fit on one line. */}
                  <h3 className="font-wide text-[min(7.5vw,2.25rem)] font-black uppercase leading-[0.9] tracking-tight break-words hyphens-auto sm:text-[min(3.5vw,2.25rem)] lg:text-[min(2.6vw,2.1rem)]">
                    {c.name}
                  </h3>
                  <p className="mt-2 text-sm font-semibold opacity-75">
                    {items.length} {items.length === 1 ? "piece" : "pieces"}
                  </p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </ul>

      <Reveal className="mt-6 flex justify-center">
        <Link
          href="/work"
          className="group inline-flex items-center gap-3 rounded-full bg-ink py-2 pl-6 pr-2 font-bold text-white transition hover:bg-violet"
        >
          See all {works.length} works
          <span className="grid size-10 place-items-center rounded-full bg-white text-ink transition group-hover:rotate-45">
            <Burst className="size-5" />
          </span>
        </Link>
      </Reveal>
    </>
  );
}
