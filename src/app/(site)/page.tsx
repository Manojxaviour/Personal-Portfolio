import type { Metadata } from "next";
import Script from "next/script";
import { getHomeContent, getSettings, list, usedCategories } from "@/lib/content";
import { Nav } from "@/components/site/nav";
import { Hero } from "@/components/site/hero";
import { Marquee } from "@/components/site/marquee";
import { SectionHeading } from "@/components/site/section-heading";
import { WorkFolders } from "@/components/site/work-folders";
import { About } from "@/components/site/about";
import { Skills } from "@/components/site/skills";
import { Services } from "@/components/site/services";
import { Clients } from "@/components/site/clients";
import { Testimonials } from "@/components/site/testimonials";
import { Contact } from "@/components/site/contact";
import { Footer } from "@/components/site/footer";

// Always read the latest content, so CMS edits show up immediately.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: s.site_title || s.name,
    description: s.site_description,
    openGraph: { title: s.site_title || s.name, description: s.site_description, images: s.hero_image ? [s.hero_image] : [] },
  };
}

export default async function Home() {
  const { settings: s, categories, works, skills, services, clients, testimonials, photos } = await getHomeContent();

  // Number only the sections that have content: 01, 02, 03…
  let n = 0;
  const next = () => String(++n).padStart(2, "0");
  const workNo = works.length ? next() : "";
  const aboutNo = photos.length || s.about_text ? next() : "";
  const skillsNo = skills.length ? next() : "";
  const servicesNo = services.length ? next() : "";
  const clientsNo = clients.length ? next() : "";
  const testimonialsNo = testimonials.length ? next() : "";

  const pixel = /^\d+$/.test(s.meta_pixel_id ?? "") ? s.meta_pixel_id : "";

  return (
    <>
      <Nav name={s.name || ""} />
      <main>
        <Hero s={s} />
        <Marquee items={list(s.marquee)} />

        {works.length > 0 && (
          <section id="work" className="px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-7xl">
              <SectionHeading number={workNo} title="Selected Work" intro="Pick a folder to dive in, or browse everything." />
              <WorkFolders works={works} categories={usedCategories(categories, works)} />
            </div>
          </section>
        )}

        <About s={s} photos={photos} number={aboutNo} />
        <Skills skills={skills} number={skillsNo} />
        <Services services={services} number={servicesNo} />
        <div className="bg-ink pb-6">
          <Marquee items={list(s.marquee)} className="bg-violet text-white" tilt={1.5} reverse />
        </div>
        <Clients clients={clients} number={clientsNo} />
        <Testimonials items={testimonials} number={testimonialsNo} />
        <Contact s={s} />
      </main>
      <Footer s={s} />

      {pixel && (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
          </Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img height="1" width="1" style={{ display: "none" }} alt="" src={`https://www.facebook.com/tr?id=${pixel}&ev=PageView&noscript=1`} />
          </noscript>
        </>
      )}
    </>
  );
}
