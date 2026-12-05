import { ArrowUpRight } from "lucide-react";
import { color } from "@/lib/colors";
import type { Service } from "@/lib/content";
import { ServiceIcon } from "../icons";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Services({ services, number }: { services: Service[]; number: string }) {
  if (services.length === 0) return null;
  return (
    <section id="services" className="bg-ink px-4 py-20 text-white sm:px-6 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading number={number} title="What I Do" intro="From the first frame to the final pixel." dark />
        <div className="grid gap-4 lg:grid-cols-3">
          {services.map((s, i) => {
            const c = color(s.color);
            return (
              <Reveal key={s.id} delay={i * 90}>
                <article
                  className="group relative flex h-full flex-col overflow-hidden rounded-blob p-7 transition duration-300 hover:-translate-y-1.5 sm:p-9"
                  style={{ background: c.bg, color: c.fg }}
                >
                  <div
                    className="absolute -right-16 -top-16 size-48 rounded-full opacity-25 transition-transform duration-500 group-hover:scale-125"
                    style={{ background: c.fg }}
                  />
                  <span
                    className="relative mb-10 grid size-16 place-items-center rounded-2xl"
                    style={{ background: c.fg, color: c.bg }}
                  >
                    <ServiceIcon name={s.icon} className="size-8" />
                  </span>
                  <h3 className="font-wide relative mb-4 text-3xl font-black uppercase leading-none">{s.title}</h3>
                  <p className="relative mb-8 flex-1 leading-relaxed opacity-85">{s.description}</p>
                  <a
                    href="#contact"
                    className="relative inline-flex w-fit items-center gap-2 rounded-full px-5 py-3 font-bold transition group-hover:gap-3"
                    style={{ background: c.fg, color: c.bg }}
                  >
                    Start a project <ArrowUpRight className="size-4" />
                  </a>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
