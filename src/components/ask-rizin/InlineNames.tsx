import Image from "next/image";
import {
  CreditCard,
  Headphones,
  Phone,
  MessageCircle,
  Network,
  MapPin,
  Tickets,
  Mail,
  Bot,
  Wallet,
  Plug,
} from "lucide-react";
import { brandIcon, issuerIcon, techIcon } from "@/lib/content/artwork";
const images: Record<string, string> = {
  React: techIcon("react"),
  "Node.js": techIcon("node"),
  Express: techIcon("express"),
  MongoDB: techIcon("mongo"),
  TypeScript: techIcon("typescript"),
  Firebase: techIcon("firebase"),
  AWS: techIcon("aws"),
  Docker: techIcon("docker"),
  "SRV Infotech": "/projects/srv/icon.png",
  "SRV Internal CRM": "/projects/srv/icon.png",
  "ASAP CSP": "/projects/csp/icon.png",
  CareerLink: "/projects/career/icon.png",
  "ASAP CareerLink": "/projects/career/icon.png",
  "KIAL Cargo": "/projects/cargo/icon.png",
  "KIAL Cargo CMS": "/projects/cargo/icon.png",
  "PM E-Drive": "/projects/ev/icon.png",
  "KSEB PM E-Drive": "/projects/ev/icon.png",
  "KSEB TSM": "/projects/kseb/wordmark.webp",
  "Kerala Vigilance VCMS": "/projects/vcms/icon.png",
  VCMS: "/projects/vcms/icon.png",
  Medcity: "/projects/medcity/icon.png",
  "Medcity International Academy": "/projects/medcity/icon.png",
  SmotPro: "/projects/smotpro/icon.png",
  Brototype: "/projects/brototype/icon.svg",
  "Link Vault": "/projects/link-vault/icon.png",
  GitHub: brandIcon("github"),
  LeetCode: brandIcon("leetcode"),
  LinkedIn: brandIcon("linkedin"),
  Meta: issuerIcon("meta.svg"),
  "Meta Leads": issuerIcon("meta.svg"),
  "Queen Mary University of London": issuerIcon("queen-mary.jpg"),
};
const marks: Record<string, string> = {
  Razorpay: "razorpay",
  Twilio: "twilio",
  Cloudinary: "cloudinary",
  Discord: "discord",
  Telegram: "telegram",
  MCP: "modelcontextprotocol",
  TMDB: "themoviedatabase",
  "Clerk / OAuth": "clerk",
  Clerk: "clerk",
  WATI: "whatsapp",
  WhatsApp: "whatsapp",
  Supabase: "supabase",
  PostgreSQL: "postgresql",
  Python: "python",
  FastAPI: "fastapi",
  JavaScript: "javascript",
  "Next.js": "nextdotjs",
  "scikit-learn": "scikitlearn",
  Pandas: "pandas",
  Linux: "linux",
  Nginx: "nginx",
  Git: "git",
  OpenAI: "openai",
  Angular: "angular",
  Redis: "redis",
  NestJS: "nestjs",
  "Socket.IO": "socketdotio",
  MySQL: "mysql",
  Vercel: "vercel",
  Netlify: "netlify",
  Vite: "vite",
};
const glyphs = {
  PayU: CreditCard,
  Easebuzz: Wallet,
  MyFatoorah: CreditCard,
  "Urban Chat": MessageCircle,
  JustDial: MapPin,
  TripCrafter: Tickets,
  IVR: Phone,
  TalkTo: Headphones,
  "SMS & email": Mail,
  OpenRouter: Network,
  Sulaiman: Bot,
};
const names = [
  ...Object.keys(images),
  ...Object.keys(marks),
  ...Object.keys(glyphs),
].sort((a, b) => b.length - a.length);
const canonical = new Map(names.map((n) => [n.toLowerCase(), n]));
const pattern = new RegExp(
  "(?<![a-zA-Z0-9])(" +
    names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
    ")(?![a-zA-Z0-9])",
  "gi",
);
export function NameIcon({ name }: { name: string }) {
  const src =
    images[name] ??
    (marks[name] ? "/icons/ask/" + marks[name] + ".svg" : undefined);
  if (src)
    return (
      <Image
        src={src}
        alt=""
        width={15}
        height={15}
        className={
          marks[name] || name === "GitHub"
            ? "ask-ink-icon"
            : name === "AWS"
              ? "ask-aws-icon"
              : undefined
        }
        unoptimized
      />
    );
  const Glyph = glyphs[name as keyof typeof glyphs] ?? Plug;
  return <Glyph aria-hidden="true" size={15} />;
}
export function InlineNames({ text }: { text: string }) {
  return text.split(pattern).map((part, i) => {
    const name = i % 2 ? canonical.get(part.toLowerCase()) : undefined;
    return name ? (
      <span className="ask-name" key={i}>
        <NameIcon name={name} />
        {"\u00a0"}
        {part}
      </span>
    ) : (
      part
    );
  });
}
