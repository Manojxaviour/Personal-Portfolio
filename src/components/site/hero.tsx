import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { color, CYCLE } from "@/lib/colors";
import { list, type Settings } from "@/lib/content";
import { Burst } from "../icons";

function SpinBadge() {
  const text = "SCROLL TO EXPLORE • SCROLL TO EXPLORE • ";
  return (
    <a
      href="#work"
      aria-label="Scroll to my work"
      className="group relative grid size-28 place-items-center rounded-full bg-sun text-ink shadow-lg transition hover:scale-105 sm:size-32"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow" aria-hidden>
        <defs>
          <path id="badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <text fontSize="9" fontWeight="700" fill="currentColor">
          <textPath href="#badge-circle" textLength="230" lengthAdjust="spacingAndGlyphs">
            {text}
          </textPath>
        </text>
      </svg>
      <ArrowDownRight className="size-8 transition group-hover:rotate-45" strokeWidth={2.5} />
    </a>
  );
}

export function Hero({ s }: { s: Settings }) {
  const roles = list(s.roles);
  const [first, ...rest] = (s.name || "Your Name").split(" ");
  const last = rest.join(" ");

  return (
    <section id="top" className="relative overflow-hidden px-4 pb-10 pt-28 sm:px-6 lg:pt-32">
      <div className="bg-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

      <div className="relative mx-auto max-w-7xl">
        {s.availability && (
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-2 text-sm font-semibold">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-70" />
              <span className="relative inline-flex size-2.5 rounded-full bg-mint" />
            </span>
            {s.availability}
          </p>
        )}

        <h1 className="font-wide text-[clamp(3.2rem,12.5vw,11rem)] font-black uppercase leading-[0.86] tracking-[-0.04em]">
          <span className="flex items-center gap-x-[0.15em]">
            {first}
            <Burst className="inline-block size-[0.7em] shrink-0 animate-spin-slow text-violet" />
          </span>
          {last && <span className="block">{last}</span>}
        </h1>

        {roles.length > 0 && (
          <ul className="mt-7 flex flex-wrap gap-3" aria-label="What I do">
            {roles.map((r, i) => {
              const c = color(CYCLE[i % CYCLE.length]);
              return (
                <li
                  key={r}
                  className="rounded-full px-5 py-2.5 text-base font-bold shadow-sm sm:text-lg"
                  style={{ background: c.bg, color: c.fg, rotate: `${[-2, 1.5, -1, 2][i % 4]}deg` }}
                >
                  {r}
                </li>
              );
            })}
          </ul>
        )}

        {/* Bento: photo + intro card */}
        <div className="mt-10 grid gap-4 lg:grid-cols-12">
          {s.hero_image && (
            <div className="relative overflow-hidden rounded-blob bg-ink lg:col-span-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.hero_image}
                alt={s.name}
                className="aspect-[4/3] size-full object-cover sm:aspect-[16/10]"
                fetchPriority="high"
              />
              <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6">
                <SpinBadge />
              </div>
            </div>
          )}
          <div className={`flex flex-col gap-4 ${s.hero_image ? "lg:col-span-4" : "lg:col-span-12"}`}>
            <div className="flex flex-1 flex-col justify-between gap-8 rounded-blob bg-violet p-7 text-white sm:p-9">
              <p className="text-xl font-medium leading-snug sm:text-2xl">{s.hero_tagline}</p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#work"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-bold text-ink transition hover:-translate-y-0.5"
                >
                  See my work <ArrowDownRight className="size-4" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-white/60 px-5 py-3 font-bold transition hover:bg-white/10"
                >
                  Let’s talk <ArrowUpRight className="size-4" />
                </a>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-blob bg-ink p-6 text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/site/logo-white-01.webp" alt="" className="h-14 w-auto" />
              <p className="text-sm text-white/70">
                Design, video &amp; code —<br />
                <span className="font-semibold text-white">one creative partner.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
