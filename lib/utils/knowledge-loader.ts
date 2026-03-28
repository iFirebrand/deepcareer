import fs from "fs";
import path from "path";

const KNOWLEDGE_DIR = path.join(process.cwd(), "lib", "knowledge");

const FILES = [
  "01-professional-profile.md",
  "02-projects-portfolio.md",
  "03-skills-expertise.md",
  "04-leadership-philosophy.md",
  "05-target-job.md",
];

function loadFiles(filenames: string[]): string {
  return filenames.map((filename) => {
    const filePath = path.join(KNOWLEDGE_DIR, filename);
    const content = fs.readFileSync(filePath, "utf-8");
    const label = filename.replace(".md", "").replace(/-/g, " ").toUpperCase();
    return `\n\n=== ${label} ===\n${content}`;
  }).join("\n");
}

// Full knowledge base (~32K tokens) — used for initial analysis only
export function loadKnowledgeBase(): string {
  return loadFiles(FILES);
}

// Condensed knowledge base (~10K tokens) — used for chat follow-ups
// Omits the large projects portfolio (02) since the analysis already extracted the relevant proof points
export function loadKnowledgeBaseCondensed(): string {
  return loadFiles([
    "01-professional-profile.md",
    "03-skills-expertise.md",
    "04-leadership-philosophy.md",
    "05-target-job.md",
  ]);
}
