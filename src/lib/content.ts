import "server-only";
import { getDB } from "./cf";

export type Settings = Record<string, string>;

export type Category = { id: number; name: string; slug: string; color: string; sort_order: number };
export type Work = {
  id: number;
  title: string;
  category_id: number | null;
  image: string;
  thumb: string;
  description: string;
  link: string;
  featured: number;
  published: number;
  sort_order: number;
  created_at: string;
};
export type Skill = { id: number; title: string; tools: string; icon: string; color: string; sort_order: number };
export type Service = { id: number; title: string; description: string; icon: string; color: string; sort_order: number };
export type Client = { id: number; name: string; url: string; logo: string; sort_order: number };
export type Testimonial = {
  id: number;
  quote: string;
  author: string;
  role: string;
  color: string;
  published: number;
  sort_order: number;
};
export type Photo = { id: number; image: string; thumb: string; caption: string; published: number; sort_order: number };
export type Message = { id: number; name: string; email: string; message: string; is_read: number; created_at: string };

export async function getSettings(): Promise<Settings> {
  const db = await getDB();
  const { results } = await db.prepare("SELECT key, value FROM settings").all<{ key: string; value: string }>();
  return Object.fromEntries(results.map((r) => [r.key, r.value]));
}

/** Everything the public home page needs, fetched in one round trip. */
export async function getHomeContent() {
  const db = await getDB();
  const [settings, categories, works, skills, services, clients, testimonials, photos] = await db.batch([
    db.prepare("SELECT key, value FROM settings"),
    db.prepare("SELECT * FROM categories ORDER BY sort_order, id"),
    db.prepare("SELECT * FROM works WHERE published = 1 ORDER BY featured DESC, sort_order, id"),
    db.prepare("SELECT * FROM skills ORDER BY sort_order, id"),
    db.prepare("SELECT * FROM services ORDER BY sort_order, id"),
    db.prepare("SELECT * FROM clients ORDER BY sort_order, id"),
    db.prepare("SELECT * FROM testimonials WHERE published = 1 ORDER BY sort_order, id"),
    db.prepare("SELECT * FROM photos WHERE published = 1 ORDER BY sort_order, id"),
  ]);
  return {
    settings: Object.fromEntries(
      (settings.results as { key: string; value: string }[]).map((r) => [r.key, r.value]),
    ) as Settings,
    categories: categories.results as Category[],
    works: works.results as Work[],
    skills: skills.results as Skill[],
    services: services.results as Service[],
    clients: clients.results as Client[],
    testimonials: testimonials.results as Testimonial[],
    photos: photos.results as Photo[],
  };
}

/** Categories that have at least one published work. */
export function usedCategories(categories: Category[], works: Work[]): Category[] {
  return categories.filter((c) => works.some((w) => w.category_id === c.id));
}

/** Everything the /work page needs. */
export async function getWorkPageContent() {
  const db = await getDB();
  const [settings, categories, works] = await db.batch([
    db.prepare("SELECT key, value FROM settings"),
    db.prepare("SELECT * FROM categories ORDER BY sort_order, id"),
    db.prepare("SELECT * FROM works WHERE published = 1 ORDER BY featured DESC, sort_order, id"),
  ]);
  return {
    settings: Object.fromEntries(
      (settings.results as { key: string; value: string }[]).map((r) => [r.key, r.value]),
    ) as Settings,
    categories: categories.results as Category[],
    works: works.results as Work[],
  };
}

export function list(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
