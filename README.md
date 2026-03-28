# DeepCareer

An AI-powered recruiter chatbot that analyzes how well a candidate fits specific job descriptions. It takes a job description, runs it through an LLM with the candidate's detailed knowledge base, scores the fit across multiple dimensions, and allows follow-up conversation.

## How It Works

1. A recruiter pastes a job description (text or PDF)
2. The app analyzes the JD against a structured knowledge base (~5 markdown files, ~20K+ words)
3. It returns a fit score (0-100), dimension breakdowns, proof points from real projects, and a narrative assessment
4. The recruiter can ask follow-up questions in a chat interface
5. High-fit scores route to a scheduling link; lower scores route to LinkedIn

## Features

- **Fit Analysis** — AI-powered scoring across 4-8 dimensions extracted from the JD
- **Radar Chart** — Visual representation of fit across dimensions
- **Proof Points** — Auto-selected relevant projects from the knowledge base
- **Follow-up Chat** — Multi-turn conversation grounded in the knowledge base
- **PDF Upload** — Extract text from PDF job descriptions
- **MCP Server** — Connect via Model Context Protocol from Claude Desktop, Cursor, etc.
- **Passcode Gate** — Optional access control
- **NSFW Moderation** — Content safety via OpenAI moderation API
- **Session Limits** — Configurable question limits with conversion CTAs

## Tech Stack

- **Frontend:** React 19, Next.js 15 (App Router), TypeScript, Tailwind CSS, Recharts
- **Backend:** Next.js API routes (serverless)
- **AI:** Vercel AI SDK v4, OpenAI API
- **Deployment:** Vercel
- **Data:** Markdown knowledge base files bundled at build time

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/your-username/deepcareer.git
cd deepcareer
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your OpenAI API key.

### 3. Customize the knowledge base

Replace the sample files in `lib/knowledge/` with your own professional information:

| File | Purpose |
|------|---------|
| `01-professional-profile.md` | Name, education, career history, target roles |
| `02-projects-portfolio.md` | Detailed project descriptions with outcomes |
| `03-skills-expertise.md` | Technical skills, domain expertise, tools |
| `04-leadership-philosophy.md` | Management style, team building approach |
| `05-target-job.md` | Positioning, stage-specific fit, industry focus |

The sample files contain a fictional candidate ("Alex Rivera") to demonstrate the expected format and level of detail.

### 4. Update personal references

Search for these placeholders and replace with your own:

- `https://calendly.com/your-name` — your scheduling link
- `https://www.linkedin.com/in/your-profile/` — your LinkedIn URL
- `"Alex Rivera"` — your name (in MCP route `get_candidate_overview`)
- Update the headline and subtitle in `app/page.tsx`

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Deploy

Deploy to Vercel:

```bash
npx vercel
```

Set your environment variables in the Vercel dashboard.

## Customization Guide

### Knowledge Base Tips

- **Be specific:** Include project names, client names, numbers, and outcomes
- **Be honest:** The AI will only reference what's in the knowledge base
- **Be structured:** Use headers, bullet points, and clear sections
- **Aim for depth:** 15-30 pages of content produces the best results
- **Update regularly:** Keep the knowledge base current with recent work

### Passcode Protection

Set `SITE_PASSCODE` in your environment variables to require a code for access. This is useful for controlling who can use the tool. Share the code in your LinkedIn About section or other channels.

### MCP Integration

The app includes a built-in MCP server at `/api/mcp/mcp`. Connect from Claude Desktop, Cursor, or any MCP-compatible client. See the `/usemcp` page in the app for setup instructions.

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── analyze/route.ts    # Main analysis endpoint
│   │   ├── chat/route.ts       # Chat conversation endpoint
│   │   ├── upload/route.ts     # PDF upload
│   │   ├── validate-passcode/  # Passcode validation
│   │   ├── scores/route.ts     # Game leaderboard (optional)
│   │   └── mcp/[transport]/    # MCP server
│   ├── game/                   # Bonus arcade game (optional)
│   ├── usemcp/page.tsx         # MCP setup instructions
│   ├── layout.tsx
│   └── page.tsx                # Landing page
├── components/                 # React UI components
├── lib/
│   ├── knowledge/              # YOUR KNOWLEDGE BASE FILES
│   ├── prompts/                # System and analysis prompts
│   ├── schemas/                # Zod validation schemas
│   └── utils/                  # Utilities (knowledge loader, PDF parser, etc.)
├── .env.example                # Environment variable template
└── package.json
```

## License

MIT
