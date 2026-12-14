// Public profile and project copy from max.simakoff.com and /resume/.
// Circuit layer labels explain the same projects in the Live Systems view.
export type ProjectKind = "hubclaw" | "dashboard" | "sat" | "polyglot" | "assembly" | "scheduler";
type SystemLayer = [label: string, description: string];

export type ProjectItem = {
  name: string;
  kind: ProjectKind;
  collection: "professional" | "campus";
  company: string;
  category: string;
  year: string;
  summary: string;
  details: string[];
  tags: string[];
  link?: { label: string; href: string };
  layers: [SystemLayer, SystemLayer, SystemLayer];
};

const projects: ProjectItem[] = [
  {
    name: "HubClaw",
    kind: "hubclaw",
    collection: "professional",
    company: "Tribe Capital",
    category: "AI research assistant",
    year: "2026",
    summary: "A research assistant for investor questions about companies and past conversations.",
    details: [
      "A team member can look up a relationship, revisit meeting notes, or prepare for a follow-up. Each answer includes citations the team can check."
    ],
    tags: ["Investment research", "Natural language search", "Source attribution"],
    layers: [
      ["Search", "Look up a relationship or revisit meeting notes."],
      ["HubClaw", "Ask about companies and past conversations."],
      ["Citations", "Check the sources behind each answer."]
    ]
  },
  {
    name: "LP Dashboard",
    kind: "dashboard",
    collection: "professional",
    company: "Tribe Capital",
    category: "Investor reporting",
    year: "2026",
    summary: "An internal dashboard connecting fund reporting with the people and portfolio companies behind it.",
    details: [
      "The team can review a limited partner’s relationship history alongside fund performance before an investor conversation."
    ],
    tags: ["Investor reporting", "Data visualization", "Portfolio analytics"],
    layers: [
      ["History", "Review a limited partner’s relationship history."],
      ["Dashboard", "Connect fund reporting with people and portfolio companies."],
      ["Funds", "Review fund performance before an investor conversation."]
    ]
  },
  {
    name: "SAT Prep Platform",
    kind: "sat",
    collection: "professional",
    company: "SmartStart Education",
    category: "Adaptive learning",
    year: "2026",
    summary: "An adaptive SAT preparation platform that connects student practice with progress analytics.",
    details: [
      "Developed under a SmartStart Education contract that began in July 2026, the platform supports adaptive testing and gives schools and programs a shared view of student progress."
    ],
    tags: ["Adaptive testing", "Analytics", "Full-stack development"],
    link: { label: "Visit platform", href: "https://sat.smartstarteducation.com/" },
    layers: [
      ["Practice", "Students work through SAT practice exercises."],
      ["SAT Prep", "The platform supports adaptive testing."],
      ["Analytics", "Schools and programs get a shared view of student progress."]
    ]
  },
  {
    name: "Polyglot",
    kind: "polyglot",
    collection: "campus",
    company: "HackUMass XII",
    category: "Developer tools",
    year: "2024",
    summary: "A browser-based tool for translating source code between programming languages.",
    details: [
      "Built with Ivan Matviichuk during a 36-hour hackathon. Developers paste code, choose a target language, and review the translated output in their browser."
    ],
    tags: ["JavaScript", "Python", "Code translation"],
    link: { label: "View on Devpost", href: "https://devpost.com/software/polyglot-q3lkfp" },
    layers: [
      ["Source", "Paste code in the browser."],
      ["Polyglot", "Choose a target programming language."],
      ["Output", "Review the translated code in the browser."]
    ]
  },
  {
    name: "Assembly Interpreter",
    kind: "assembly",
    collection: "campus",
    company: "UMass Amherst",
    category: "Systems programming",
    year: "2024",
    summary: "A C interpreter that executes x86-like instructions against simulated registers, memory, and a stack.",
    details: [
      "Implemented data movement, arithmetic, and comparison instructions. Tracking the program counter and validating memory accesses made each step of execution explicit."
    ],
    tags: ["C", "x86", "Memory management"],
    layers: [
      ["x86", "Run data movement, arithmetic, and comparison instructions."],
      ["Execution", "The program counter tracks each step of execution."],
      ["Memory", "The interpreter validates memory accesses and simulates a stack."]
    ]
  },
  {
    name: "Parallel Processing Simulator",
    kind: "scheduler",
    collection: "campus",
    company: "UMass Amherst",
    category: "Concurrent systems",
    year: "2024",
    summary: "A multi-core scheduling simulation that coordinates separate processes with pipes and signals.",
    details: [
      "Forked processes represent concurrent work. IPC and signals coordinate scheduling, synchronization, and shutdown."
    ],
    tags: ["C", "Unix processes", "IPC", "Scheduling"],
    layers: [
      ["Processes", "Forked processes represent concurrent work."],
      ["Scheduler", "The simulation schedules work across multiple cores."],
      ["IPC", "Pipes and signals coordinate synchronization and shutdown."]
    ]
  }
];

