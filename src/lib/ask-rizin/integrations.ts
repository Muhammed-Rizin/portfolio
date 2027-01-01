import { normalize } from "./search";
import type { Entry } from "./types";
const categories = [
  {
    id: "payments",
    title: "Payments",
    services: [
      {
        name: "Razorpay",
        description:
          "Payment verification and transaction tracking for ASAP CSP, CareerLink and Medcity.",
        ml: "പേയ്‌മെന്റ് പരിശോധനയും ഇടപാട് ട്രാക്കിങ്ങും.",
      },
      {
        name: "PayU",
        description: "Multi-currency payments on SmotPro’s customer website.",
        ml: "SmotProയിൽ വിവിധ കറൻസികളിൽ പേയ്‌മെന്റുകൾ.",
      },
      {
        name: "Easebuzz",
        description: "Agent account recharge in KIAL Cargo CMS.",
        ml: "KIAL കാർഗോ ഏജന്റുകളുടെ അക്കൗണ്ട് റീചാർജ്.",
      },
      {
        name: "MyFatoorah",
        description:
          "Professional payment integration. The project association is unconfirmed.",
        ml: "പ്രൊഫഷണൽ ഇന്റഗ്രേഷൻ; പദ്ധതി സ്ഥിരീകരിച്ചിട്ടില്ല.",
      },
    ],
  },
  {
    id: "leads",
    title: "Lead capture and communications",
    services: [
      {
        name: "Meta Leads",
        description: "Webhook-based lead intake for Medcity and SmotPro.",
        ml: "CRM സംവിധാനങ്ങളിലേക്ക് ലീഡുകൾ.",
      },
      {
        name: "Urban Chat",
        description: "Chat workflows in Medcity CRM.",
        ml: "Medcityയിലെ ചാറ്റ് സേവനം.",
      },
      {
        name: "JustDial",
        description: "Lead acquisition in SmotPro.",
        ml: "SmotProയിലേക്ക് ലീഡുകൾ.",
      },
      {
        name: "TripCrafter",
        description: "External travel-service integration for SmotPro.",
        ml: "SmotProയിലെ യാത്രാസേവനം.",
      },
      {
        name: "WATI",
        description: "WhatsApp communications in SmotPro’s lead pipeline.",
        ml: "WhatsApp വഴി ആശയവിനിമയം.",
      },
      {
        name: "tawk.to",
        description: "Live chat and customer communication in SmotPro.",
        ml: "SmotProയിൽ ഉപഭോക്തൃ സമ്പർക്കം.",
      },
      {
        name: "IVR",
        description: "Telephony workflows in SmotPro.",
        ml: "ഫോൺ വഴിയുള്ള ആശയവിനിമയം.",
      },
      {
        name: "Twilio",
        description: "Professional telephony experience.",
        ml: "പ്രൊഫഷണൽ ടെലിഫോണി പരിചയം.",
      },
      {
        name: "SMS & email",
        description: "Application notifications on KSEB PM E-Drive.",
        ml: "KSEBയിലെ അറിയിപ്പുകൾ.",
      },
      {
        name: "Cloudinary",
        description: "Media management.",
        ml: "മീഡിയ മാനേജ്മെന്റ്.",
      },
    ],
  },
  {
    id: "personal-tools",
    title: "Personal integrations",
    services: [
      {
        name: "Telegram",
        description: "Main assistant interface for Sulaiman.",
        ml: "സുലൈമാന്റെ പ്രധാന ഇന്റർഫേസ്.",
      },
      {
        name: "Discord",
        description: "Channels for Sulaiman’s specialists.",
        ml: "സ്പെഷ്യലിസ്റ്റ് ഏജന്റുകളുടെ ചാനലുകൾ.",
      },
      {
        name: "OpenRouter",
        description: "Model routing and fallback.",
        ml: "മോഡൽ റൂട്ടിങ്ങും ഫാൾബാക്കും.",
      },
      {
        name: "MCP",
        description: "Tool connections for job discovery and media tracking.",
        ml: "ജോലി തിരയലിനും മീഡിയ ട്രാക്കിങ്ങിനും.",
      },
      {
        name: "TMDB",
        description: "Film and television metadata for media workflows.",
        ml: "സിനിമ, ടിവി വിവരങ്ങൾ.",
      },
      {
        name: "Clerk / OAuth",
        description: "Identity and sign-in experiments.",
        ml: "വ്യക്തിഗത സൈൻ-ഇൻ പരീക്ഷണങ്ങൾ.",
      },
      {
        name: "Supabase",
        description: "Personal application experiments.",
        ml: "വ്യക്തിഗത ആപ്പ് പരീക്ഷണങ്ങൾ.",
      },
      {
        name: "Firebase",
        description: "Learning and experimentation.",
        ml: "പഠനവും പരീക്ഷണങ്ങളും.",
      },
    ],
  },
];
export const integrations: Entry[] = categories.map((group) => ({
  ...group,
  text: group.services.map((s) => s.name + " " + s.description).join(" "),
  sources: [],
}));

const categoryTerms: Record<string, string[]> = {
  payments: ["payment", "payments", "gateways", "transactions"],
  leads: ["webhook", "webhooks", "communications", "telephony", "messaging"],
  "personal-tools": ["personal integrations", "personal tools"],
};
export function matchIntegrations(question: string) {
  const query = " " + question + " ";
  const contains = (term: string) =>
    query.includes(" " + normalize(term) + " ");
  const services = integrations.flatMap((group) => {
    const matched = group.services?.filter(
      (s) => contains(s.name) || (s.name === "WATI" && contains("WhatsApp")),
    );
    return matched?.length ? [{ ...group, services: matched }] : [];
  });
  if (services.length) return services;
  const groups = integrations.filter((group) =>
    categoryTerms[group.id].some(contains),
  );
  if (groups.length) return groups;
  return [
    "integrations",
    "integration",
    "integrated",
    "third party apis",
    "third party services",
  ].some(contains)
    ? integrations
    : [];
}

const projectServices: Record<string, string[]> = {
  cargo: ["Easebuzz"],
  ev: ["SMS & email"],
  career: ["Razorpay"],
  csp: ["Razorpay"],
  medcity: ["Razorpay", "Meta Leads", "Urban Chat"],
  smotpro: [
    "PayU",
    "JustDial",
    "TripCrafter",
    "IVR",
    "Meta Leads",
    "tawk.to",
    "WATI",
  ],
};
export function projectIntegrations(id: string) {
  const names = projectServices[id] ?? [];
  return integrations.flatMap((group) => {
    const services = group.services?.filter((service) =>
      names.includes(service.name),
    );
    return services?.length ? [{ ...group, services }] : [];
  });
}
