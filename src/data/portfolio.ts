export type Link = {
  readonly label: string;
  readonly href: string;
};

export type Profile = {
  readonly name: string;
  readonly fullName: string;
  readonly title: string;
  readonly statement: { readonly lead: string; readonly mine: string };
  readonly subhead: string;
  readonly location: string;
  readonly mobility: string;
  readonly site: string;
  readonly languages: readonly string[];
};

export type Project = {
  readonly id: string;
  // The ship log line this project stamps when the reader passes it.
  readonly ship?: string;
  readonly name: string;
  readonly kind: string;
  readonly pitch: string;
  readonly points: readonly string[];
  readonly links: readonly Link[];
};

// `ship` names the ship log line this achievement stamps when the reader passes it.
type Highlight = {
  readonly text: string;
  readonly ship?: string;
};

export type Job = {
  readonly id: string;
  readonly title: string;
  readonly company?: string;
  readonly url?: string;
  readonly period: string;
  readonly description?: string;
  readonly highlights: readonly Highlight[];
};

export type SkillGroup = {
  readonly category: string;
  readonly items: readonly string[];
};

export type Education = {
  readonly title: string;
  readonly period: string;
};

export type SocialLink = {
  readonly id: 'github' | 'linkedin' | 'email' | 'cv' | 'blog';
  readonly label: string;
  readonly href: string;
};

export type ShipLine = {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
};

export const PROFILE: Profile = {
  name: 'Luis Reche',
  fullName: 'Luis Lucas Reche',
  title: 'Applied AI Engineer',
  statement: {
    lead: 'Customers bring the problem.',
    mine: 'I ship the AI system that solves it and keep it running.',
  },
  subhead:
    'I connect AI agents to the systems a company already runs, limit what they can do and make them wait for a person when it matters. I have three fixes merged in the official MCP TypeScript SDK, and I spent ten years as a pharmacist before moving to software full time.',
  location: 'Palma, Spain',
  mobility: 'EU citizen, open to relocating',
  site: 'luisreche.dev',
  languages: ['Spanish (native)', 'Catalan (native)', 'English (advanced)'],
};

export const CONTACT = {
  email: 'rechedev@hotmail.com',
  github: 'https://github.com/rechedev9',
  linkedin: 'https://www.linkedin.com/in/luisrecheamado',
  // The CV as a web page. It is the same HTML file the PDF is printed from.
  cvPage: '/cv/',
  cv: '/Luis-Reche-Applied-AI-Engineer-CV.pdf',
  cvFileName: 'Luis-Reche-Applied-AI-Engineer-CV.pdf',
} as const;

export const FLAGSHIP: Project = {
  id: 'mcp-gateway',
  ship: 'mcp-gateway',
  name: 'MCP gateway',
  kind: 'Client · SocialPro',
  pitch:
    'Connects Claude, ChatGPT and coding agents to the CRM of a gaming and esports agency, so its team can look things up and prepare work from a chat.',
  points: [
    'People sign in with OAuth 2.1 and two-factor, and the agent sees only what their CRM role allows.',
    'Changes are previewed and confirmed. New deals, contracts and invoice drafts wait for a person’s approval in the CRM, which no model can give.',
    'An administrator can cut off a person, a token or a client, and it takes effect on the next request.',
  ],
  links: [{ label: 'SocialPro', href: 'https://socialpro.es' }],
};

export const FLAGSHIP_FIGURES = [
  { value: 5, label: 'CRM areas' },
  { value: 2, label: 'approval levels' },
] as const;

