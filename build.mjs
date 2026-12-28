#!/usr/bin/env node
// Scans scripts/** for metadata headers and bakes them into scripts.json.
// Add a script: drop it into scripts/<language>/ with a header like:
//   # @title: My script
//   # @description: What it does, in one line.
//   # @tags: fun, bash
//   # @run: ./my-script.sh
//   # @date: 2026-12-27
// Then run `node build.mjs`.

import { readFile, writeFile, readdir, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const SCRIPTS_DIR = join(ROOT, "scripts");
const OUTPUT = join(ROOT, "scripts.json");

const LANGS = {
  ".sh": "Bash",
  ".bash": "Bash",
  ".zsh": "Zsh",
  ".py": "Python",
  ".js": "JavaScript",
  ".mjs": "JavaScript",
  ".ts": "TypeScript",
  ".rb": "Ruby",
  ".pl": "Perl",
  ".go": "Go",
  ".rs": "Rust",
  ".lua": "Lua",
  ".c": "C",
  ".cpp": "C++",
  ".php": "PHP",
  ".html": "HTML",
  ".css": "CSS",
};

const HEADER_RE = /^\s*(?:#|\/\/|--)\s*@(\w+)\s*:\s*(.*?)\s*$/;

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

function parseMeta(code) {
  const meta = {};
  for (const line of code.split("\n")) {
    const match = HEADER_RE.exec(line);
    if (match) meta[match[1].toLowerCase()] = match[2];
  }
  return meta;
}

function titleFromName(name) {
  return name
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

const files = await walk(SCRIPTS_DIR);
const scripts = [];

for (const file of files) {
  const ext = extname(file).toLowerCase();
  if (!LANGS[ext]) continue; // skip compiled binaries and other non-script files
  const code = await readFile(file, "utf8");
  const rel = relative(ROOT, file).split(sep).join("/");
  const fileName = rel.split("/").pop();
  const folder = rel.split("/")[1] ?? "";
  const meta = parseMeta(code);
  const info = await stat(file);

  scripts.push({
    id: rel.replace(/^scripts\//, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, ""),
    file: rel,
    folder,
    fileName,
    title: meta.title || titleFromName(fileName),
    description: meta.description || "No description yet. Add an @description header to this script.",
    tags: (meta.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
    run: meta.run || "",
    date: meta.date || isoDate(info.mtime),
    language: LANGS[ext] || (ext ? ext.slice(1).toUpperCase() : folder || "Other"),
    code,
  });
}

scripts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

await writeFile(OUTPUT, JSON.stringify(scripts, null, 2) + "\n");
const langs = new Set(scripts.map((s) => s.language));
console.log(`Baked ${scripts.length} scripts in ${langs.size} languages -> scripts.json`);

if (process.argv.includes("--serve")) {
  const PORT = Number(process.env.PORT || 4173);
  const MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ico": "image/x-icon",
  };
  createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      let target = resolve(join(ROOT, urlPath === "/" ? "index.html" : urlPath));
      if (!target.startsWith(ROOT)) throw new Error("nope");
      const info = await stat(target).catch(() => null);
      if (info?.isDirectory()) target = join(target, "index.html");
      const body = await readFile(target);
      res.writeHead(200, { "content-type": MIME[extname(target)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("404");
    }
  }).listen(PORT, () => console.log(`Serving vault at http://localhost:${PORT}`));
}