const clouds = [
  {
    name: "AWS",
    services: [
      "Application Load Balancer",
      "AWS CDK",
      "AWS CLI",
      "Certificate Manager",
      "CloudFormation",
      "EBS",
      "EC2",
      "IAM",
      "Parameter Store",
      "RDS for PostgreSQL",
      "S3",
      "Secrets Manager",
      "Systems Manager",
      "VPC"
    ]
  },
  {
    name: "Microsoft Azure",
    services: [
      "App Service",
      "Application Insights",
      "Azure CLI",
      "Azure Database for PostgreSQL Flexible Server",
      "Azure Monitor",
      "Entra External ID",
      "Key Vault",
      "Log Analytics",
      "Managed Identities",
      "Microsoft Entra ID",
      "Static Web Apps"
    ]
  },
  {
    name: "Google Cloud",
    services: ["Artifact Registry", "Cloud Run", "Google Cloud CLI"]
  }
];

const tools = [
  {
    label: "Languages & scripting",
    highlights: ["Python", "TypeScript", "JavaScript", "SQL", "Java", "C", "C++"],
    additional: ["PL/pgSQL", "Bash", "PowerShell", "VBScript", "HTML", "CSS"]
  },
  {
    label: "Interfaces & graphics",
    highlights: ["React", "Next.js", "Three.js", "Tailwind CSS"],
    additional: [
      "Vite",
      "Redux Toolkit",
      "TanStack Query",
      "React Router",
      "React Hook Form",
      "Material UI",
      "Radix UI",
      "shadcn/ui",
      "React Three Fiber",
      "Recharts",
      "FullCalendar",
      "JSXGraph",
      "MathLive",
      "Windows Forms"
    ]
  },
  {
    label: "Backend & databases",
    highlights: ["Node.js", "Express", "FastAPI", "PostgreSQL", "Supabase"],
    additional: ["SQLite", "Prisma", "Drizzle ORM", "PostgREST", "Zod", "Pydantic", "Pino"]
  },
  {
    label: "AI & machine learning",
    highlights: ["PyTorch", "scikit-learn", "OpenAI Responses API", "Anthropic Claude"],
    additional: [
      "Model Context Protocol (MCP)",
      "OpenRouter",
      "OpenAI Chat Completions API",
      "torchvision",
      "Jupyter",
      "Google Colab"
    ]
  },
  {
    label: "APIs & workflow automation",
    highlights: ["Microsoft Graph", "HubSpot CRM API", "Slack SDK", "Power Automate"],
    additional: [
      "Paycor API",
      "Twilio",
      "SendGrid",
      "SharePoint Online",
      "OneDrive for Business",
      "Microsoft Forms",
      "JSON-RPC"
    ]
  },
  {
    label: "Data, documents & reporting",
    highlights: ["pandas", "NumPy", "Parquet"],
    additional: ["Matplotlib", "seaborn", "Excel", "openpyxl", "ExcelJS", "ReportLab", "pypdf", "MuPDF"]
  },
  {
    label: "Delivery & operations",
    highlights: ["Docker", "GitHub Actions", "Linux"],
    additional: [
      "Docker Compose",
      "Docker Buildx",
      "Git",
      "GitHub CLI",
      "GitHub Pages",
      "Vercel",
      "systemd",
      "Caddy",
      "Tailscale",
      "Windows Task Scheduler",
      "npm",
      "esbuild",
      "Codex CLI"
    ]
  },
  {
    label: "Testing & code quality",
    highlights: ["Playwright", "Vitest", "pytest", "Testcontainers"],
    additional: ["Jest", "React Testing Library", "Supertest", "jsdom", "ESLint", "Prettier", "Ruff", "mypy", "unittest"]
  },
  {
    label: "Identity & software security",
    highlights: ["OAuth 2.0", "OpenID Connect"],
    additional: ["MSAL", "libsodium", "bcrypt", "Gitleaks", "Syft", "Grype", "CycloneDX"]
  }
];

