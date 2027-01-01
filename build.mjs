#!/usr/bin/env node
// Scans scripts/** for metadata headers and bakes them into scripts.json.
// Add a script: drop it into scripts/<language>/ with a header like:
//   # @title: My script
//   # @description: What it does, in one line.
//   # @tags: fun, bash
//   # @run: ./my-script.sh
//   # @date: MM/DD/YYYY
// Then run `node build.mjs`.

import { readFile, writeFile, readdir, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const SCRIPTS_DIR = join(ROOT, "scripts");
const THUMBS_DIR = join(ROOT, "assets", "thumbnails");
const OUTPUT = join(ROOT, "scripts.json");
const THUMB_EXTS = new Set([".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif"]);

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

function headerDate(date) {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${month}/${day}/${date.getUTCFullYear()}`;
}

function dateKey(value) {
  const str = String(value ?? "").trim();
  let match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(str);
  if (match) return `${match[3]}${match[1].padStart(2, "0")}${match[2].padStart(2, "0")}`;
  match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (match) return `${match[1]}${match[2]}${match[3]}`;
  return str;
}

const thumbFiles = new Map();
try {
  for (const name of await readdir(THUMBS_DIR)) {
    if (name.startsWith(".")) continue;
    const ext = extname(name).toLowerCase();
    if (!THUMB_EXTS.has(ext)) continue;
    thumbFiles.set(name.slice(0, -ext.length).toLowerCase(), `assets/thumbnails/${name}`);
  }
} catch {
  /* no thumbnails folder yet */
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
  const id = rel.replace(/^scripts\//, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");
  const baseName = fileName.replace(/\.[^.]+$/, "").toLowerCase();
  const thumbnail = String(meta.thumbnail ?? "").trim() || thumbFiles.get(id.toLowerCase()) || thumbFiles.get(baseName) || "";

  const script = {
    id,
    file: rel,
    folder,
    fileName,
    title: meta.title || titleFromName(fileName),
    description: meta.description || "No description yet. Add an @description header to this script.",
    tags: (meta.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
    run: meta.run || "",
    date: meta.date || headerDate(info.mtime),
    language: LANGS[ext] || (ext ? ext.slice(1).toUpperCase() : folder || "Other"),
    code,
  };
  if (thumbnail) script.thumbnail = thumbnail;
  scripts.push(script);
}

scripts.sort((a, b) => dateKey(b.date).localeCompare(dateKey(a.date)) || a.title.localeCompare(b.title));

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
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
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
