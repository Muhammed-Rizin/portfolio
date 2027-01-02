import {
  Mail,
  MessageSquareText,
  PhoneCall,
  type LucideIcon,
} from "lucide-react";
import {
  brandIcon,
  issuerIcon,
  projectArtwork,
  techIcon,
} from "@/lib/content/artwork";
const images: Record<string, string> = {
  "tawk.to": "/icons/ask/tawk.png",
  wati: "/icons/ask/wati.svg",
  payu: "/icons/ask/payu.png",
  myfatoorah: "/icons/ask/myfatoorah.png",
  easebuzz: "/icons/ask/easebuzz.png",
  pm2: "/icons/ask/pm2.png",
  openrouter: "/icons/ask/openrouter.png",
  "Manipal University Jaipur": "/icons/ask/manipal.png",
  cursor: "/icons/ask/cursor.png",
  openclaw: "/icons/ask/openclaw.png",
  antigravity: "/icons/ask/antigravity.svg",
  claude: "/icons/ask/claude.png",
  postman: "/icons/ask/postman.png",
  "VS Code": "/icons/ask/vscode.png",
  "Oracle Cloud": "/icons/ask/oracle.png",
  Razorpay: "/icons/tech/razorpay.png",
  Discord: "/icons/tech/discord-icon.svg",
  Telegram: "/icons/tech/telegram.svg",
  PostgreSQL: "/icons/tech/postgresql.svg",
  Python: "/icons/tech/python.svg",
  JavaScript: "/icons/tech/javascript.svg",
  Nginx: "/icons/tech/nginx.svg",
  Git: "/icons/tech/git-icon.svg",
  Angular: "/icons/tech/angular-icon.svg",
  NestJS: "/icons/tech/nestjs.svg",
  Ubuntu: "/icons/tech/ubuntu.svg",
  React: techIcon("react"),
  "Node.js": techIcon("node"),
  Express: techIcon("express"),
  MongoDB: techIcon("mongo"),
  TypeScript: techIcon("typescript"),
  Firebase: techIcon("firebase"),
  AWS: techIcon("aws"),
  Docker: techIcon("docker"),
  "SRV Infotech": projectArtwork.srv,
  "SRV Internal CRM": projectArtwork.srv,
  "SRV Operations": projectArtwork.srv,
  "ASAP CSP": projectArtwork.csp,
  CareerLink: projectArtwork.career,
  "KIAL Cargo": projectArtwork.cargo,
  "PM E-Drive": projectArtwork.ev,
  "KSEB PM E-Drive": projectArtwork.ev,
  "KSEB TSM": projectArtwork.tsm,
  "Kerala Vigilance VCMS": projectArtwork.vcms,
  VCMS: projectArtwork.vcms,
  Medcity: projectArtwork.medcity,
  "Medcity International Academy": projectArtwork.medcity,
  "Medcity CRM": projectArtwork.medcity,
  SmotPro: projectArtwork.smotpro,
  Brototype: "/projects/brototype/icon.svg",
  "Link Vault": "/projects/link-vault/icon.png",
  Instagram: brandIcon("instagram"),
  Medium: brandIcon("medium"),
  X: brandIcon("x"),
  GitHub: brandIcon("github"),
  LeetCode: brandIcon("leetcode"),
  LinkedIn: brandIcon("linkedin"),
  Meta: issuerIcon("meta.svg"),
  "Meta Leads": issuerIcon("meta.svg"),
  "Queen Mary University of London": issuerIcon("queen-mary.jpg"),
};
const marks: Record<string, string> = {
  Twilio: "twilio",
  Cloudinary: "cloudinary",
  MCP: "modelcontextprotocol",
  TMDB: "themoviedatabase",
  "Clerk / OAuth": "clerk",
  Clerk: "clerk",

  WhatsApp: "whatsapp",
  Supabase: "supabase",
  FastAPI: "fastapi",
  "Next.js": "nextdotjs",
  "scikit-learn": "scikitlearn",
  Pandas: "pandas",
  Linux: "linux",
  OpenAI: "openai",
  Redis: "redis",
  "Socket.IO": "socketdotio",
  MySQL: "mysql",
  Vercel: "vercel",
  Netlify: "netlify",
  Electron: "electron",
  Flutter: "flutter",
  Dart: "dart",
  Kotlin: "kotlin",
  Cloudflare: "cloudflare",
  NgRx: "ngrx",
  "Three.js": "threedotjs",
  GSAP: "greensock",
  Vite: "vite",
};

const functions: Record<string, LucideIcon> = {
  IVR: PhoneCall,
  SMS: MessageSquareText,
  email: Mail,
  "SMS & email": MessageSquareText,
};
const aliases: Record<string, string> = {
  NodeJS: "Node.js",
  "React.js": "React",
  "Express.js": "Express",
  NextJS: "Next.js",
  "MongoDB Compass": "MongoDB",
  "AWS EC2": "AWS",
  EC2: "AWS",
  "Amazon Web Services": "AWS",
  VSCode: "VS Code",
  "Visual Studio Code": "VS Code",
  "Claude Code": "Claude",
  Codex: "OpenAI",
  "Cloudflare Workers AI": "Cloudflare",
  "Google Antigravity": "antigravity",
  "Manipal University": "Manipal University Jaipur",
  SRV: "SRV Infotech",
  "KIAL Cargo CMS": "KIAL Cargo",
  "ASAP CareerLink": "CareerLink",
  "E-mail": "email",
  "X (formerly Twitter)": "X",
  Twitter: "X",
  "X (Twitter)": "X",
  "Open Router": "openrouter",
  "Pay U": "payu",
  "My Fatoorah": "myfatoorah",
};
type IconEntry =
  { src: string; tone?: "ink" | "aws" | "paper" } | { glyph: LucideIcon };
const registry = new Map<string, IconEntry>();
for (const [name, src] of Object.entries(images)) {
  const tone = ["Express", "GitHub", "Instagram", "Medium", "X"].includes(name)
    ? "ink"
    : name === "AWS"
      ? "aws"
      : ["cursor", "openrouter", "wati", "Manipal University Jaipur"].includes(
            name,
          ) || src.startsWith("/projects/")
        ? "paper"
        : undefined;
  registry.set(name.toLowerCase(), { src, tone });
}
for (const [name, id] of Object.entries(marks)) {
  registry.set(name.toLowerCase(), {
    src: "/icons/ask/" + id + ".svg",
    tone: "ink",
  });
}
for (const [name, glyph] of Object.entries(functions))
  registry.set(name.toLowerCase(), { glyph });
for (const [alias, name] of Object.entries(aliases)) {
  const entry = registry.get(name.toLowerCase());
  if (!entry) throw new Error("Unknown icon alias target: " + name);
  registry.set(alias.toLowerCase(), entry);
}
export function lookupIcon(name: string) {
  return registry.get(name.trim().toLowerCase());
}
const names = [...registry.keys()]
  .filter((name) => name !== "sms & email")
  .sort((a, b) => b.length - a.length);
export const pattern = new RegExp(
  "(?<![a-zA-Z0-9])(" +
    names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
    ")(?![a-zA-Z0-9])",
  "gi",
);
