export interface ProjectFact {
  id: string;
  title: string;
  aliases: string[];
  text: string;
  contribution: string;
  metric: string;
  ml: string;
  role: string;
  stack: string;
}
export const projects: ProjectFact[] = [
  {
    id: "cargo",
    title: "KIAL Cargo CMS",
    aliases: ["kial", "airport", "air waybill", "awb", "cargo"],
    text: "Digitizes airport cargo booking, airline approvals, tracking and agent billing across five role-based web and mobile portals.",
    contribution:
      "Easebuzz supports agent pre-deposit recharge. Rizin designed cargo and finance workflows, led delivery and personally deployed the platform on AWS EC2.",
    metric:
      "Historical résumé snapshot: Five role-based portals in the résumé snapshot.",
    ml: "കണ്ണൂർ വിമാനത്താവളത്തിലെ ചരക്ക് ബുക്കിങ്, ട്രാക്കിങ്, ബില്ലിങ് എന്നിവ ഡിജിറ്റലാക്കിയ പദ്ധതിയാണ് KIAL Cargo. റിസിൻ ടീമിനെ നയിക്കുകയും AWS വിന്യാസം കൈകാര്യം ചെയ്യുകയും ചെയ്തു.",
    role: "Project Lead and Full Stack Developer",
    stack: "React, Node.js, Express and MongoDB.",
  },
  {
    id: "ev",
    title: "KSEB PM E-Drive",
    aliases: ["kseb ev", "pmedrive", "ev subsidy", "charging stations"],
    text: "EV companies submit charging infrastructure and subsidy applications for three levels of verification.",
    contribution:
      "Rizin designed verification stages and bulk imports, integrated SMS and email gateways and deployed on KSEB-managed on-premise infrastructure.",
    metric: "",
    ml: "ചാർജിങ് സ്റ്റേഷനുകളും സബ്‌സിഡി അപേക്ഷകളും കൈകാര്യം ചെയ്യുന്ന സംവിധാനമാണിത്. മൂന്ന് തലത്തിലുള്ള പരിശോധനയും KSEBയുടെ സ്വന്തം അടിസ്ഥാനസൗകര്യത്തിലെ വിന്യാസവും റിസിൻ കൈകാര്യം ചെയ്തു.",
    role: "Project Lead and Full Stack Developer",
    stack: "React, Node.js, Express and MongoDB.",
  },
  {
    id: "tsm",
    title: "KSEB TSM",
    aliases: ["substation", "substations", "transmission"],
    text: "Ongoing phased delivery for transmission substation assets, maintenance and reporting.",
    contribution:
      "Rizin leads phase planning, MERN development, jurisdiction-based access, MongoDB aggregation, UAT and deployment coordination.",
    metric: "",
    ml: "സബ്‌സ്റ്റേഷനുകളിലെ ആസ്തികൾ, പരിപാലനം, റിപ്പോർട്ടുകൾ എന്നിവയ്ക്കുള്ള MERN പദ്ധതി ഘട്ടംഘട്ടമായി നടപ്പാക്കുന്നു.",
    role: "Project Lead and Full Stack Developer",
    stack: "React, Node.js, Express and MongoDB.",
  },
  {
    id: "vcms",
    title: "Kerala Vigilance VCMS",
    aliases: ["vcems", "vigilance", "fir", "investigation", "microservices"],
    text: "Ongoing system for post-FIR investigation, General Diary entries and documents.",
    contribution:
      "As Project Lead, Rizin designs service boundaries, access controls and workflows, coordinates delivery and reviews implementation. His direct coding role is smaller here.",
    metric: "",
    ml: "എഫ്‌ഐആർ രജിസ്റ്റർ ചെയ്ത ശേഷമുള്ള അന്വേഷണവും ജനറൽ ഡയറിയും കൈകാര്യം ചെയ്യുന്ന പദ്ധതിയാണിത്. റിസിൻ സിസ്റ്റം ഡിസൈനും ടീമിന്റെ പ്രവർത്തനവും നയിക്കുന്നു. React, API gateway, Docker മൈക്രോസർവീസുകൾ, PostgreSQL എന്നിവയാണ് ആർക്കിടെക്ചർ.",
    role: "Project Lead",
    stack:
      "React → API gateway → Docker-based Node.js and Express microservices → PostgreSQL and document storage.",
  },
  {
    id: "career",
    title: "ASAP CareerLink",
    aliases: [
      "asap sda",
      "asap sd",
      "sda",
      "careerlink",
      "asap career link",
      "ktu",
      "internships",
    ],
    text: "Connects candidates, colleges and employers for jobs, internships and job fairs.",
    contribution:
      "Rizin designed candidate search and institution workflows, integrated Razorpay and deployed on government infrastructure.",
    metric:
      "Historical résumé snapshot: 14,000+ candidates across 125+ colleges.",
    ml: "തൊഴിലിനും ഇന്റേൺഷിപ്പുകൾക്കുമായി വിദ്യാർത്ഥികളെയും കോളേജുകളെയും സ്ഥാപനങ്ങളെയും ബന്ധിപ്പിക്കുന്നു. റിസിൻ തിരയൽ സംവിധാനവും Razorpay ഇന്റഗ്രേഷനും സർക്കാർ അടിസ്ഥാനസൗകര്യത്തിലെ വിന്യാസവും കൈകാര്യം ചെയ്തു.",
    role: "Project Lead and Full Stack Developer",
    stack: "React, Node.js, Express and MongoDB.",
  },
  {
    id: "csp",
    title: "ASAP CSP",
    aliases: ["csp", "asap learning"],
    text: "Supports course enquiries, candidate administration and financial operations for ASAP Kerala.",
    contribution:
      "As a Full Stack Developer on his second professional project, Rizin implemented finance modules, Razorpay payment verification, APIs and reporting.",
    metric:
      "Historical résumé snapshot: 23,000+ leads annually and ₹7 crore+ in payment transactions.",
    ml: "ASAP കേരളയിലെ പഠിതാക്കൾ, കോഴ്‌സ് അന്വേഷണങ്ങൾ, സാമ്പത്തിക ഇടപാടുകൾ എന്നിവയ്ക്കുള്ള സംവിധാനത്തിൽ റിസിൻ Razorpay പേയ്‌മെന്റുകളും ധനകാര്യ മൊഡ്യൂളുകളും വികസിപ്പിച്ചു.",
    role: "Full Stack Developer",
    stack: "React, Node.js, Express and MongoDB.",
  },
  {
    id: "medcity",
    title: "Medcity International Academy",
    aliases: ["medcity", "medcity crm", "study abroad"],
    text: "Multi-branch CRM for admissions, counselling, overseas study and documentation.",
    contribution:
      "Rizin led system design and development, integrated Meta Leads webhooks, Razorpay and Urban Chat, and managed production hosting.",
    metric:
      "Historical résumé snapshot: 25,000+ annual leads, ₹8 crore+ payment value and a reported 40% reduction in manual documentation time.",
    ml: "അഡ്മിഷനും വിദേശപഠനവുമായി ബന്ധപ്പെട്ട അന്വേഷണങ്ങളും രേഖകളും കൈകാര്യം ചെയ്യുന്ന CRM. റിസിൻ വികസനം നയിക്കുകയും ഹോസ്റ്റിങ്ങും ഇന്റഗ്രേഷനുകളും കൈകാര്യം ചെയ്യുകയും ചെയ്തു.",
    role: "Project Lead and Full Stack Developer",
    stack: "React, Node.js, Express and MongoDB.",
  },
  {
    id: "smotpro",
    title: "SmotPro",
    aliases: ["smot pro", "travel crm"],
    text: "Multi-division CRM for travel services, passports, sales and documentation.",
    contribution:
      "Rizin led full-stack delivery and integrated PayU multi-currency payments, JustDial, TripCrafter, IVR, Meta leads, TalkTo and WATI/WhatsApp.",
    metric: "Historical résumé snapshot: 500+ leads per week.",
    ml: "യാത്രാസേവനങ്ങൾക്കും രേഖകൾക്കുമായുള്ള CRM. റിസിൻ വികസനം നയിക്കുകയും PayU ഉൾപ്പെടെയുള്ള സേവനങ്ങൾ സംയോജിപ്പിക്കുകയും ചെയ്തു.",
    role: "Project Lead and Full Stack Developer",
    stack: "React, Node.js, Express and MongoDB.",
  },
  {
    id: "srv",
    title: "SRV Internal CRM",
    aliases: ["internal crm", "srv operations", "hrms", "socket io", "worklog"],
    text: "His first professional project brought employee, lead, task and activity tracking into one internal application.",
    contribution:
      "After joining SRV and learning React, Rizin independently developed the CRM with MERN and Socket.IO, including cross-tab activity tracking.",
    metric: "",
    ml: "SRVയിൽ ചേർന്ന് React പഠിച്ച ശേഷം റിസിൻ സ്വതന്ത്രമായി വികസിപ്പിച്ച ആദ്യ പ്രൊഫഷണൽ പദ്ധതിയാണ് ജീവനക്കാരുടെയും ജോലികളുടെയും പ്രവർത്തനങ്ങൾ കൈകാര്യം ചെയ്യുന്ന ഈ CRM.",
    role: "Full Stack Developer",
    stack: "React, Node.js, Express and MongoDB.",
  },
];
export const topics = [
  {
    id: "tools",
    title: "Development tools",
    aliases: [
      "tools",
      "cursor",
      "codex",
      "antigravity",
      "claude code",
      "postman",
      "compass",
      "ai assisted",
    ],
    text: "Rizin uses Git, GitHub, VS Code, Postman and MongoDB Compass. Cursor and Codex assist with planning, coding and review. He also has experience with Antigravity and Claude Code. Rizin owns requirements, architecture, verification and deployment decisions.",
    ml: "Git, GitHub, VS Code, Postman, MongoDB Compass എന്നിവയാണ് റിസിൻ ഉപയോഗിക്കുന്ന ഉപകരണങ്ങൾ. Cursor, Codex എന്നിവ കോഡിങ്ങിനും റിവ്യൂവിനും സഹായിക്കുന്നു. അന്തിമ പരിശോധനയും തീരുമാനങ്ങളും റിസിൻ കൈകാര്യം ചെയ്യുന്നു.",
    section: "about",
  },
  {
    id: "education",
    title: "Education",
    aliases: [
      "degree",
      "education",
      "bca",
      "manipal",
      "college degree",
      "brototype",
    ],
    text: "Rizin began self-directed full-stack training at Brototype on 30 January 2023. He enrolled in the online BCA at Manipal University Jaipur in 2024 and was in semester five in December 2026.",
    ml: "റിസിൻ 2023 ജനുവരി 30ന് ബ്രോട്ടോടൈപ്പിൽ പരിശീലനം ആരംഭിച്ചു. 2024ൽ മണിപ്പാൽ യൂണിവേഴ്സിറ്റി ജയ്പൂരിൽ ഓൺലൈൻ BCAയ്ക്ക് ചേർന്നു. 2026 ഡിസംബറിൽ അഞ്ചാം സെമസ്റ്ററിലായിരുന്നു.",
    section: "journey",
  },
  {
    id: "sulaiman",
    title: "Sulaiman",
    aliases: [
      "openclaw",
      "സുലൈമാൻ",
      "orchestrator",
      "agents",
      "forge",
      "radar",
      "mono",
    ],
    text: "Sulaiman is Rizin’s personal, local-first OpenClaw setup. The December 2026 configuration had one coordinator and seven specialists: Career, Jobs, Entertainment, Finance (Mono), Research, Radar and Forge. Telegram and Discord connect to separate workspaces. OpenRouter handles model fallback and MCP tools support job and media tracking. Rizin verifies results and approves external actions.",
    ml: "OpenClaw ഉപയോഗിച്ച് റിസിൻ ഒരുക്കിയ വ്യക്തിഗത AI സംവിധാനമാണ് സുലൈമാൻ. 2026 ഡിസംബറിലെ ക്രമീകരണത്തിൽ ഒരു ഏകോപകനും ഏഴ് സ്പെഷ്യലിസ്റ്റുകളും ഉണ്ടായിരുന്നു. Telegram, Discord, OpenRouter, MCP എന്നിവ ഉപയോഗിക്കുന്നു. ബാഹ്യ പ്രവർത്തനങ്ങൾക്ക് റിസിന്റെ അനുമതി വേണം.",
    section: "lab",
  },
  {
    id: "land",
    title: "Land Value Predictor",
    aliases: ["land price", "land value", "random forest", "machine learning"],
    text: "This independent Kannur prototype estimates land value with a Random Forest, Pandas, scikit-learn and FastAPI. Training used synthetic land and amenity data with an 80/20 split. Its evaluation describes that dataset, not verified market transactions.",
    ml: "കണ്ണൂരിലെ ഭൂമിയുടെ വില കണക്കാക്കാനുള്ള വ്യക്തിഗത പരീക്ഷണമാണ് ഇത്. കൃത്രിമ ഡാറ്റയിൽ Random Forest പരിശീലിപ്പിച്ച് FastAPI വഴി ഫലം നൽകുന്നു.",
    section: "lab",
  },
  {
    id: "personal",
    title: "Independent projects",
    aliases: [
      "independent",
      "personal projects",
      "side projects",
      "hufiko",
      "skilllearn",
      "link vault",
      "broadcast hls",
      "payment gateway experiment",
      "desktop apps",
      "mobile apps",
      "ask rizin",
      "portfolio website",
    ],
    text: "His independent work includes the Kannur Land Value Predictor and Sulaiman, his OpenClaw orchestrator. Hufiko was a learning-stage e-commerce app and SkillLearn a mentor/student platform. Link Vault organizes saved links. Broadcast HLS explores media delivery and Payment Gateway explores payment flows. Other experiments include Electron desktop apps and Flutter, Dart and Kotlin mobile apps. Rizin also built this Next.js portfolio and its Cloudflare Workers AI assistant.",
    ml: "ഹുഫിക്കോയും സ്കിൽലേണും പഠനകാലത്തെ പ്രോജക്ടുകളാണ്. Link Vault, Broadcast HLS, Land Value Predictor, സുലൈമാൻ, ഈ പോർട്ട്ഫോളിയോ എന്നിവ റിസിന്റെ വ്യക്തിഗത പ്രവർത്തനങ്ങളിൽ ഉൾപ്പെടുന്നു.",
    section: "lab",
  },
  {
    id: "learning",
    title: "Learning and personal technology",
    aliases: [
      "angular",
      "learning technologies",
      "ngrx",
      "nestjs",
      "firebase",
      "redis",
      "supabase",
      "clerk",
      "three js",
      "flutter",
      "kotlin",
    ],
    text: "Angular, NgRx and NestJS belong to his learning history. Firebase and Redis were experiments, Supabase and Clerk were personal integrations. GSAP and Three.js were used in personal web work. React became his primary production frontend at SRV.",
    ml: "Angular, NgRx, NestJS എന്നിവ പഠനകാലത്ത് ഉപയോഗിച്ചു. Firebase, Redis എന്നിവ പരീക്ഷണങ്ങൾക്കായിരുന്നു. SRVയിൽ React ആണ് പ്രധാന പ്രൊഡക്ഷൻ ഫ്രണ്ട്എൻഡ്.",
    section: "journey",
  },
  {
    id: "hosting",
    title: "Hosting and deployment",
    aliases: [
      "hosting",
      "devops",
      "deployed",
      "deployment",
      "cloud",
      "infrastructure",
      "ec2",
      "nginx",
      "pm2",
    ],
    text: "Rizin personally deployed KIAL Cargo on AWS EC2 and handled Medcity hosting. PM E-Drive and CareerLink use institution-managed infrastructure. His experience includes Ubuntu, Nginx, PM2, CI/CD, UAT, database recovery and production releases. Oracle Cloud was personal exploration.",
    ml: "KIAL Cargo AWS EC2ൽ വിന്യസിച്ചതും Medcityയുടെ ഹോസ്റ്റിങ്ങും റിസിൻ കൈകാര്യം ചെയ്തു. PM E-Drive, CareerLink എന്നിവ സ്ഥാപനത്തിന്റെ അടിസ്ഥാനസൗകര്യത്തിലാണ്.",
    section: "atlas",
  },
  {
    id: "leadership",
    title: "Technical leadership",
    aliases: [
      "leadership",
      "responsibilities",
      "team",
      "project management",
      "teams",
      "mentoring",
    ],
    text: "At SRV Infotech, Rizin leads teams of four to seven. He clarifies requirements, designs systems and data models, estimates phases, allocates tasks, reviews code and coordinates QA, UAT and deployment. Hands-on coding varies by project.",
    ml: "SRV Infotechൽ നാലു മുതൽ ഏഴു പേരുള്ള ടീമുകളെ റിസിൻ നയിക്കുന്നു. ആവശ്യകതകൾ, സിസ്റ്റം ഡിസൈൻ, കോഡ് റിവ്യൂ, പരിശോധന, വിന്യാസം എന്നിവയിൽ പങ്കുണ്ട്.",
    section: "about",
  },
  {
    id: "database",
    title: "Database engineering",
    aliases: [
      "mongodb",
      "mongoose",
      "database optimization",
      "indexing",
      "aggregation",
      "mysql",
      "postgresql",
    ],
    text: "MongoDB is Rizin’s strongest production database. His work covers schema design, indexes, aggregation, search, pagination, bulk operations and backup and recovery. He has production SQL experience with MySQL and PostgreSQL. VCMS uses PostgreSQL.",
    ml: "റിസിന്റെ പ്രധാന പ്രൊഡക്ഷൻ ഡാറ്റാബേസ് MongoDB ആണ്. ഇൻഡെക്സിങ്, അഗ്രിഗേഷൻ, തിരയൽ, ബാക്കപ്പ് എന്നിവയിൽ അനുഭവമുണ്ട്. VCMSൽ PostgreSQL ഉപയോഗിക്കുന്നു.",
    section: "atlas",
  },
];
