import { normalize } from "./search";
export const passages = [
  {
    entity: "cargo",
    keywords:
      "billing recharge deposit invoice freight airline shipment airwaybill import export agent awb",
    text: "Cargo moves from booking and Air Waybill verification through tracking and airline approval. Agents can use web and mobile portals. Finance teams handle AWB, airline, agent and sundry billing. Easebuzz supports pre-deposit recharge.",
  },
  {
    entity: "ev",
    keywords:
      "verification approvals registration subsidy spreadsheet excel bulk charger vendor",
    text: "EV providers register and upload company documents and charging-site details, including bulk Excel submissions. Three levels of verification feed registration status, notifications and subsidy allocation. SMS and email use institution-managed gateways.",
  },
  {
    entity: "tsm",
    keywords:
      "maintenance inventory asset lifecycle spare jurisdiction hierarchy equipment reporting substation",
    text: "TSM organizes substations, bays and equipment by jurisdiction. Its phased scope includes availability, maintenance, spare parts, tools and decommissioning. Rizin leads phase planning, access design, aggregation-based reporting, QA and UAT.",
  },
  {
    entity: "vcms",
    keywords:
      "architecture boundary boundaries separation services gateway authorization general diary investigation fir documents jurisdiction postgresql",
    text: "The React application reaches an API gateway in front of Docker-based services for identity, FIR, General Diary, investigation, integrations and documents. PostgreSQL stores relational records alongside document storage. Rizin leads service separation, jurisdiction-based authorization, technical reviews and government deployment planning. Development is ongoing.",
  },
  {
    entity: "career",
    keywords:
      "institution employer college campus recruitment fairs screening search internship ktu placement",
    text: "Candidates apply to jobs and internships, colleges manage students and employers screen applicants. CareerLink supports KTU final-year internships and job fairs. Rizin led institution and employer CRM workflows, scalable candidate search, Razorpay integration and government infrastructure deployment.",
  },
  {
    entity: "csp",
    keywords:
      "candidate course payment transaction reconciliation finance auditing verification",
    text: "ASAP CSP links candidate and course administration with lead tracking and finance. Rizin worked on Razorpay initiation and verification, transaction records, search and administrative reporting as a full-stack developer.",
  },
  {
    entity: "medcity",
    keywords:
      "admission visa counselling overseas documentation conversion branch marketing webhook",
    text: "Branches assign enquiries to counsellors and track them through admissions, university offers, visas and documentation. Meta webhooks feed leads into the CRM, Urban Chat supports communication and Razorpay handles payments. Rizin also managed hosting.",
  },
  {
    entity: "smotpro",
    keywords:
      "travel passport currency lead pipeline communication customer website finance hrms",
    text: "SmotPro unifies travel, passport and documentation work across sales, operations, finance and HR. Its lead pipeline connects JustDial, Meta, IVR and WATI. TripCrafter connects an external application and tawk.to handles live chat. The customer website takes multi-currency payments through PayU.",
  },
  {
    entity: "srv",
    keywords:
      "heartbeat inactivity sessions tabs synchronization real time tracking hrms socket",
    text: "Rizin’s first production CRM combined employee records, leads, project tasks, subtasks and role-based reporting. Socket.IO supported real-time features. Heartbeats and inactivity handling coordinated activity tracking across browser tabs.",
  },
  {
    entity: "database",
    keywords:
      "indexes indexing aggregation pagination performance query lookup filtering reporting model backup restoration ttl lifecycle",
    text: "Rizin models operational records in MongoDB and uses aggregation pipelines and lookups for reporting. He uses indexes, filtered pagination, validation and bulk operations for large candidate, finance and asset datasets. Production work also covers backups, restoration and TTL-based retention.",
  },
  {
    entity: "land",
    keywords:
      "training synthetic estimate validation evaluation accuracy random forest price land machine learning features dataset test prediction",
    text: "The Kannur predictor uses plot area, land type, location and distances to amenities. Rizin trained a Random Forest on synthetic data with an 80/20 split, persisted it with Joblib and exposed predictions through FastAPI and Pydantic. The README’s example R² of 0.93 describes that dataset. Verified market transactions would be needed to evaluate real property valuations.",
  },
  {
    entity: "hosting",
    keywords:
      "infrastructure hosting cloud deploy deployment servers operations release manage manage hosted production deployments on premise",
    text: "KIAL Cargo runs on AWS EC2. KSEB PM E-Drive and CareerLink use institution-managed infrastructure. Rizin managed Medcity hosting, but its provider is unspecified. His deployment work includes Linux, Nginx, PM2, SSL, UAT and production releases. Oracle Cloud was personal exploration.",
  },
  {
    entity: "leadership",
    keywords:
      "planning design estimate mentoring coordinate system requirements feedback architecture team management qa vapt",
    text: "Rizin clarifies requirements, designs the data model and access rules, estimates phases and allocates tasks to teams of four to seven. Code reviews, client demos and QA/UAT connect implementation to delivery. Hands-on coding varies by project.",
  },
  {
    entity: "sulaiman",
    keywords:
      "privacy approval memory model fallback verification schedule status agents automation planned recurring radar mono",
    text: "Sulaiman separates specialist workspaces and routes tasks through a central assistant. Human approval covers writes and external actions. Daily notes and durable memory carry context between tasks. Scheduled job collection was configured; successful recurring execution was unconfirmed. Mono V2 and Radar 2.0 were planned or in progress.",
  },
  {
    entity: "education",
    keywords:
      "research methodologies sampling interviews surveys university certification course",
    text: "The Research Methodologies course at Queen Mary University of London covered research design, interviews, surveys, sampling and data collection. Rizin completed it on 27 December 2026. The public link describes the course; a personal verification link is pending.",
  },
];
const stop = new Set(
  "which projects project what when where how does did were was that with this rizin work about more tell portfolio have from they these their used uses does explain technical system details describe built through into give".split(
    " ",
  ),
);
// Group common visitor vocabulary before computing inverse document frequency.
const vocabulary: Record<string, string> = {
  rollout: "deployment",
  rollouts: "deployment",
  deployed: "deployment",
  deploying: "deployment",
  provisioned: "hosting",
  hosted: "hosting",
  servers: "hosting",
  invoices: "billing",
  invoicing: "billing",
  recharging: "recharge",
  topup: "recharge",
  premises: "premise",
  warehousing: "cargo",
  geographic: "location",
  districts: "jurisdiction",
  access: "authorization",
  modeling: "model",
  modelling: "model",
  optimized: "performance",
  optimisation: "performance",
  optimization: "performance",
  valuation: "price",
  forecast: "prediction",
  tab: "tabs",
  heartbeat: "heartbeats",
  idleness: "inactivity",
};
function tokens(text: string) {
  return new Set(
    normalize(text)
      .split(" ")
      .filter((t) => t.length > 2 && !stop.has(t))
      .map((t) => (vocabulary[t] ?? t).replace(/(?:ing|ments?|s)$/, "")),
  );
}
const index = passages.map((p) => ({
  ...p,
  terms: tokens(p.keywords + " " + p.text),
  keys: tokens(p.keywords),
}));
const weights = new Map<string, number>();
for (const doc of index)
  for (const t of doc.terms) weights.set(t, (weights.get(t) ?? 0) + 1);
export function matchPassage(query: string, scope?: string[]) {
  const terms = tokens(query);
  const ranked = index
    .filter((p) => !scope || scope.includes(p.entity))
    .map((p) => {
      let score = 0;
      for (const t of terms)
        if (p.terms.has(t))
          score +=
            Math.log(1 + index.length / (weights.get(t) ?? 1)) *
            (p.keys.has(t) ? 2 : 1);
      return { p, score };
    })
    .sort((a, b) => b.score - a.score);
  const first = ranked[0];
  return first &&
    first.score >= 4 &&
    (!ranked[1] || first.score > ranked[1].score * 1.12)
    ? first.p
    : undefined;
}
