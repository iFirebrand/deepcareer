"use client";

import { useEffect, useState } from "react";
import { Lock, Copy, Check, ExternalLink, ArrowLeft } from "lucide-react";
import Link from "next/link";

const PASSCODE_KEY = "dc_access_code";

function CodeBlock({
  children,
  language,
}: {
  children: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <pre className="bg-gray-900 text-gray-100 rounded-xl p-4 text-sm overflow-x-auto">
        {language && (
          <span className="text-gray-500 text-xs block mb-2">{language}</span>
        )}
        <code>{children}</code>
      </pre>
      <button
        onClick={handleCopy}
        className="absolute top-3 right-3 p-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity"
        title="Copy to clipboard"
      >
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      </button>
    </div>
  );
}

export default function UseMcpPage() {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const code = localStorage.getItem(PASSCODE_KEY);
    if (code) {
      // Verify the stored code is still valid
      fetch("/api/validate-passcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: code }),
      })
        .then((res) => {
          setAuthorized(res.ok);
          setChecking(false);
        })
        .catch(() => {
          setAuthorized(false);
          setChecking(false);
        });
    } else {
      setChecking(false);
    }
  }, []);

  if (checking) {
    return (
      <main className="min-h-screen py-16 px-4 flex items-center justify-center">
        <div className="text-gray-400 text-sm">Loading...</div>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="min-h-screen py-16 px-4 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
            <Lock className="w-8 h-8 text-gray-400 mx-auto mb-4" />
            <h1 className="text-xl font-semibold text-gray-900 mb-2">
              Access Required
            </h1>
            <p className="text-gray-500 text-sm mb-6">
              You need to enter the site passcode before viewing this page.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Go to homepage
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const configJson = `{
  "mcpServers": {
    "deepcareer": {
      "command": "npx",
      "args": [
        "mcp-remote",
        "https://your-domain.vercel.app/api/mcp/mcp"
      ]
    }
  }
}`;

  return (
    <main className="min-h-screen py-12 px-4">
      <div className="max-w-[720px] mx-auto">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to fit analysis
        </Link>

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            Connect via MCP
          </h1>
          <p className="text-gray-600 leading-relaxed">
            You can connect your AI assistant directly to the candidate&apos;s
            professional profile using the{" "}
            <a
              href="https://modelcontextprotocol.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Model Context Protocol
            </a>
            . This lets you run fit analyses and ask follow-up questions from
            Claude Desktop, Cursor, Windsurf, or any MCP-compatible client
            without visiting this website.
          </p>
        </div>

        {/* Quick Setup */}
        <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Setup (Claude Desktop)
          </h2>

          <ol className="space-y-4 text-sm text-gray-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-semibold flex items-center justify-center">
                1
              </span>
              <div>
                <p className="font-medium text-gray-900 mb-1">
                  Open Claude Desktop settings
                </p>
                <p className="text-gray-500">
                  Go to{" "}
                  <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                    Settings &rarr; Developer &rarr; Edit Config
                  </span>{" "}
                  or open the file directly:
                </p>
                <div className="mt-2">
                  <CodeBlock language="macOS">
                    {`~/Library/Application Support/Claude/claude_desktop_config.json`}
                  </CodeBlock>
                </div>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-semibold flex items-center justify-center">
                2
              </span>
              <div>
                <p className="font-medium text-gray-900 mb-1">
                  Add this MCP server to your config
                </p>
                <p className="text-gray-500 mb-2">
                  Merge the following into your config file. If you already have
                  other MCP servers, add{" "}
                  <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                    deepcareer
                  </span>{" "}
                  inside your existing{" "}
                  <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                    mcpServers
                  </span>{" "}
                  block.
                </p>
                <CodeBlock language="JSON">{configJson}</CodeBlock>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-semibold flex items-center justify-center">
                3
              </span>
              <div>
                <p className="font-medium text-gray-900 mb-1">
                  Restart Claude Desktop
                </p>
                <p className="text-gray-500">
                  Fully quit (Cmd+Q on Mac, not just close the window) and
                  reopen. MCP servers are loaded at startup.
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-semibold flex items-center justify-center">
                4
              </span>
              <div>
                <p className="font-medium text-gray-900 mb-1">
                  Start with a job description
                </p>
                <p className="text-gray-500">
                  Paste a JD into Claude and ask something like:{" "}
                  <span className="italic">
                    &quot;How well does the candidate fit this role?&quot;
                  </span>{" "}
                  Claude will call the{" "}
                  <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                    assess_fit
                  </span>{" "}
                  tool automatically.
                </p>
              </div>
            </li>
          </ol>
        </section>

        {/* Other Clients */}
        <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Other MCP Clients
          </h2>
          <p className="text-sm text-gray-600 mb-3">
            Any client that supports MCP over Streamable HTTP can connect. The
            server endpoint is:
          </p>
          <CodeBlock>{`https://your-domain.vercel.app/api/mcp/mcp`}</CodeBlock>
          <p className="text-sm text-gray-500 mt-3">
            Compatible with Claude Desktop, Claude Code, Cursor, Windsurf, and
            custom agents built with the MCP SDK. No authentication required.
          </p>
        </section>

        {/* Available Tools */}
        <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Available Tools
          </h2>
          <div className="space-y-4">
            {/* assess_fit */}
            <div className="border border-gray-100 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-sm font-semibold text-blue-600">
                  assess_fit
                </span>
                <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                  Primary
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                Accepts a full job description and returns a structured fit
                analysis: an overall score (0-100), dimension scores across 4-8
                areas extracted from the JD, proof points from the candidate&apos;s
                career, a narrative assessment, and suggested follow-up
                questions.
              </p>
              <div className="text-xs text-gray-400">
                <span className="font-medium text-gray-500">Input:</span>{" "}
                <span className="font-mono">job_description</span> (string, min
                100 chars)
              </div>
            </div>

            {/* ask_about_candidate */}
            <div className="border border-gray-100 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-sm font-semibold text-gray-900">
                  ask_about_candidate
                </span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                  Follow-up
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                Ask any follow-up question in the context of a specific job
                description. Use after{" "}
                <span className="font-mono text-xs">assess_fit</span> to dig
                deeper into leadership style, technical depth, project details,
                domain experience, or team management.
              </p>
              <div className="text-xs text-gray-400">
                <span className="font-medium text-gray-500">Inputs:</span>{" "}
                <span className="font-mono">job_description</span> (string) +{" "}
                <span className="font-mono">question</span> (string)
              </div>
            </div>

            {/* get_candidate_overview */}
            <div className="border border-gray-100 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-sm font-semibold text-gray-900">
                  get_candidate_overview
                </span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                  Quick Look
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                Returns a brief overview of the candidate — enough to decide whether to
                run a full job description analysis. Does not require a job description.
              </p>
              <div className="text-xs text-gray-400">
                <span className="font-medium text-gray-500">Input:</span> none
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            How It Works
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed mb-3">
            This MCP server is backed by a detailed knowledge base
            that powers this application. When you call{" "}
            <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
              assess_fit
            </span>
            , the server loads all five knowledge base files, builds a system
            prompt with your job description, and uses an LLM to produce a
            structured, evidence-grounded analysis.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed mb-3">
            Every response is constrained to documented evidence. The system
            will not speculate or fabricate experience.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed">
            The server uses Streamable HTTP transport (stateless, no persistent
            connections) and requires no authentication.
          </p>
        </section>

        {/* Example Prompts */}
        <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 mb-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Example Prompts
          </h2>
          <p className="text-sm text-gray-500 mb-3">
            Once connected, try these in Claude Desktop:
          </p>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex gap-2">
              <span className="text-gray-400 flex-shrink-0">&bull;</span>
              <span className="italic">
                &quot;Tell me about this candidate.&quot;
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gray-400 flex-shrink-0">&bull;</span>
              <span className="italic">
                &quot;Here is a job description for a VP of Engineering role.
                How well does the candidate fit? [paste JD]&quot;
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gray-400 flex-shrink-0">&bull;</span>
              <span className="italic">
                &quot;Has he managed teams larger than 20 people?&quot;
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gray-400 flex-shrink-0">&bull;</span>
              <span className="italic">
                &quot;What is his experience with AI systems?&quot;
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gray-400 flex-shrink-0">&bull;</span>
              <span className="italic">
                &quot;Does he have enterprise sales or client management
                experience?&quot;
              </span>
            </li>
          </ul>
        </section>

        {/* Footer */}
        <div className="text-center text-sm text-gray-400 pb-8">
          Powered by DeepCareer
        </div>
      </div>
    </main>
  );
}
