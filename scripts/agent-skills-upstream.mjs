#!/usr/bin/env node
// Checks the skills vendored from github.com/addyosmani/agent-skills against upstream.
//
//   node scripts/agent-skills-upstream.mjs           show what changed upstream since our pin
//   node scripts/agent-skills-upstream.mjs --apply   after reading that diff: copy upstream HEAD
//                                                           over our copies and move the pin in README.md
//
// The pin lives in one place: the addyosmani/agent-skills row of the plugin's README.md.
// Our copies carry no local changes (projects write their departures in their own CLAUDE.md),
// so --apply replaces each folder whole.
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = "https://github.com/addyosmani/agent-skills";
const SKILLS = [
  "observability-and-instrumentation",
  "security-and-hardening",
  "shipping-and-launch",
  "performance-optimization",
];
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const here = join(root, "skills");
const readmePath = join(root, "README.md");

const readme = readFileSync(readmePath, "utf8");
const row = readme.split("\n").find((l) => l.includes("addyosmani/agent-skills"));
const pin = row?.match(/`([0-9a-f]{40})`/)?.[1];
if (!pin) {
  console.error("No 40-character commit found in the addyosmani/agent-skills row of README.md");
  process.exit(1);
}

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const work = mkdtempSync(join(tmpdir(), "agent-skills-"));
try {
  git(work, "clone", "--quiet", "--filter=blob:none", REPO, "repo");
  const repo = join(work, "repo");
  const head = git(repo, "rev-parse", "HEAD").trim();
  const paths = SKILLS.map((s) => `skills/${s}`);
  const changed = git(repo, "diff", "--stat", pin, head, "--", ...paths).trim();

  if (!changed) {
    console.log(`Up to date: no changes to the ${SKILLS.length} skills between ${pin.slice(0, 7)} and upstream HEAD ${head.slice(0, 7)}.`);
  } else if (!process.argv.includes("--apply")) {
    console.log(`Upstream changes since ${pin.slice(0, 7)} (HEAD ${head.slice(0, 7)}):\n\n${changed}\n`);
    console.log(git(repo, "diff", pin, head, "--", ...paths));
    console.log("Read the diff, check it against CLAUDE.md, then run again with --apply.");
  } else {
    for (const s of SKILLS) {
      rmSync(join(here, s), { recursive: true, force: true });
      cpSync(join(repo, "skills", s), join(here, s), { recursive: true });
      cpSync(join(repo, "LICENSE"), join(here, s, "LICENSE"));
    }
    const date = git(repo, "log", "-1", "--format=%cs", head).trim();
    const newRow = row.replace(/`[0-9a-f]{40}` \(\d{4}-\d{2}-\d{2}\)/, `\`${head}\` (${date})`);
    if (newRow === row) throw new Error("Could not move the pin: the row lacks `<commit>` (YYYY-MM-DD)");
    writeFileSync(readmePath, readme.replace(row, newRow));
    console.log(`Copied upstream ${head.slice(0, 7)} and moved the pin. Review with git diff, then commit.`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
