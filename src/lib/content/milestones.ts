import type { TechId } from "@/components/home/Icon";
export interface Milestone {
  year: string;
  title: string;
  description: string;
  icon: string;
  tech: readonly TechId[];
  role?: string;
  status?: "Ongoing";
}
export const milestones: readonly Milestone[] = [
  {
    year: "Jan 2023",
    title: "Brototype",
    description:
      "Studied full-stack programming, SQL, data structures and algorithms through self-directed learning. Built Hufiko and SkillLearn as early personal projects.",
    icon: "/projects/brototype/icon.svg",
    tech: [],
    role: "Engineering learner",
  },
  {
    year: "Nov 2023",
    title: "SRV Infotech",
    description:
      "Joined on 28 November, moved from Angular to React and independently built internal HRMS, CRM and project management functionality.",
    icon: "/projects/srv/icon.png",
    tech: ["react", "node", "mongo"],
    role: "Full-Stack Developer",
  },
  {
    year: "Jan 2024",
    title: "ASAP CSP",
    description:
      "Built finance modules and integrated Razorpay for audit-safe payments on a platform handling 23,000+ annual leads and ₹70M+ in transactions.",
    icon: "/projects/csp/icon.png",
    tech: ["react", "node", "mongo", "aws"],
    role: "Full-Stack Developer",
  },
  {
    year: "Jul 2024",
    title: "ASAP SDA",
    description: "Worked on ASAP SDA, a separate project from ASAP CareerLink.",
    icon: "/projects/csp/icon.png",
    tech: [],
  },
  {
    year: "Sep 2024",
    title: "Medcity",
    description:
      "Led admissions and placement workflows, CRM automation, payment integration and lead management.",
    icon: "/projects/medcity/icon.png",
    tech: ["react", "node", "mongo"],
    role: "Project Lead",
  },
  {
    year: "Feb 2025",
    title: "SmotPro",
    description:
      "Led a multi-division CRM covering lead automation, external integrations and payment workflows.",
    icon: "/projects/smotpro/icon.png",
    tech: ["react", "node", "mongo"],
    role: "Project Lead",
  },
  {
    year: "Nov 2025",
    title: "KSEB PM E-Drive",
    description:
      "Led EV registration, subsidy and charging infrastructure management with multi-level verification.",
    icon: "/projects/kseb/wordmark.webp",
    tech: ["react", "node", "mongo"],
    role: "Project Lead",
  },
  {
    year: "May 2026",
    title: "KIAL Cargo",
    description:
      "Led five role-based airport cargo portals covering booking, airline approvals and finance.",
    icon: "/projects/cargo/icon.png",
    tech: ["react", "node", "mongo"],
    role: "Project Lead",
  },
  {
    year: "Aug 2026",
    title: "KSEB TSM",
    description:
      "Leading transmission substation management across assets, equipment and operational workflows.",
    icon: "/projects/kseb/wordmark.webp",
    tech: ["react", "node", "mongo"],
    role: "Project Lead",
    status: "Ongoing",
  },
  {
    year: "Sep 2026",
    title: "Kerala Vigilance VCMS",
    description:
      "Leading development of a microservices-based Case and Enquiry Management System using MERN and Docker.",
    icon: "/projects/vcms/icon.png",
    tech: ["react", "node", "express", "mongo", "docker"],
    role: "Project Lead",
    status: "Ongoing",
  },
];
