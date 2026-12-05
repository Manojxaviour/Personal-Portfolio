import type { Client } from "@/lib/content";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Clients({ clients, number }: { clients: Client[]; number: string }) {
  if (clients.length === 0) return null;
  return (
    <section id="clients" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading number={number} title="Trusted By" intro="Brands and creators I’ve worked with." />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {clients.map((c, i) => {
            const inner = (
              <>
                {c.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.logo} alt={c.name} className="max-h-20 w-auto max-w-[80%] object-contain transition duration-300 group-hover:scale-110" />
                ) : (
                  <span className="font-wide text-xl font-black uppercase">{c.name}</span>
                )}
                <span className="absolute bottom-3 text-xs font-semibold text-muted opacity-0 transition group-hover:opacity-100">
                  {c.name}
                </span>
              </>
            );
            const cls =
              "group relative flex aspect-[4/3] items-center justify-center rounded-3xl border border-ink/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(20,17,15,0.35)]";
            return (
              <Reveal as="li" key={c.id} delay={i * 60}>
                {c.url ? (
                  <a href={c.url} target="_blank" rel="noreferrer" className={cls}>
                    {inner}
                  </a>
                ) : (
                  <div className={cls}>{inner}</div>
                )}
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
