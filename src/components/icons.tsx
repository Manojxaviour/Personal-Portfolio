import {
  Brush,
  Camera,
  Clapperboard,
  Code,
  Megaphone,
  Palette,
  PenTool,
  Sparkles,
  type LucideIcon,
  Mail,
  Film,
  Layout,
  Smartphone,
  Package,
} from "lucide-react";
import { siBehance, siGithub, siInstagram, siPinterest, siWhatsapp, siYoutube } from "simple-icons";

/** Icons a service can use. The CMS shows these names in a dropdown. */
export const SERVICE_ICONS: Record<string, LucideIcon> = {
  clapperboard: Clapperboard,
  film: Film,
  brush: Brush,
  palette: Palette,
  pen: PenTool,
  code: Code,
  layout: Layout,
  mobile: Smartphone,
  camera: Camera,
  megaphone: Megaphone,
  package: Package,
  sparkle: Sparkles,
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = SERVICE_ICONS[name] ?? Sparkles;
  return <Icon className={className} strokeWidth={2.2} aria-hidden />;
}

function Brand({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d={path} />
    </svg>
  );
}

function LinkedIn({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect x="1" y="1" width="22" height="22" rx="4" fill="currentColor" />
      <text x="12" y="17.5" textAnchor="middle" fontSize="13" fontWeight="800" fontFamily="Arial, sans-serif" fill="var(--icon-cutout, #14110f)">
        in
      </text>
    </svg>
  );
}

export const SOCIALS: { key: string; label: string; icon: (p: { className?: string }) => React.ReactNode }[] = [
  { key: "whatsapp", label: "WhatsApp", icon: (p) => <Brand path={siWhatsapp.path} {...p} /> },
  { key: "linkedin", label: "LinkedIn", icon: (p) => <LinkedIn {...p} /> },
  { key: "instagram", label: "Instagram", icon: (p) => <Brand path={siInstagram.path} {...p} /> },
  { key: "behance", label: "Behance", icon: (p) => <Brand path={siBehance.path} {...p} /> },
  { key: "pinterest", label: "Pinterest", icon: (p) => <Brand path={siPinterest.path} {...p} /> },
  { key: "youtube", label: "YouTube", icon: (p) => <Brand path={siYoutube.path} {...p} /> },
  { key: "github", label: "GitHub", icon: (p) => <Brand path={siGithub.path} {...p} /> },
];

export { Mail };

/** Little 8-point burst used as a separator in marquees and as decoration. */
export function Burst({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="currentColor" aria-hidden>
      <path d="M50 0l9 27 25-13-13 25 29 11-29 9 13 25-25-13-9 29-9-29-25 13 13-25L0 50l29-11L16 14l25 13z" />
    </svg>
  );
}
