import { color } from "@/lib/colors";
import { list, type Skill } from "@/lib/content";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Skills({ skills, number }: { skills: Skill[]; number: string }) {
  if (skills.length === 0) return null;
  return (
    <section id="skills" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading number={number} title="Skills & Tools" intro="The craft I bring and the tools I trust to bring it." />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {skills.map((s, i) => {
            const c = color(s.color);
            return (
              <Reveal key={s.id} delay={i * 90}>
                <article
                  className="group flex h-full flex-col gap-8 rounded-blob p-7 transition duration-300 hover:-translate-y-1.5 hover:-rotate-1 sm:p-8"
                  style={{ background: c.bg, color: c.fg }}
                >
                  <div className="flex items-start justify-between">
                    {s.icon ? (
                      <div className="grid size-20 place-items-center rounded-3xl bg-white p-3.5 shadow-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={s.icon} alt="" className="size-full object-contain" />
                      </div>
                    ) : (
                      <span />
                    )}
                    <span className="font-wide text-5xl font-black opacity-25">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <div>
                    <h3 className="font-wide mb-4 text-2xl font-extrabold uppercase leading-tight sm:text-3xl">{s.title}</h3>
                    <ul className="flex flex-wrap gap-2">
                      {list(s.tools).map((t) => (
                        <li
                          key={t}
                          className="rounded-full px-3 py-1.5 text-sm font-semibold"
                          style={{ background: c.fg === "#FFFFFF" ? "rgba(255,255,255,0.18)" : "rgba(20,17,15,0.1)" }}
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
