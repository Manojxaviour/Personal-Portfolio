import { ArrowUpRight } from "lucide-react";
import type { Settings } from "@/lib/content";
import { SOCIALS } from "../icons";

export function Footer({ s }: { s: Settings }) {
  const socials = SOCIALS.filter((x) => s[x.key]);
  return (
    <footer className="px-4 pb-4 sm:px-6">
      <div className="mx-auto max-w-7xl rounded-[2.75rem] bg-ink px-6 py-14 text-white sm:px-12 sm:py-16">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-3xl">
            {s.footer_text && <p className="mb-4 text-lg text-white/70">{s.footer_text}</p>}
            {s.email && (
              <a
                href={`mailto:${s.email}`}
                className="group inline-flex items-center gap-3 text-[clamp(1.35rem,4vw,3rem)] font-black leading-tight tracking-tight transition [overflow-wrap:anywhere] hover:text-sun"
              >
                {s.email}
                <ArrowUpRight className="size-[1em] transition group-hover:-translate-y-1 group-hover:translate-x-1" />
              </a>
            )}
          </div>
          {socials.length > 0 && (
            <ul className="flex flex-wrap gap-2.5" style={{ ["--icon-cutout" as string]: "#14110f" }}>
              {socials.map((x) => (
                <li key={x.key}>
                  <a
                    href={s[x.key]}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={x.label}
                    className="grid size-14 place-items-center rounded-full bg-white/10 transition hover:-translate-y-1 hover:bg-violet"
                  >
                    {x.icon({ className: "size-6" })}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-white/15 pt-8 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/site/logo-white-title-01.webp" alt={s.name} className="h-12 w-auto" />
          <p className="text-sm text-white/50">
            © {new Date().getFullYear()} {s.name}. Made with color.
          </p>
        </div>
      </div>
    </footer>
  );
}
