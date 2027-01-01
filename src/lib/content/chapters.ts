export interface JourneyNode {
  id: string;
  title: string;
  desc: string;
  symbol?: "network" | "terminal" | "file";
  tech?: string[];
  children?: JourneyNode[];
  independent?: boolean;
}
export interface Chapter extends JourneyNode {
  date: string;
  related: string[];
  applied: string[];
  flow?: string[];
}
export const chapters: Chapter[] = [
  {
    id: "beginning",
    date: "Jan 2023",
    title: "The Beginning",
    desc: "Started self-directed full-stack learning at Brototype on 30 January 2023. Built foundations in JavaScript, backend development, SQL and problem solving.",
    tech: ["JavaScript", "Node.js", "MongoDB"],
    applied: ["Brototype", "Learning projects"],
    related: ["production"],
    children: [
      {
        id: "learning",
        title: "Learning projects",
        desc: "Practical full-stack experiments that connected frontend, backend and databases.",
        tech: ["JavaScript", "Node.js", "MongoDB"],
        children: [
          {
            id: "hufiko",
            title: "Hufiko",
            desc: "First full-stack e-commerce learning application.",
            tech: ["Node.js", "MongoDB"],
          },
          {
            id: "skilllearn",
            title: "SkillLearn",
            desc: "Mentor–student platform experiment with Angular, NestJS and real-time communication.",
            tech: ["Angular", "NestJS"],
          },
        ],
      },
    ],
  },
  {
    id: "production",
    date: "Nov 2023",
    title: "Building for Production",
    desc: "Joined SRV Infotech as a Full Stack Developer on 28 November 2023. Learned React and independently built the first internal CRM, moving from experimentation to real production software.",
    tech: ["React", "Node.js", "Express", "MongoDB"],
    applied: ["SRV Internal CRM"],
    related: ["ownership"],
  },
  {
    id: "transactions",
    date: "2024",
    title: "Transactional Systems",
    desc: "Engineered financial workflows, transaction tracking and secure payment verification across business-critical applications.",
    tech: ["Razorpay", "Node.js", "MongoDB"],
    applied: ["ASAP CSP", "CareerLink", "Medcity"],
    related: ["ownership", "distributed"],
  },
  {
    id: "ownership",
    date: "2024–25",
    title: "Architecture & Ownership",
    symbol: "network",
    desc: "Progressed into technical leadership, designing systems, data models and complex operational workflows while coordinating engineering teams.",
    tech: ["React", "Node.js", "MongoDB", "TypeScript"],
    applied: ["CareerLink", "Medcity", "SmotPro"],
    related: ["transactions", "distributed"],
  },
  {
    id: "infrastructure",
    date: "2025–26",
    title: "Beyond Application Code",
    desc: "Expanded engineering responsibilities into production deployments, institution-managed infrastructure, server maintenance and automation.",
    tech: ["AWS", "Nginx", "Git"],
    applied: ["KSEB PM E-Drive", "KIAL Cargo"],
    related: ["distributed", "agentic"],
    children: [
      {
        id: "cloud",
        title: "Cloud & automation",
        desc: "Deployment and operational responsibilities beyond feature development.",
        tech: ["AWS", "Nginx", "Git"],
        children: [
          {
            id: "tooling",
            title: "Infrastructure tooling",
            desc: "Linux server management, reverse proxy configuration and runtime management.",
            tech: ["Ubuntu", "Nginx", "PM2"],
          },
          {
            id: "deploy",
            title: "Deployment automation",
            desc: "Git-based release workflows, application deployment and production support.",
            tech: ["Git", "AWS"],
          },
        ],
        symbol: "terminal",
      },
    ],
  },
  {
    id: "agentic",
    date: "Early 2026",
    title: "The Agentic Era",
    desc: "Began using coding agents as part of a human-directed engineering workflow: requirements, planning, implementation, review and verification.",
    tech: ["Cursor", "Codex", "MCP"],
    applied: ["AI-assisted development"],
    related: ["frontier"],
    children: [
      {
        id: "agents",
        title: "Agentic development",
        desc: "Explore agent-assisted planning, code review, refactoring and implementation.",
        tech: ["OpenAI", "Git"],
        children: [
          {
            id: "cursor",
            title: "Cursor",
            desc: "Agent-assisted professional development and repository workflows.",
            tech: ["Cursor"],
          },
          {
            id: "codex",
            title: "Codex",
            desc: "Repository-level planning, implementation and verification.",
            tech: ["Codex"],
          },
          {
            id: "claude",
            title: "Claude Code",
            desc: "Experience with agent-assisted engineering.",
            tech: ["Claude"],
          },
        ],
        symbol: "terminal",
      },
      {
        id: "context",
        title: "Context engineering",
        desc: "Structured project context, skills and reusable instructions to guide agents.",
        tech: ["MCP"],
        children: [
          {
            id: "mcp",
            title: "MCP",
            desc: "Structured connections between assistants and supporting tools.",
            tech: ["MCP"],
          },
          {
            id: "skills",
            title: "Agent skills",
            desc: "Reusable behaviours, project conventions and task instructions.",
          },
          {
            id: "instructions",
            title: "Reusable agent instructions",
            desc: "Repository-level conventions, reusable guidance and repeatable review processes.",
            symbol: "file",
          },
        ],
      },
    ],
    flow: [
      "Requirements",
      "Planning",
      "Implementation",
      "Review",
      "Verification",
    ],
  },
  {
    id: "distributed",
    date: "2026",
    title: "Enterprise & Distributed Systems",
    desc: "Led enterprise system design and phased infrastructure delivery, including a Docker-based microservices architecture for VCMS with PostgreSQL.",
    tech: ["Docker", "PostgreSQL", "React", "Node.js"],
    applied: ["KIAL Cargo", "KSEB TSM", "VCMS (ongoing)"],
    related: ["ownership", "infrastructure", "frontier"],
    children: [
      {
        id: "ml",
        title: "Independent ML exploration",
        desc: "Explored data-driven prediction independently of client engineering work.",
        tech: ["Python"],
        children: [
          {
            id: "learning-ml",
            title: "Machine learning",
            desc: "Independent exploration of data preparation and supervised predictive modelling.",
            tech: ["Python"],
            children: [
              {
                id: "land",
                title: "Land Value Predictor",
                desc: "An independent land-value prediction project exploring machine learning. The precise implementation and model details are pending verification.",
                tech: ["Python"],
                children: [
                  {
                    id: "prep",
                    title: "Data preparation",
                    desc: "Explored data preparation for land-value prediction.",
                    tech: ["Python"],
                  },
                  {
                    id: "model",
                    title: "Predictive modelling",
                    desc: "Explored predictive modelling for land valuation; model and deployment details are pending verification.",
                    tech: ["Python"],
                  },
                ],
              },
            ],
          },
        ],
        independent: true,
      },
    ],
  },
  {
    id: "frontier",
    date: "2026–Present",
    title: "Beyond the Prompt",
    desc: "Configured Sulaiman, a personal OpenClaw orchestration ecosystem with a central assistant and seven specialists, connected tools and approval-based workflows.",
    tech: ["OpenClaw", "OpenRouter", "MCP", "Telegram", "Discord"],
    applied: ["Sulaiman", "OpenClaw"],
    related: ["agentic", "distributed"],
    children: [
      {
        id: "sulaiman",
        title: "Sulaiman / OpenClaw",
        desc: "Personal multi-agent orchestration built on OpenClaw; not a model or platform authored from scratch.",
        tech: ["OpenClaw", "OpenRouter", "MCP"],
        children: [
          {
            id: "multi",
            title: "Multi-agent systems",
            desc: "Central task routing across seven specialist agents.",
          },
          {
            id: "persistent",
            title: "Persistent context",
            desc: "Domain workspaces, durable notes and context management.",
          },
          {
            id: "connected",
            title: "Connected automation",
            desc: "Approval-based workflows and connected assistant interfaces.",
            tech: ["Telegram", "Discord"],
            children: [
              {
                id: "telegram",
                title: "Telegram",
                desc: "Central assistant interface.",
                tech: ["Telegram"],
              },
              {
                id: "discord",
                title: "Discord",
                desc: "Specialist workspace channels.",
                tech: ["Discord"],
              },
            ],
          },
        ],
      },
    ],
  },
];
export const connections = [
  ["agents", "sulaiman"],
  ["context", "persistent"],
  ["mcp", "sulaiman"],
  ["skills", "sulaiman"],
  ["cloud", "connected"],
  ["ownership", "multi"],
  ["infrastructure", "distributed"],
] as const;