export const PROJECTS: readonly Project[] = [
  {
    id: 'open-source',
    ship: 'mcp-sdk',
    name: 'MCP TypeScript SDK',
    kind: 'Open source · merged fixes',
    pitch:
      'Three fixes merged in the official TypeScript SDK of the Model Context Protocol, the standard that connects agents to tools.',
    points: [
      'The server now passes the negotiated protocol version to the transport, client metadata URLs fail fast at construction, and spec types get compile-time parity checks.',
      'Also merged: a fix in advancedfx (HLAE), the Counter-Strike 2 recording tool, so its Source 2 hooks survive game updates.',
    ],
    links: [
      { label: 'MCP SDK #1660', href: 'https://github.com/modelcontextprotocol/typescript-sdk/pull/1660' },
      { label: 'MCP SDK #1653', href: 'https://github.com/modelcontextprotocol/typescript-sdk/pull/1653' },
      { label: 'MCP SDK #1652', href: 'https://github.com/modelcontextprotocol/typescript-sdk/pull/1652' },
      { label: 'advancedfx #1194', href: 'https://github.com/advancedfx/advancedfx/pull/1194' },
    ],
  },
  {
    id: 'cliphub',
    ship: 'cliphub',
    name: 'ClipHub',
    kind: 'Own product · Windows desktop',
    pitch:
      'A Windows app that turns a Counter-Strike 2 demo into an edited video of the player’s best plays. It is my own product, and I share it with SocialPro.',
    points: [
      'Its MCP server lets Claude or ChatGPT run the app from a chat, and asks for approval before long renders and anything that cannot be undone.',
      'Shipped 130+ releases to 100+ users through in-app updates.',
      'The whole pipeline runs on the player’s PC, so making a video uploads nothing.',
    ],
    links: [
      { label: 'Live site', href: 'https://cliphub.rechedev.cloud/' },
      { label: 'Source', href: 'https://github.com/rechedev9/cliphub' },
    ],
  },
  {
    id: 'gravity-room',
    ship: 'gravity-room',
    name: 'Gravity Room',
    kind: 'Own product · web and mobile',
    pitch:
      'A free, open source strength training app. It has 18 programs and calculates the weights, sets and reps of every session.',
    points: [
      'One progression engine for web and mobile raises the load after a completed session and adjusts the plan after a failed one.',
      'A guest mode lets people try it without an account. It is in Spanish and English, has no ads and lets users export their data.',
    ],
    links: [
      { label: 'Live site', href: 'https://gravityroom.app' },
      { label: 'Source', href: 'https://github.com/rechedev9/gravity-room' },
    ],
  },
  {
    id: 'socialpro',
    name: 'SocialPro',
    kind: 'Client · gaming and esports agency',
    pitch: 'The public website, the brand portal and the first internal CRM of a gaming and esports agency.',
    points: [
      'After the launch and the SEO work, monthly Google impressions went from 155 to 18,700 and clicks from 16 to 285 between April and September 2026.',
    ],
    links: [{ label: 'Live site', href: 'https://socialpro.es' }],
  },
  {
    id: 'piroboom',
    ship: 'piroboom',
    name: 'Piroboom',
    kind: 'Client · Pirotecnia Elche',
    pitch:
      'The complete website of a fireworks shop in Elche, from the design and the content to the server it runs on.',
    points: [
      'Fireworks cannot be shipped in Spain, so the site is built around store visits and enquiries for weddings, gender reveals and other celebrations.',
      'An 82 MB PDF catalogue became a 16-page online reader with search and zoom.',
    ],
    links: [
      { label: 'Live site', href: 'https://pirotecniaelche.es' },
      { label: 'Source', href: 'https://github.com/rechedev9/piroelche' },
    ],
  },
  {
    id: 'berrus',
    name: 'Berrus',
    kind: 'Client · browser game',
    pitch: 'A browser role-playing game. I worked for its team as a freelance engineer.',
    points: [
      'Built the service that sends the game’s notifications to Discord and the Windows desktop client, and optimised the database queries and connections.',
    ],
    links: [{ label: 'Live site', href: 'https://berrus.app' }],
  },
  {
    id: 'honey-encryption-proxy',
    name: 'Honey Encryption Proxy',
    kind: 'Developer tool',
    pitch:
      'A local proxy for Claude Code that swaps proprietary names in a prompt’s code for stand-ins and restores them in the reply.',
    points: [],
    links: [{ label: 'Source', href: 'https://github.com/rechedev9/honey-encryption-proxy' }],
  },
  {
    id: 'riskforge',
    name: 'riskforge',
    kind: 'Study project',
    pitch:
      'An insurance quote gateway that asks several carriers for a price in parallel. I built it to learn the insurance domain.',
    points: [],
    links: [{ label: 'Source', href: 'https://github.com/rechedev9/riskforge' }],
  },
];

