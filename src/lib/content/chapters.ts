export interface JourneyNode {
  id: string;
  title: string;
  desc: string;
  symbol?: "network" | "terminal" | "file";
  tech?: string[];
  preview?: string[];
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
    desc: "I started self-directed full-stack learning at Brototype on 30 January 2023. I used JavaScript to practise problem solving and learned how backend code works with MongoDB and SQL databases.",
    tech: ["JavaScript", "Node.js", "MongoDB"],
    applied: ["Hufiko", "SkillLearn"],
    related: ["production"],
    children: [
      {
        id: "learning",
        preview: ["Node.js", "Angular", "MongoDB"],
        title: "Learning projects",
        desc: "I built full-stack applications to learn how a request travels from the interface through the server to the database.",
        tech: ["JavaScript", "Node.js", "MongoDB"],
        children: [
          {
            id: "hufiko",
            title: "Hufiko",
            desc: "I built my first full-stack e-commerce application with Node.js and MongoDB.",
            tech: ["Node.js", "MongoDB"],
          },
          {
            id: "skilllearn",
            title: "SkillLearn",
            desc: "I experimented with real-time communication between mentors and students using Angular and NestJS.",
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
    desc: "I joined SRV Infotech on 28 November 2023 and built the first internal CRM. My role grew to include deploying client applications on AWS, configuring Nginx and running services in Docker containers.",
    tech: [
      "React",
      "TypeScript",
      "Node.js",
      "Express",
      "MongoDB",
      "PostgreSQL",
      "Git",
      "Docker",
      "AWS",
      "Ubuntu",
      "Nginx",
      "PM2",
    ],
    applied: ["KIAL", "KSEB", "Vigilance", "ASAP", "Medcity", "SmotPro"],
    related: ["ownership"],
  },
  {
    id: "transactions",
    date: "2024",
    title: "Transactional Systems",
    desc: "I verified payments with Razorpay, integrated PayU for multi-currency payments on SmotPro and used Easebuzz so KIAL Cargo agents could top up their accounts.",
    tech: ["Razorpay", "PayU", "Easebuzz", "MyFatoorah", "Node.js", "MongoDB"],
    applied: ["ASAP CSP", "CareerLink", "Medcity", "SmotPro", "KIAL Cargo"],
    related: ["ownership", "distributed"],
  },
  {
    id: "ownership",
    date: "2024–25",
    title: "Architecture & Ownership",
    symbol: "network",
    desc: "I took responsibility for system design and coordinated the engineers implementing it. I mapped operational workflows to data models and application behaviour.",
    tech: ["React", "Node.js", "MongoDB", "TypeScript"],
    applied: [
      "CareerLink",
      "Medcity",
      "SmotPro",
      "KSEB PM E-Drive",
      "KSEB TSM",
      "KIAL Cargo",
    ],
    related: ["transactions", "distributed"],
  },
  {
    id: "infrastructure",
    date: "2025–26",
    title: "Beyond Application Code",
    desc: "I took on production releases and server maintenance for applications running on institution-managed infrastructure. I also worked on infrastructure automation.",
    tech: ["AWS", "Nginx", "Git"],
    applied: ["KSEB PM E-Drive", "KIAL Cargo"],
    related: ["distributed", "agentic"],
    children: [
      {
        id: "cloud",
        preview: ["AWS", "Ubuntu", "Git"],
        title: "Cloud & automation",
        desc: "I worked on both sides of a release, preparing the application for deployment and maintaining the servers that ran it.",
        tech: ["AWS", "Nginx", "Git"],
        children: [
          {
            id: "tooling",
            title: "Infrastructure tooling",
            desc: "I managed Ubuntu servers, configured Nginx as a reverse proxy and used PM2 to manage application processes.",
            tech: ["Ubuntu", "Nginx", "PM2"],
          },
          {
            id: "deploy",
            title: "Deployment automation",
            desc: "I used Git to manage releases, deployed applications and supported them in production.",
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
    desc: "I began directing coding agents across the development cycle. I defined requirements, reviewed implementation plans and checked the resulting changes.",
    tech: ["Cursor", "Codex", "MCP"],
    applied: ["AI-assisted development"],
    related: ["frontier"],
    children: [
      {
        id: "agents",
        preview: ["Cursor", "Codex", "Claude"],
        title: "Agentic development",
        desc: "I used coding agents to plan and implement changes, refactor code and review the results.",
        tech: ["OpenAI", "Git"],
        children: [
          {
            id: "cursor",
            title: "Cursor",
            desc: "I used Cursor to make changes in the repositories I worked on professionally.",
            tech: ["Cursor"],
          },
          {
            id: "codex",
            title: "Codex",
            desc: "I used Codex to plan changes across a repository, implement them and check the result.",
            tech: ["Codex"],
          },
          {
            id: "claude",
            title: "Claude Code",
            desc: "I tried Claude Code as a coding assistant during development.",
            tech: ["Claude"],
          },
        ],
        symbol: "terminal",
      },
      {
        id: "context",
        title: "Context engineering",
        desc: "I organised project conventions into reusable instructions and skills so agents could follow the same guidance across tasks.",
        tech: ["MCP"],
        children: [
          {
            id: "mcp",
            title: "MCP",
            desc: "I used MCP to connect assistants to the tools they needed for a task.",
            tech: ["MCP"],
          },
          {
            id: "skills",
            title: "Agent skills",
            desc: "I packaged recurring task instructions and project conventions into skills I could reuse.",
          },
          {
            id: "instructions",
            title: "Reusable agent instructions",
            desc: "I documented repository conventions and review steps so agents could repeat the same checks across changes.",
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
    desc: "I led system design and phased infrastructure delivery. For VCMS, I designed a microservices architecture using Docker and PostgreSQL.",
    tech: ["Docker", "PostgreSQL", "React", "Node.js"],
    applied: ["KIAL Cargo", "KSEB TSM", "VCMS"],
    related: ["ownership", "infrastructure", "frontier"],
    children: [
      {
        id: "ml",
        title: "Independent ML exploration",
        desc: "Outside client work, I used Python to explore how data could inform land valuations.",
        tech: ["Python"],
        children: [
          {
            id: "learning-ml",
            title: "Machine learning",
            desc: "I studied how preparing data and supervised modelling fit together in a prediction task.",
            tech: ["Python"],
            children: [
              {
                id: "land",
                title: "Land Value Predictor",
                desc: "I explored whether a supervised model could estimate land value from prepared data in a personal Python project.",
                tech: ["Python"],
                children: [
                  {
                    id: "prep",
                    title: "Data preparation",
                    desc: "I worked on preparing land valuation data as input for a prediction model.",
                    tech: ["Python"],
                  },
                  {
                    id: "model",
                    title: "Predictive modelling",
                    desc: "I explored how supervised learning could be used to estimate land value.",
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
    desc: "I configured Sulaiman on OpenClaw. A central assistant routes tasks to seven specialists, with connected tools and approval steps for actions.",
    tech: ["OpenClaw", "OpenRouter", "MCP", "Telegram", "Discord"],
    applied: ["Sulaiman", "OpenClaw"],
    related: ["agentic", "distributed"],
    children: [
      {
        id: "sulaiman",
        preview: ["OpenClaw", "Telegram", "Discord"],
        title: "Sulaiman / OpenClaw",
        desc: "I used OpenClaw to coordinate specialist agents, keep their workspaces separate and connect them to a central assistant.",
        tech: ["OpenClaw", "OpenRouter", "MCP"],
        children: [
          {
            id: "multi",
            title: "Multi-agent systems",
            desc: "I configured the central assistant to route tasks to one of seven specialists according to the work involved.",
          },
          {
            id: "persistent",
            title: "Persistent context",
            desc: "I organised workspaces by domain and kept durable notes so agents could pick up context across tasks.",
          },
          {
            id: "connected",
            title: "Connected automation",
            desc: "I used Telegram for the central assistant and Discord for specialist channels, with approvals built into the workflow.",
            tech: ["Telegram", "Discord"],
            children: [
              {
                id: "telegram",
                title: "Telegram",
                desc: "I used Telegram to interact with the central assistant.",
                tech: ["Telegram"],
              },
              {
                id: "discord",
                title: "Discord",
                desc: "I used Discord channels to organise conversations by specialist workspace.",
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
  [
    "agents",
    "sulaiman",
    "Agent workflows extend into multi-agent orchestration",
  ],
  [
    "context",
    "persistent",
    "Context engineering informs persistent agent memory",
  ],
  ["mcp", "sulaiman", "MCP connects the assistant to external tools"],
  [
    "skills",
    "sulaiman",
    "Reusable skills guide the assistant\u2019s workflows",
  ],
  ["cloud", "connected", "Deployment automation supports connected services"],
  [
    "ownership",
    "multi",
    "System design extends to coordinating multiple agents",
  ],
  [
    "infrastructure",
    "distributed",
    "Cloud infrastructure supports distributed services",
  ],
  [
    "beginning",
    "production",
    "Learning projects led to production development",
  ],
  [
    "production",
    "ownership",
    "CRM ownership shaped later architecture decisions",
  ],
  [
    "transactions",
    "ownership",
    "Payment workflows required clear service boundaries",
  ],
  [
    "transactions",
    "distributed",
    "Transaction verification across service boundaries",
  ],
  ["ownership", "distributed", "System design across distributed services"],
  ["infrastructure", "agentic", "Automation for agent-assisted development"],
  ["agentic", "frontier", "From coding agents to personal orchestration"],
  [
    "distributed",
    "frontier",
    "Distributed coordination across autonomous agents",
  ],
] as const;
