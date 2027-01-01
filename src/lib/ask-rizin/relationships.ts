import type { Entry } from "./types";
const relationships: readonly [RegExp, readonly string[]][] = [
  [/razorpay/, ["csp", "career", "medcity"]],
  [/aws|ec2|easebuzz/, ["cargo"]],
  [/on prem|government infrastructure/, ["ev", "career"]],
  [/payu|justdial|tripcrafter|tawk to|wati/, ["smotpro"]],
  [/urban chat/, ["medcity"]],
  [/meta leads|meta graph/, ["smotpro", "medcity"]],
  [/postgres|docker|microservice|api gateway/, ["vcms"]],
  [/socket io/, ["srv"]],
  [/sms|email gateway/, ["ev"]],
  [
    /mongodb|mern/,
    ["cargo", "ev", "tsm", "career", "csp", "medcity", "smotpro", "srv"],
  ],
  [
    /payments?|gateway integration/,
    ["cargo", "csp", "career", "medcity", "smotpro"],
  ],
  [
    /react|express|node js/,
    [
      "cargo",
      "ev",
      "tsm",
      "vcms",
      "career",
      "csp",
      "medcity",
      "smotpro",
      "srv",
    ],
  ],
];
export function relatedProjects(q: string, projects: Entry[]) {
  if (
    !/which (client|system|platform|project)|what projects|what systems|where (has|did|was|is)|projects (using|with|use)|projects.*built with/.test(
      q,
    )
  )
    return [];
  const matches = relationships.filter(([pattern]) => pattern.test(q));
  if (!matches.length) return [];
  // Specific service names take precedence over umbrella terms such as payments.
  const [, ids] = matches[0];
  return projects.filter((p) => ids.includes(p.id));
}