export const EXPERIENCE: readonly Job[] = [
  {
    id: 'agentero',
    title: 'Applied AI Software Engineer',
    company: 'Agentero',
    url: 'https://www.agentero.com',
    period: 'Apr 2026 to present',
    description: 'US network of independent insurance agents. Remote from Spain.',
    highlights: [
      {
        text: 'Built, end to end, an internal app that uses an LLM to partly automate month-end commission payments, a critical process for the network.',
        ship: 'commissions',
      },
      {
        text: 'Maintained and extended the marketplace where those agents reach insurance carriers, across the Go backend on Google Cloud and the Next.js interface.',
      },
    ],
  },
  {
    id: 'socialpro',
    title: 'Freelance Applied AI Engineer',
    company: 'SocialPro',
    url: 'https://socialpro.es',
    period: '2025 to present',
    description: 'Gaming and esports agency that connects creators with brands.',
    highlights: [
      {
        text: 'Built the MCP gateway that connects Claude, ChatGPT and coding agents to the agency’s CRM, with OAuth 2.1, two-factor, permissions by role and human approval for sensitive changes.',
      },
      {
        text: 'Built the agency’s internal agent platform on top of the CRM: agents work from CRM data under per-run budgets and risk-based policies, redact what they store and wait for a person’s approval before any action with external effects.',
        ship: 'agents',
      },
      {
        text: 'Built and launched socialpro.es and did its SEO. Monthly Google impressions went from 155 to 18,700 and clicks from 16 to 285 between April and September 2026.',
        ship: 'socialpro',
      },
      {
        text: 'Built the brand portal and the first CRM of the agency, as its whole product team.',
        ship: 'portal',
      },
      {
        text: 'Delivered the complete website of Pirotecnia Elche, a fireworks shop and client of the agency, from design to deployment.',
      },
    ],
  },
  {
    id: 'rechedev',
    title: 'Freelance Applied AI Engineer',
    company: 'RecheDev',
    url: 'https://rechedev.cloud',
    period: '2021 to present',
    description: 'My one-person product practice, alongside the pharmacy until September 2025.',
    highlights: [
      { text: 'Took my own and client products from the first conversation to production.' },
      {
        text: 'Created ClipHub and Gravity Room, my own products. ClipHub has 100+ users after 130+ releases.',
      },
    ],
  },
  {
    id: 'pharmacist',
    title: 'Pharmacist',
    company: 'Farmacia Portals, Mallorca',
    period: '10 years, to Sep 2025',
    description: 'Ten years working face to face with customers.',
    highlights: [
      {
        text: 'Served customers with health problems face to face, often in difficult situations, and handled the whole sales process. Each customer was a different context, so I switched context constantly.',
      },
      { text: 'Decided which products to bring in and when, and how to sell them to different customer profiles.' },
      {
        text: 'Managed the database behind multi-warehouse stock and planned purchasing from stock and sales statistics.',
      },
    ],
  },
];

export const SKILLS: readonly SkillGroup[] = [
  {
    category: 'AI and agents',
    items: [
      'MCP servers and gateways',
      'OAuth 2.1',
      'LLM agents with tool use',
      'Human approval gates',
      'Prompt injection defence',
      'Cost budgets',
      'Claude Code',
      'Codex',
      'Multi-agent workflows',
      'Review of agent output',
    ],
  },
  {
    category: 'Backend',
    items: ['Go', 'Bun', 'Elysia', 'PostgreSQL', 'Drizzle', 'SQLite'],
  },
  {
    category: 'Web',
    items: ['TypeScript', 'React', 'Next.js', 'TanStack', 'Astro', 'Tailwind CSS'],
  },
  {
    category: 'Mobile and desktop',
    items: ['Expo', 'React Native', 'Electron', 'Rust core with UniFFI'],
  },
  {
    category: 'Infrastructure',
    items: ['Docker', 'GCP', 'Terraform', 'Vercel', 'GitHub Actions'],
  },
  {
    category: 'Product',
    items: ['Product scoping', 'UX and interface design', 'SEO', 'Release management'],
  },
];

export const EDUCATION: readonly Education[] = [
  { title: 'Higher technical diploma in web application development (DAW)', period: '2024 to 2026' },
  { title: 'Anthropic: Claude Code in Action', period: '2026' },
  { title: 'Harvard CS50: Introduction to Computer Science', period: '2024' },
  { title: 'University of Helsinki: Java Programming MOOC', period: '2024' },
  { title: 'Degree in Pharmacy', period: '2016' },
];

export const SOCIAL_LINKS: readonly SocialLink[] = [
  { id: 'email', label: CONTACT.email, href: `mailto:${CONTACT.email}` },
  { id: 'linkedin', label: 'LinkedIn', href: CONTACT.linkedin },
  { id: 'github', label: 'GitHub', href: CONTACT.github },
  { id: 'cv', label: 'CV', href: CONTACT.cvPage },
  // The link appears with the first published post.
  ...(__BLOG_LIVE__ ? [{ id: 'blog', label: 'Blog', href: '/blog/' } as const] : []),
];

// In page order: each line is stamped when the reader passes the element that carries its id.
export const SHIP_LOG: readonly ShipLine[] = [
  { id: 'commissions', label: 'Commission payments app', detail: 'Internal tool, 2026' },
  { id: 'agents', label: 'Agent platform', detail: 'Approval-gated CRM agents' },
  { id: 'socialpro', label: 'socialpro.es', detail: '155 to 18,700 impressions a month' },
  { id: 'portal', label: 'Brand portal and CRM', detail: 'For SocialPro' },
  { id: 'mcp-gateway', label: 'MCP gateway', detail: 'Claude and ChatGPT in a CRM' },
  { id: 'mcp-sdk', label: 'MCP TypeScript SDK', detail: '3 merged fixes' },
  { id: 'cliphub', label: 'ClipHub', detail: '130+ releases, 100+ users' },
  { id: 'gravity-room', label: 'Gravity Room', detail: '18 programs, web and mobile' },
  { id: 'piroboom', label: 'Piroboom', detail: '82 MB PDF to a 16-page reader' },
];
