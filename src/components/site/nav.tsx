"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

// Full paths ("/#work") so the links also work from the /work page.
const LINKS = [
  { href: "/#work", label: "Work", className: "" },
  { href: "/#about", label: "About", className: "hidden sm:block" },
  { href: "/#skills", label: "Skills", className: "" },
  { href: "/#services", label: "Services", className: "" },
  { href: "/#clients", label: "Clients", className: "hidden md:block" },
];

/**
 * Floating menu that slides away while you scroll down and comes back as soon
 * as you scroll up. Once the page is scrolled it gets a firmer, solid look.
 */
export function Nav({ name }: { name: string }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY.current;
        setScrolled(y > 24);
        // Ignore tiny jitters; always show near the top of the page.
        if (y < 120) setHidden(false);
        else if (delta > 6) setHidden(true);
        else if (delta < -6) setHidden(false);
        lastY.current = y;
      });
    };
    lastY.current = window.scrollY;
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header
      // focus-within: keyboard users tabbing into the menu always see it.
      className={`fixed inset-x-0 top-4 z-40 flex justify-center px-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:translate-y-0 motion-reduce:transition-none ${
        hidden ? "-translate-y-[150%]" : "translate-y-0"
      }`}
    >
      <nav
        aria-label="Main"
        className={`flex animate-nav-in items-center gap-1 rounded-full border p-1.5 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled
            ? "border-ink/15 bg-white/95 shadow-[0_14px_40px_-12px_rgba(20,17,15,0.35)]"
            : "border-ink/10 bg-white/80 shadow-[0_10px_30px_-12px_rgba(20,17,15,0.25)]"
        }`}
      >
        <Link href="/#top" className="flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/site/logo-1.webp"
            alt=""
            className={`size-8 rounded-full bg-paper object-contain p-0.5 transition-transform duration-500 ${scrolled ? "rotate-[360deg]" : ""}`}
          />
          <span className="hidden text-sm sm:inline">{name.split(" ")[0]}</span>
        </Link>
        <ul className="flex items-center">
          {LINKS.map((l) => (
            <li key={l.href} className={l.className}>
              <Link
                href={l.href}
                className="group relative block rounded-full px-2.5 py-2 text-sm font-medium whitespace-nowrap text-ink/75 transition hover:bg-paper hover:text-ink sm:px-3"
              >
                {l.label}
                {/* Little dot that pops in on hover. */}
                <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 scale-0 rounded-full bg-tomato transition-transform duration-200 group-hover:scale-100" />
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/#contact"
          className="ml-1 shrink-0 rounded-full bg-ink px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-white transition hover:-rotate-2 hover:bg-violet sm:px-4"
        >
          Let’s talk
        </Link>
      </nav>
    </header>
  );
}
