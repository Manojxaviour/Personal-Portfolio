import { Burst } from "../icons";

export function Marquee({
  items,
  className = "bg-tomato text-white",
  tilt = -2,
  reverse = false,
}: {
  items: string[];
  className?: string;
  tilt?: number;
  reverse?: boolean;
}) {
  if (items.length === 0) return null;
  // Repeat enough times to fill wide screens, then duplicate for a seamless loop.
  const row = Array.from({ length: Math.max(2, Math.ceil(8 / items.length)) }, () => items).flat();
  return (
    <div className="relative z-10 -mx-4 overflow-hidden py-3" style={{ rotate: `${tilt}deg` }} aria-hidden>
      <div className={`${className} py-4 sm:py-5`}>
        <div className="flex w-max animate-marquee" style={reverse ? { animationDirection: "reverse" } : undefined}>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {row.map((item, i) => (
                <span key={i} className="flex items-center">
                  <span className="font-wide whitespace-nowrap px-6 text-2xl font-black uppercase tracking-tight sm:text-4xl">
                    {item}
                  </span>
                  <Burst className="size-6 sm:size-8" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
