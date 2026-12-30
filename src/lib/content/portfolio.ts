import { resume } from "./resume";
import { credentials } from "./credentials";
import { systems } from "./systems";
import { activity, lab } from "./practice";
import { milestones } from "./milestones";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().min(1),
  role: z.string(),
  location: z.string(),
  employer: z.string(),
  headline: z.tuple([z.string(), z.string()]),
  introduction: z.string(),
  about: z.string(),
  facts: z.array(z.object({ value: z.string(), label: z.string() })),
  github: z.url(),
  linkedin: z.url(),
  leetcode: z.url(),
  medium: z.url(),
  instagram: z.url().optional(),
  x: z.url().optional(),
});

const profile = profileSchema.parse({
  name: "Muhammed Rizin Azeez",
  role: "Full-stack engineer",
  location: "Kannur, Kerala",
  employer: "SRV Infotech",
  headline: ["Building systems.", "Making them work."],
  introduction:
    "I build and lead software for real-world operations — from public infrastructure to enterprise platforms.",
  about:
    "I'm a full-stack engineer and project lead based in Kannur, Kerala. Since joining SRV Infotech in 2023, I've built production web applications for government and enterprise organisations, from interfaces and APIs to integrations and deployment.",
  facts: [
    { value: "3+", label: "Years of experience" },
    { value: "4–7", label: "Developers in teams led" },
  ],
  github: "https://github.com/Muhammed-Rizin",
  linkedin: "https://www.linkedin.com/in/muhammed-rizin/",
  medium: "https://medium.com/@muhammed-rizin",
  leetcode: "https://leetcode.com/u/muhammed-rizin/",
});

export type Profile = z.infer<typeof profileSchema>;
export interface PortfolioSnapshot {
  readonly profile: Profile;
  readonly milestones: typeof milestones;
  readonly activity: typeof activity;
  readonly lab: typeof lab;
  readonly systems: typeof systems;
  readonly credentials: typeof credentials;
  readonly resume: {
    title: string;
    pdf: string;
    drive: string;
    download: string;
  };
}
export async function getPublishedPortfolio(): Promise<PortfolioSnapshot> {
  return {
    profile,
    milestones,
    activity,
    lab,
    systems,
    credentials,
    resume,
  } as const;
}
