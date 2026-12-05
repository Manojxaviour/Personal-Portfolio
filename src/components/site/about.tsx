import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { color, type ColorName } from "@/lib/colors";
import { list, type Photo, type Settings } from "@/lib/content";
import { PhotoStack } from "./photo-stack";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

// Sticker colors that stand out on the yellow card (so no "sun").
const CHIP_COLORS: ColorName[] = ["violet", "tomato", "ink", "sky", "pink", "mint"];

/** About me: a stack of your photos next to a short bio, all editable in the CMS. */
export function About({ s, photos, number }: { s: Settings; photos: Photo[]; number: string }) {
  if (photos.length === 0 && !s.about_text) return null;
  const paragraphs = (s.about_text ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const roles = list(s.roles);

  return (
    <section id="about" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading number={number} title="About Me" intro="The person behind the pixels." />
        <Reveal>
          <div className="grid items-center gap-14 overflow-hidden rounded-[2.5rem] bg-sun px-6 py-12 sm:px-10 sm:py-14 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:px-16 lg:py-20">
            <PhotoStack photos={photos} />

            <div>
              {s.about_heading && (
                <h3 className="font-wide text-[clamp(1.9rem,3.4vw,3rem)] font-black uppercase leading-[0.95] tracking-tight">
                  {s.about_heading}
                </h3>
              )}
              <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/80 sm:text-xl">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {roles.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2">
                  {roles.map((r, i) => {
                    const c = color(CHIP_COLORS[i % CHIP_COLORS.length]);
                    return (
                      <li key={r} className="rounded-full px-4 py-2 text-sm font-bold" style={{ background: c.bg, color: c.fg }}>
                        {r}
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="mt-10 flex flex-wrap gap-3">
                <Link
                  href="#contact"
                  className="group inline-flex items-center gap-3 rounded-full bg-ink py-2 pl-6 pr-2 font-bold text-white transition hover:bg-violet"
                >
                  Let’s work together
                  <span className="grid size-10 place-items-center rounded-full bg-white text-ink transition group-hover:rotate-45">
                    <ArrowUpRight className="size-5" />
                  </span>
                </Link>
                <Link href="/work" className="rounded-full border-2 border-ink px-6 py-3 font-bold transition hover:bg-ink hover:text-white">
                  See my work
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
