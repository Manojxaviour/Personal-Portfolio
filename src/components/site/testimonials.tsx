import { color } from "@/lib/colors";
import type { Testimonial } from "@/lib/content";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Testimonials({ items, number }: { items: Testimonial[]; number: string }) {
  if (items.length === 0) return null;
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading number={number} title="Kind Words" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t, i) => {
            const c = color(t.color);
            return (
              <Reveal key={t.id} delay={i * 90}>
                <figure
                  className="flex h-full flex-col justify-between gap-8 rounded-blob p-8"
                  style={{ background: c.bg, color: c.fg, rotate: `${[-1, 1, -0.5][i % 3]}deg` }}
                >
                  <blockquote className="text-xl font-medium leading-snug">
                    <span className="font-wide block text-6xl leading-none opacity-40">“</span>
                    {t.quote}
                  </blockquote>
                  <figcaption>
                    <span className="block font-bold">{t.author}</span>
                    {t.role && <span className="text-sm opacity-75">{t.role}</span>}
                  </figcaption>
                </figure>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
