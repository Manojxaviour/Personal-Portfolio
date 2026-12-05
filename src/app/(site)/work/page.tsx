import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSettings, getWorkPageContent, usedCategories } from "@/lib/content";
import { Nav } from "@/components/site/nav";
import { WorkGallery } from "@/components/site/work-gallery";
import { Footer } from "@/components/site/footer";
import { Burst } from "@/components/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: `All work | ${s.name}`,
    description: `Posters, photography, logos and more by ${s.name}.`,
  };
}

export default async function WorkPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { settings: s, categories, works } = await getWorkPageContent();
  const { category } = await searchParams;

  return (
    <>
      <Nav name={s.name || ""} />
      <main className="px-4 pb-20 pt-28 sm:px-6 lg:pt-32">
        <div className="mx-auto max-w-7xl">
          <Link href="/#work" className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold transition hover:bg-ink hover:text-white">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
          <div className="mb-10 flex flex-col gap-4 sm:mb-12 md:flex-row md:items-end md:justify-between">
            <h1 className="font-wide text-[clamp(3rem,10vw,8rem)] font-black uppercase leading-[0.86] tracking-[-0.04em]">
              All{" "}
              <span className="inline-flex items-center gap-[0.12em] whitespace-nowrap">
                Work
                <Burst className="size-[0.6em] shrink-0 animate-spin-slow text-tomato" />
              </span>
            </h1>
            <p className="max-w-sm text-lg text-muted">
              {works.length} pieces across {usedCategories(categories, works).length} categories. Tap any piece to see it big.
            </p>
          </div>
          <WorkGallery works={works} categories={categories} initialSlug={category} />
        </div>
      </main>
      <Footer s={s} />
    </>
  );
}