export const portfolioContent = {
  meta: {
    title: "Maxim Simakoff | Engineering Portfolio",
    description: "Explore Maxim Simakoff’s engineering portfolio, including AI research tools for investment teams, investor dashboards, and adaptive SAT preparation software.",
    url: "https://max.simakoff.com/"
  },
  nav: [
    { label: "Work", href: "#projects" },
    { label: "Experience", href: "#experience" },
    { label: "About", href: "#about" },
    { label: "Get in touch", href: "#contact" }
  ],
  person: {
    name: "Maxim Simakoff",
    role: "Software engineer",
    location: "Massachusetts",
    linkedin: "https://www.linkedin.com/in/maxim-simakoff/",
    github: "https://github.com/maximsimakoff",
    description: "AI Engineer (internship) at Tribe Capital and Forward Deployed Engineer (contract) at SmartStart Education"
  },
  hero: { description: "I build AI systems at Tribe Capital and software for educators at SmartStart Education." },
  about: "I started tutoring math long before I wrote software for classrooms. Today I study computer science at UMass Amherst and build tools for educators and investment teams.",
  education: {
    school: "University of Massachusetts Amherst",
    degree: "Bachelor’s degree",
    major: "Computer Science",
    graduation: "May 2027",
    gpa: "3.9"
  },
  resume: {
    intro: "AI Engineer at Tribe Capital and Forward Deployed Engineer at SmartStart Education. I build research tools for investors and software for education teams.",
    description: "Maxim Simakoff’s résumé covers his engineering work at Tribe Capital and SmartStart Education, selected projects, and computer science studies at UMass Amherst."
  },
  languages: [
    { label: "English", level: "Native or bilingual" },
    { label: "Russian", level: "Native or bilingual" },
    { label: "Spanish", level: "Limited working proficiency" }
  ],
  experience: [
    {
      company: "Tribe Capital",
      type: "Internship",
      period: "Jun 2026 – Present",
      role: "AI Engineer",
      summary: "Build research tools that help the investment team find information about companies and check the sources behind each answer."
    },
    {
      company: "SmartStart Education",
      type: "Contract",
      period: "Jul 2026 – Present",
      role: "Forward Deployed Engineer",
      summary: "Build adaptive SAT tests and progress reports for educators. In October 2026, my role expanded to include Talent Operations automation and feature development for SmartHub."
    },
    {
      company: "Tribe Capital",
      type: "Internship",
      period: "Sep 2025 – Jun 2026",
      role: "Full Stack Engineer",
      summary: "Built a custom CRM, data pipelines, and dashboards that brought investor relationships and portfolio reporting into one place."
    },
    {
      company: "Town of Barnstable",
      type: "Seasonal",
      period: "Jun 2025 – Aug 2025",
      role: "Lifeguard & Sailing Instructor",
      summary: "Lifeguarded at Craigville Beach and taught sailing and water safety to more than 50 students."
    },
    {
      company: "School16",
      type: "Internship",
      period: "Sep 2022 – May 2024",
      role: "Social Media Marketing & Business Development Intern",
      summary: "Ran social campaigns, analyzed performance, and researched prospective partners for the growth team."
    },
    {
      company: "Self-employed",
      type: "",
      period: "Sep 2016 – May 2024",
      role: "Mathematics Tutor",
      summary: "Taught calculus, algebra, and geometry through individual lessons and tailored study plans."
    },
    {
      company: "Sea Bags",
      type: "Part-time",
      period: "Jun 2023 – Aug 2023",
      role: "Retail Sales Associate",
      summary: "Worked with customers in the Hyannis store and supported merchandising and promotional events."
    }
  ],
  projects,
  clouds,
  tools,
  skills: [
    { label: "Cloud platforms", items: clouds.map(({ name }) => name) },
    ...tools.map(({ label, highlights }) => ({ label, items: highlights }))
  ]
};
