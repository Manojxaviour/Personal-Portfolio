import Link from "next/link";

// Full paths ("/#work") so the links also work from the /work page.
const LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/#skills", label: "Skills" },
  { href: "/#services", label: "Services" },
  { href: "/#clients", label: "Clients" },
];

export function Nav({ name }: { name: string }) {
  return (
    <header className="fixed inset-x-0 top-4 z-40 flex justify-center px-4">
      <nav
        aria-label="Main"
        className="flex items-center gap-1 rounded-full border border-ink/10 bg-white/80 p-1.5 shadow-[0_10px_30px_-12px_rgba(20,17,15,0.25)] backdrop-blur-md"
      >
        <Link href="/#top" className="flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/site/logo-1.webp" alt="" className="size-8 rounded-full bg-paper object-contain p-0.5" />
          <span className="hidden text-sm sm:inline">{name.split(" ")[0]}</span>
        </Link>
        <ul className="flex items-center">
          {LINKS.map((l) => (
            <li key={l.href} className={l.href === "/#clients" ? "hidden md:block" : ""}>
              <Link
                href={l.href}
                className="block rounded-full px-2.5 py-2 text-sm font-medium whitespace-nowrap text-ink/75 transition hover:bg-paper hover:text-ink sm:px-3"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/#contact"
          className="ml-1 shrink-0 rounded-full bg-ink px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-violet sm:px-4"
        >
          Let’s talk
        </Link>
      </nav>
    </header>
  );
}
