import { Reveal } from "./reveal";

export function SectionHeading({
  number,
  title,
  intro,
  dark = false,
}: {
  number: string;
  title: string;
  intro?: string;
  dark?: boolean;
}) {
  return (
    <Reveal className="mb-10 flex flex-col gap-4 sm:mb-14 md:flex-row md:items-end md:justify-between">
      <div className="flex items-start gap-3 sm:gap-5">
        <span
          className={`mt-1 rounded-full border-2 px-3 py-1 text-sm font-bold tabular-nums sm:mt-3 ${
            dark ? "border-white/40" : "border-ink"
          }`}
        >
          {number}
        </span>
        <h2 className="font-wide text-[clamp(2.4rem,7vw,5.5rem)] font-black uppercase leading-[0.9] tracking-[-0.03em]">
          {title}
        </h2>
      </div>
      {intro && <p className={`max-w-sm text-lg ${dark ? "text-white/70" : "text-muted"}`}>{intro}</p>}
    </Reveal>
  );
}
