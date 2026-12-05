import type { Settings } from "@/lib/content";
import { Burst } from "../icons";
import { ContactForm } from "./contact-form";
import { Reveal } from "./reveal";

export function Contact({ s }: { s: Settings }) {
  return (
    <section id="contact" className="px-4 pb-6 sm:px-6">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.75rem] bg-sun px-6 py-14 sm:px-12 sm:py-20">
        <Burst className="pointer-events-none absolute -right-20 -top-20 size-72 animate-spin-slow text-white/40" />
        <Burst className="pointer-events-none absolute -bottom-16 left-1/3 size-40 animate-spin-slow text-tomato/30" />
        <div className="relative grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            {s.contact_kicker && (
              <p className="mb-4 inline-block rounded-full bg-ink px-4 py-1.5 text-sm font-bold uppercase tracking-wider text-sun">
                {s.contact_kicker}
              </p>
            )}
            <h2 className="font-wide mb-6 text-[clamp(2.6rem,7vw,5.5rem)] font-black uppercase leading-[0.88] tracking-[-0.03em]">
              {s.contact_heading || "Let’s talk"}
            </h2>
            <p className="max-w-md text-xl">{s.contact_text}</p>
          </Reveal>
          <Reveal delay={120}>
            <ContactForm
              emailjs={{
                publicKey: s.emailjs_public_key ?? "",
                serviceId: s.emailjs_service_id ?? "",
                templateId: s.emailjs_template_id ?? "",
              }}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
