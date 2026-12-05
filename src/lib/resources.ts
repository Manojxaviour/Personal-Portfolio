// Describes every content type the CMS can edit. The admin list pages, edit
// forms and save/delete actions are all generated from these definitions, so
// adding a field here (plus a column in a new migration) is all it takes.

export type FieldType = "text" | "textarea" | "url" | "image" | "color" | "icon" | "number" | "checkbox" | "category";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  placeholder?: string;
  /** For image fields: also store a small thumbnail in this column. */
  thumbField?: string;
};

export type Resource = {
  key: string;
  table: string;
  label: string;
  singular: string;
  description: string;
  titleField: string;
  imageField?: string;
  fields: Field[];
};

const sort: Field = { name: "sort_order", label: "Order", type: "number", help: "Lower numbers show first." };

export const RESOURCES: Resource[] = [
  {
    key: "works",
    table: "works",
    label: "Works",
    singular: "Work",
    description: "Pieces in the Selected Work gallery.",
    titleField: "title",
    imageField: "thumb",
    fields: [
      { name: "image", label: "Image", type: "image", required: true, thumbField: "thumb" },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "category_id", label: "Category", type: "category" },
      { name: "description", label: "Description", type: "textarea", help: "Shown under the image when it’s opened." },
      { name: "link", label: "Project link", type: "url", placeholder: "https://behance.net/…", help: "Optional. Adds a “View project” button." },
      { name: "published", label: "Published", type: "checkbox", help: "Untick to hide it from the site but keep it here." },
      { name: "featured", label: "Featured", type: "checkbox", help: "Featured works appear first." },
      sort,
    ],
  },
  {
    key: "categories",
    table: "categories",
    label: "Categories",
    singular: "Category",
    description: "Filters above the gallery (Graphic Design, Photography…).",
    titleField: "name",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true, help: "Short id, lowercase with dashes, e.g. video-editing." },
      { name: "color", label: "Color", type: "color" },
      sort,
    ],
  },
  {
    key: "skills",
    table: "skills",
    label: "Skills",
    singular: "Skill",
    description: "The Skills & Tools cards.",
    titleField: "title",
    imageField: "icon",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "tools", label: "Tools", type: "text", help: "Separate with commas: Figma, Photoshop, Canva" },
      { name: "icon", label: "Icon image", type: "image", help: "A small square PNG or SVG-style icon works best." },
      { name: "color", label: "Card color", type: "color" },
      sort,
    ],
  },
  {
    key: "services",
    table: "services",
    label: "Services",
    singular: "Service",
    description: "The What I Do cards.",
    titleField: "title",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "icon", label: "Icon", type: "icon" },
      { name: "color", label: "Card color", type: "color" },
      sort,
    ],
  },
  {
    key: "photos",
    table: "photos",
    label: "About photos",
    singular: "Photo",
    description: "Photos of you in the About me section. The first 4 show in the stack.",
    titleField: "caption",
    imageField: "thumb",
    fields: [
      { name: "image", label: "Photo", type: "image", required: true, thumbField: "thumb" },
      { name: "caption", label: "Caption", type: "text", help: "A few words written under the photo, like a polaroid." },
      { name: "published", label: "Published", type: "checkbox", help: "Untick to hide it from the site but keep it here." },
      sort,
    ],
  },
  {
    key: "clients",
    table: "clients",
    label: "Clients",
    singular: "Client",
    description: "Logos in the Trusted By section.",
    titleField: "name",
    imageField: "logo",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "logo", label: "Logo", type: "image" },
      { name: "url", label: "Website or social link", type: "url" },
      sort,
    ],
  },
  {
    key: "testimonials",
    table: "testimonials",
    label: "Testimonials",
    singular: "Testimonial",
    description: "Kind words from clients. The section appears once you publish one.",
    titleField: "author",
    fields: [
      { name: "quote", label: "Quote", type: "textarea", required: true },
      { name: "author", label: "Name", type: "text", required: true },
      { name: "role", label: "Role / company", type: "text" },
      { name: "color", label: "Card color", type: "color" },
      { name: "published", label: "Published", type: "checkbox" },
      sort,
    ],
  },
];

export function getResource(key: string): Resource | undefined {
  return RESOURCES.find((r) => r.key === key);
}

export const ICON_NAMES = [
  "clapperboard",
  "film",
  "brush",
  "palette",
  "pen",
  "code",
  "layout",
  "mobile",
  "camera",
  "megaphone",
  "package",
  "sparkle",
];

/** Site settings, grouped into sections on /admin/settings. */
export const SETTINGS_GROUPS: { title: string; description?: string; fields: Field[] }[] = [
  {
    title: "Hero",
    fields: [
      { name: "name", label: "Your name", type: "text", required: true },
      { name: "roles", label: "Roles", type: "text", help: "Comma separated. Each becomes a colored sticker." },
      { name: "availability", label: "Availability badge", type: "text", help: "Leave empty to hide." },
      { name: "hero_tagline", label: "Intro text", type: "textarea" },
      { name: "hero_image", label: "Hero photo", type: "image" },
      { name: "marquee", label: "Scrolling banner words", type: "text", help: "Comma separated." },
    ],
  },
  {
    title: "About me",
    description: "Text next to your photos. Add the photos under About photos.",
    fields: [
      { name: "about_heading", label: "Heading", type: "text" },
      { name: "about_text", label: "Text", type: "textarea", help: "Leave an empty line between paragraphs." },
    ],
  },
  {
    title: "Contact",
    fields: [
      { name: "contact_kicker", label: "Small label", type: "text" },
      { name: "contact_heading", label: "Heading", type: "text" },
      { name: "contact_text", label: "Text", type: "textarea" },
      { name: "email", label: "Email shown in footer", type: "text" },
      { name: "footer_text", label: "Footer text", type: "textarea" },
    ],
  },
  {
    title: "Social links",
    description: "Leave a link empty to hide its icon.",
    fields: [
      { name: "whatsapp", label: "WhatsApp", type: "url", placeholder: "https://wa.me/91…" },
      { name: "linkedin", label: "LinkedIn", type: "url" },
      { name: "instagram", label: "Instagram", type: "url" },
      { name: "behance", label: "Behance", type: "url" },
      { name: "pinterest", label: "Pinterest", type: "url" },
      { name: "youtube", label: "YouTube", type: "url" },
      { name: "github", label: "GitHub", type: "url" },
    ],
  },
  {
    title: "Search & sharing",
    fields: [
      { name: "site_title", label: "Page title", type: "text", help: "Shown in the browser tab and Google." },
      { name: "site_description", label: "Description", type: "textarea", help: "Shown in Google results and link previews." },
    ],
  },
  {
    title: "Integrations",
    description:
      "Contact messages are always saved under Messages. Fill in EmailJS to also get them by email. These keys are public by design.",
    fields: [
      { name: "emailjs_public_key", label: "EmailJS public key", type: "text" },
      { name: "emailjs_service_id", label: "EmailJS service ID", type: "text" },
      { name: "emailjs_template_id", label: "EmailJS template ID", type: "text" },
      { name: "meta_pixel_id", label: "Meta Pixel ID", type: "text", help: "Numbers only. Leave empty to turn tracking off." },
    ],
  },
];
