// 0x00con tiny vanilla JS app: loads scripts.json, renders filters + Mac-style modals.

const state = {
  scripts: [],
  view: "recent",
  query: "",
  featuredPage: 0,
  copyCounts: loadStore("vault-copies"),
  openCounts: loadStore("vault-opens"),
};

const FEATURED_PAGE_SIZE = 5;
const FEATURED_LIMIT = 10;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const ICON_CLOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
const ICON_COPY = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="1"/><path d="M5 15V4h11"/></svg>`;

const HEADER_RE = /^\s*(?:#|\/\/|--)\s*@\w+\s*:/;

function loadStore(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode, ignore */
  }
}

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function previewCode(code) {
  return code
    .split("\n")
    .filter((line) => !HEADER_RE.test(line) && line.trim() !== "")
    .slice(0, 7)
    .join("\n");
}

function thumbnailSrc(value) {
  const v = String(value ?? "").trim();
  if (!v) return "";
  if (/^data:image\/(?:svg\+xml|png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(v)) return v;
  if (/^https?:\/\/[^\s"'<>]+$/i.test(v)) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return "";
  if (/^(?:\.{0,2}\/)?[\w ./-]+\.(?:svg|png|jpe?g|webp|gif)(?:[?#][^\s"'<>]*)?$/i.test(v)) return v;
  return "";
}

function miniWindow(script) {
  const thumb = thumbnailSrc(script.thumbnail);
  const chrome = `<span class="mac-titlebar"><span class="mac-close"></span><span class="mac-title">${esc(script.fileName)}</span></span>`;
  if (thumb) {
    return `<span class="mac-window has-thumb">${chrome}<span class="thumb-frame"><img class="thumb-img" src="${esc(thumb)}" alt="" loading="lazy" /></span><span class="feature-body thumb-fallback">${esc(previewCode(script.code))}</span></span>`;
  }
  return `<span class="mac-window">${chrome}<span class="feature-body">${esc(previewCode(script.code))}</span></span>`;
}

/* ---------- thumbnail maker ---------- */

const THUMB_W = 640;
const THUMB_H = 360;
const THUMB_PRESETS = {
  terminal: {
    label: "Terminal green",
    bg: "#08130a",
    accent: "#5ee04f",
    text: "#e9ffe3",
    sub: "#8fbf87",
    pattern: (accent) => `<circle cx="556" cy="36" r="176" fill="${accent}" opacity=".08"/><path d="M0 60h640M0 120h640M0 180h640M0 240h640M0 300h640" stroke="${accent}" stroke-opacity=".08"/><path d="M120 0v360M240 0v360M360 0v360M480 0v360" stroke="${accent}" stroke-opacity=".05"/>`,
  },
  amber: {
    label: "Amber CRT",
    bg: "#160d03",
    accent: "#ffb000",
    text: "#fff2cc",
    sub: "#c8964a",
    pattern: (accent) => `<circle cx="70" cy="330" r="200" fill="${accent}" opacity=".07"/><path d="M0 32h640M0 64h640M0 96h640M0 128h640M0 160h640M0 192h640M0 224h640M0 256h640M0 288h640M0 320h640" stroke="${accent}" stroke-opacity=".045"/><path d="M500 0v360M560 0v360" stroke="${accent}" stroke-opacity=".08"/>`,
  },
  synthwave: {
    label: "Synthwave",
    bg: "#17042e",
    accent: "#ff4fd8",
    text: "#fff4ff",
    sub: "#58e7ff",
    pattern: (accent, sub, bg) => `<circle cx="520" cy="112" r="78" fill="${accent}" opacity=".9"/><path d="M438 98h164M438 114h164M444 130h152M456 146h128" stroke="${bg}" stroke-width="6"/><path d="M0 250h640M0 280h640M0 310h640M0 340h640" stroke="${sub}" stroke-opacity=".22"/><path d="M320 246 40 360M320 246 140 360M320 246 240 360M320 246 320 360M320 246 400 360M320 246 500 360M320 246 600 360" stroke="${accent}" stroke-opacity=".24"/>`,
  },
  blueprint: {
    label: "Blueprint",
    bg: "#0a2a56",
    accent: "#cfe6ff",
    text: "#ffffff",
    sub: "#9dc4f5",
    pattern: (accent) => `<defs><pattern id="bp" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${accent}" stroke-opacity=".16"/></pattern></defs><rect width="640" height="360" fill="url(#bp)"/><path d="M22 22h34M22 22v34M618 22h-34M618 22v34M22 338h34M22 338v-34M618 338h-34M618 338v-34" stroke="${accent}" stroke-opacity=".65" stroke-width="2"/>`,
  },
  paper: {
    label: "Paper zine",
    bg: "#f3eee0",
    accent: "#d63b2f",
    text: "#141414",
    sub: "#5b5548",
    pattern: (accent) => `<path d="M0 90h640M0 180h640M0 270h640" stroke="#d8d0bd"/><rect x="14" y="14" width="612" height="332" fill="none" stroke="#151515" stroke-width="3"/><circle cx="556" cy="78" r="36" fill="none" stroke="${accent}" stroke-width="6" opacity=".8"/><path d="M534 78h44M556 56v44" stroke="${accent}" stroke-width="6" opacity=".8"/>`,
  },
  glitch: {
    label: "Glitch",
    bg: "#08080d",
    accent: "#00f0ff",
    text: "#ffffff",
    sub: "#ff4fd8",
    pattern: (accent, sub) => `<rect x="0" y="56" width="640" height="14" fill="${accent}" opacity=".16"/><rect x="0" y="284" width="640" height="10" fill="${sub}" opacity=".18"/><path d="M0 124h210M456 124h184M0 246h142M398 246h242" stroke="${accent}" stroke-opacity=".32" stroke-width="2"/><rect x="558" y="96" width="42" height="148" fill="${accent}" opacity=".14"/>`,
  },
};
const THUMB_PRESET_ORDER = ["terminal", "synthwave", "amber", "blueprint", "paper", "glitch"];

const LANG_ICONS = {
  Bash: ">_",
  Zsh: ">_",
  Python: "py",
  JavaScript: "JS",
  TypeScript: "TS",
  Ruby: "rb",
  Perl: "pl",
  Lua: "lua",
  C: "C",
  "C++": "C++",
  Go: "go",
  Rust: "rs",
  PHP: "php",
  HTML: "</>",
  CSS: "{ }",
};

function defaultThumbIcon(language) {
  return LANG_ICONS[language] || "</>";
}

function xmlEsc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function normalizeHexColor(value, fallback) {
  const v = String(value ?? "").trim();
  return /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;
}

function truncateText(value, max) {
  const chars = Array.from(String(value ?? "").trim());
  return chars.length > max ? `${chars.slice(0, Math.max(0, max - 1)).join("")}…` : chars.join("");
}

function wrapThumbTitle(rawTitle, maxChars = 18, maxLines = 2) {
  const words = String(rawTitle || "Untitled script")
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .filter(Boolean);
  const lines = [];
  let line = "";
  let overflow = false;

  outer: for (const word of words) {
    if (!line) {
      let rest = word;
      while (rest.length > maxChars) {
        if (lines.length >= maxLines) {
          overflow = true;
          break outer;
        }
        lines.push(rest.slice(0, maxChars));
        rest = rest.slice(maxChars);
      }
      if (lines.length >= maxLines) {
        overflow = true;
        break;
      }
      line = rest;
      continue;
    }
    if (`${line} ${word}`.length <= maxChars) {
      line += ` ${word}`;
      continue;
    }
    if (lines.length >= maxLines - 1) {
      lines.push(line);
      line = "";
      overflow = true;
      break;
    }
    lines.push(line);
    line = "";
    let rest = word;
    while (rest.length > maxChars) {
      lines.push(rest.slice(0, maxChars));
      rest = rest.slice(maxChars);
      if (lines.length >= maxLines && rest) {
        overflow = true;
        break outer;
      }
    }
    if (lines.length >= maxLines) {
      overflow = true;
      break;
    }
    line = rest;
  }

  if (overflow) {
    const out = lines.slice(0, maxLines);
    if (!out.length) out.push(line || "Untitled script");
    let last = out[out.length - 1];
    if (last.length >= maxChars) last = last.slice(0, maxChars - 1);
    out[out.length - 1] = `${last}…`;
    return out;
  }
  if (line) lines.push(line);
  if (!lines.length) lines.push("Untitled script");
  return lines;
}

function base64Utf8(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function buildThumbSvg({ title, description, language, fileName, presetId, accent, icon, caption }) {
  const preset = THUMB_PRESETS[presetId] || THUMB_PRESETS.terminal;
  const accentColor = normalizeHexColor(accent, preset.accent);
  const titleLines = wrapThumbTitle(title);
  const cap = truncateText(oneLine(caption) || oneLine(description), 64);
  const iconText = truncateText(oneLine(icon) || defaultThumbIcon(language), 4);
  const titleSize = titleLines.length > 1 ? 36 : 44;
  const startY = titleLines.length > 1 ? 176 : 198;
  const lineHeight = Math.round(titleSize * 1.12);
  const tspans = titleLines
    .map((line, i) => `<tspan x="52" dy="${i === 0 ? 0 : lineHeight}">${xmlEsc(line)}</tspan>`)
    .join("");
  const iconWidth = Math.min(140, 22 + Array.from(iconText).length * 30);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${THUMB_W}" height="${THUMB_H}" viewBox="0 0 ${THUMB_W} ${THUMB_H}"><rect width="${THUMB_W}" height="${THUMB_H}" fill="${preset.bg}"/>${preset.pattern(accentColor, preset.sub, preset.bg)}<text x="588" y="66" text-anchor="end" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="13" letter-spacing="2" fill="${preset.sub}" opacity=".9">${xmlEsc(String(language || "").toUpperCase())}</text><text x="52" y="108" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="50" font-weight="700" fill="${accentColor}">${xmlEsc(iconText)}</text><rect x="52" y="122" width="${iconWidth}" height="4" rx="2" fill="${accentColor}"/><text x="52" y="${startY}" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="${titleSize}" font-weight="800" fill="${preset.text}">${tspans}</text><text x="52" y="272" font-family="ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" fill="${preset.sub}">${xmlEsc(cap)}</text><text x="52" y="328" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="12" fill="${preset.sub}" opacity=".7">0x00con${fileName ? ` / ${xmlEsc(fileName)}` : ""}</text></svg>`;
  return `data:image/svg+xml;base64,${base64Utf8(svg)}`;
}

function buildUploadedThumb({ img, title, description, language, fileName, accent, icon, caption }) {
  if (!img) return "";
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return "";
  const preset = THUMB_PRESETS.terminal;
  const accentColor = normalizeHexColor(accent, preset.accent);
  const canvas = document.createElement("canvas");
  canvas.width = THUMB_W;
  canvas.height = THUMB_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const scale = Math.max(THUMB_W / iw, THUMB_H / ih);
  const sw = THUMB_W / scale;
  const sh = THUMB_H / scale;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, THUMB_W, THUMB_H);

  const grad = ctx.createLinearGradient(0, 0, 0, THUMB_H);
  grad.addColorStop(0, "rgba(0,0,0,.16)");
  grad.addColorStop(0.45, "rgba(0,0,0,.3)");
  grad.addColorStop(1, "rgba(0,0,0,.82)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, THUMB_W, THUMB_H);

  const iconText = truncateText(oneLine(icon) || defaultThumbIcon(language), 4);
  const titleLines = wrapThumbTitle(title);
  const cap = truncateText(oneLine(caption) || oneLine(description), 64);

  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, THUMB_W, 6);
  ctx.textBaseline = "alphabetic";
  ctx.shadowColor = "rgba(0,0,0,.65)";
  ctx.shadowBlur = 10;

  ctx.font = "700 13px ui-monospace, Menlo, Consolas, monospace";
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,.88)";
  ctx.fillText(String(language || "").toUpperCase(), 588, 66);
  ctx.textAlign = "left";

  ctx.font = "700 50px ui-monospace, Menlo, Consolas, monospace";
  ctx.fillStyle = accentColor;
  ctx.fillText(iconText, 52, 108);
  ctx.shadowBlur = 0;
  ctx.fillRect(52, 122, Math.min(140, 22 + Array.from(iconText).length * 30), 4);
  ctx.shadowBlur = 10;

  const titleSize = titleLines.length > 1 ? 36 : 44;
  const startY = titleLines.length > 1 ? 176 : 198;
  const lineHeight = Math.round(titleSize * 1.12);
  ctx.font = `800 ${titleSize}px ui-monospace, Menlo, Consolas, monospace`;
  ctx.fillStyle = "#ffffff";
  titleLines.forEach((line, i) => ctx.fillText(line, 52, startY + i * lineHeight));

  ctx.font = "16px ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,.86)";
  ctx.fillText(cap, 52, 272);

  ctx.font = "12px ui-monospace, Menlo, Consolas, monospace";
  ctx.fillStyle = "rgba(255,255,255,.6)";
  ctx.fillText(`0x00con${fileName ? ` / ${fileName}` : ""}`, 52, 328);

  let quality = 0.62;
  let dataUrl = canvas.toDataURL("image/jpeg", quality);
  while (dataUrl.length > 70000 && quality > 0.3) {
    quality -= 0.08;
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }
  return dataUrl;
}

/* ---------- syntax highlighting (tiny, dependency-free) ---------- */

const KEYWORDS = {
  Bash: "if|then|else|elif|fi|for|in|do|done|while|until|case|esac|function|return|exit|local|export|echo|read|set",
  Zsh: "if|then|else|elif|fi|for|in|do|done|while|until|case|esac|function|return|exit|local|export|echo|read|set",
  Python:
    "and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|True|False|try|while|with|yield",
  JavaScript:
    "async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|false|finally|for|from|function|if|import|in|instanceof|let|new|null|of|return|static|super|switch|this|throw|true|try|typeof|undefined|var|void|while|yield",
};
KEYWORDS.TypeScript = KEYWORDS.JavaScript;

const STRING_RE = [
  '"""[\\s\\S]*?"""',
  "'''[\\s\\S]*?'''",
  '"(?:\\\\.|[^"\\\\\\n])*"',
  "'(?:\\\\.|[^'\\\\\\n])*'",
  '`(?:\\\\.|[^`\\\\])*`',
].join("|");

function highlight(code, language) {
  const hashComments = language === "Python" || language === "Bash" || language === "Zsh" || language === "Ruby";
  const parts = [
    { cls: "tok-comment", re: hashComments ? "#[^\\n]*" : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/" },
    { cls: "tok-string", re: STRING_RE },
    { cls: "tok-number", re: "\\b\\d+(?:\\.\\d+)?\\b" },
  ];
  if (language === "Bash" || language === "Zsh") {
    parts.push({ cls: "tok-var", re: "\\$\\w+|\\$\\{[^}]+\\}" });
  }
  if (KEYWORDS[language]) {
    parts.push({ cls: "tok-keyword", re: `\\b(?:${KEYWORDS[language]})\\b` });
  }

  const full = new RegExp(parts.map((p) => `(${p.re})`).join("|"), "g");
  let out = "";
  let last = 0;
  let match;
  while ((match = full.exec(code))) {
    if (match.index > last) out += esc(code.slice(last, match.index));
    const idx = parts.findIndex((_, i) => match[i + 1] !== undefined);
    const cls = parts[idx]?.cls ?? "";
    out += `<span class="${cls}">${esc(match[0])}</span>`;
    last = match.index + match[0].length;
    if (match[0].length === 0) full.lastIndex++;
  }
  if (last < code.length) out += esc(code.slice(last));
  return out;
}

/* ---------- data helpers ---------- */

function languages() {
  return [...new Set(state.scripts.map((s) => s.language))].sort();
}

function popularity(script) {
  return (state.copyCounts[script.id] || 0) * 3 + (state.openCounts[script.id] || 0);
}

function matches(script, query) {
  if (!query) return true;
  const haystack = [script.title, script.description, script.language, script.fileName, ...script.tags].join(" ").toLowerCase();
  return query.split(/\s+/).every((word) => haystack.includes(word));
}

function dateKey(value) {
  const str = String(value ?? "").trim();
  let match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(str);
  if (match) return `${match[3]}${match[1].padStart(2, "0")}${match[2].padStart(2, "0")}`;
  match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (match) return `${match[1]}${match[2]}${match[3]}`;
  return str;
}

function sortByDate(list) {
  return [...list].sort((a, b) => dateKey(b.date).localeCompare(dateKey(a.date)) || a.title.localeCompare(b.title));
}

/* ---------- rendering ---------- */

function renderStats() {
  const lines = state.scripts.reduce((sum, s) => sum + s.code.split("\n").length, 0);
  $("#stats").textContent = `${state.scripts.length} scripts in ${languages().length} languages ${lines} lines of code, baked into one flat scripts.json.`;
}

function renderHero() {
  const recent = sortByDate(state.scripts).slice(0, FEATURED_LIMIT);
  $("#heroTitle").textContent = `0x00con OWNS ${state.scripts.length} scripts, The observer is just another .service`;

  const pages = Math.ceil(recent.length / FEATURED_PAGE_SIZE);
  state.featuredPage = Math.min(state.featuredPage, Math.max(0, pages - 1));
  const start = state.featuredPage * FEATURED_PAGE_SIZE;
  const featured = recent.slice(start, start + FEATURED_PAGE_SIZE);
  $("#featured").innerHTML = featured
    .map(
      (s) => `<button type="button" class="feature" data-open="${esc(s.id)}" title="Open ${esc(s.title)}">
        ${miniWindow(s)}
        <span class="feature-label">${esc(s.title)}</span>
      </button>`,
    )
    .join("");

  $("#heroDots").innerHTML = Array.from(
    { length: pages },
    (_, i) =>
      `<button type="button" class="dot${i === state.featuredPage ? " active" : ""}" data-slide="${i}" aria-label="Show featured scripts page ${i + 1} of ${pages}" aria-current="${i === state.featuredPage ? "true" : "false"}"></button>`,
  ).join("");
  $("#heroDots").hidden = pages <= 1;

  const prevBtn = $("#heroPrev");
  const nextBtn = $("#heroNext");
  prevBtn.hidden = pages <= 1;
  nextBtn.hidden = pages <= 1;
  prevBtn.disabled = state.featuredPage <= 0;
  nextBtn.disabled = state.featuredPage >= pages - 1;
}

function cardHtml(script) {
  const copies = state.copyCounts[script.id] || 0;
  const tags = script.tags
    .slice(0, 3)
    .map((t) => `<span class="tag">#${esc(t)}</span>`)
    .join("");
  return `<article class="card" data-open="${esc(script.id)}" tabindex="0" role="button" aria-label="Open ${esc(script.title)}">
    <button class="card-title" type="button">${esc(script.title)}</button>
    <div class="card-top">
      <div class="card-thumb">${miniWindow(script)}</div>
      <p class="card-desc">${esc(script.description)}</p>
    </div>
    <div class="card-meta">
      <span class="meta-item">${ICON_CLOCK}${esc(script.date)}</span>
      <span class="lang-badge">${esc(script.language)}</span>
      ${tags}
      ${copies ? `<span class="meta-item">${ICON_COPY}${copies}×</span>` : ""}
    </div>
  </article>`;
}

function gridHtml(list) {
  return `<div class="grid">${list.map(cardHtml).join("")}</div>`;
}

function renderContent() {
  const content = $("#content");
  const query = state.query.trim().toLowerCase();
  const filtered = state.scripts.filter((s) => matches(s, query));

  let heading = "";
  let moreAction = "";
  let moreLabel = "";
  let body = "";

  if (query) {
    heading = `Results for “${state.query.trim()}” <span class="group-count">${filtered.length}</span>`;
    moreAction = "clear";
    moreLabel = "Clear search";
    const list = sortByDate(filtered);
    body = list.length
      ? gridHtml(list)
      : `<div class="empty"><strong>Nothing in the vault matches that.</strong>Try a different word, tag, or language.</div>`;
  } else if (state.view === "browse") {
    heading = "Browse by language";
    moreAction = "all";
    moreLabel = "All scripts →";
    const langs = languages();
    body = langs
      .map((lang) => {
        const list = sortByDate(state.scripts.filter((s) => s.language === lang));
        return `<div class="group">
          <h3 class="group-head">${esc(lang)} <span class="group-count">${list.length}</span></h3>
          ${gridHtml(list)}
        </div>`;
      })
      .join("");
  } else {
    let list;
    if (state.view === "popular") {
      heading = "Popular scripts";
      moreAction = "all";
      moreLabel = "All scripts →";
      list = [...filtered].sort(
        (a, b) => popularity(b) - popularity(a) || dateKey(b.date).localeCompare(dateKey(a.date)) || a.title.localeCompare(b.title),
      );
    } else if (state.view === "all") {
      heading = "All scripts";
      list = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    } else {
      heading = "Recently added";
      moreAction = "all";
      moreLabel = "All scripts →";
      list = sortByDate(filtered);
    }
    body = list.length
      ? gridHtml(list)
      : `<div class="empty"><strong>The vault is empty.</strong>Drop a script into <code>scripts/&lt;language&gt;/</code>, add a header, and run <code>node build.mjs</code>.</div>`;
  }

  const moreHtml = moreAction
    ? `<button type="button" class="more" data-more="${moreAction}">${esc(moreLabel)}</button>`
    : "";

  content.innerHTML = `<div class="section-head"><h2>${heading}</h2>${moreHtml}</div>${body}`;
}

function updatePills() {
  $$(".pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.view === state.view && !state.query.trim());
  });
}

function renderAll() {
  renderStats();
  renderHero();
  renderContent();
  updatePills();
}

/* ---------- modal ---------- */

const overlay = $("#overlay");
let lastFocused = null;

function closeOverlay() {
  if (overlay.hidden) return;
  overlay.hidden = true;
  overlay.innerHTML = "";
  document.body.classList.remove("no-scroll");
  lastFocused?.focus?.();
  lastFocused = null;
  renderContent();
}

function openOverlay(html, title) {
  if (overlay.hidden) lastFocused = document.activeElement;
  overlay.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="modal-titlebar">
      <button type="button" class="modal-close" aria-label="Close" data-close></button>
      <span class="modal-title">${esc(title)}</span>
    </div>
    ${html}
  </div>`;
  overlay.hidden = false;
  document.body.classList.add("no-scroll");
  $(".modal-close", overlay)?.focus();
}

function openScript(id) {
  const script = state.scripts.find((s) => s.id === id);
  if (!script) return;

  state.openCounts[id] = (state.openCounts[id] || 0) + 1;
  saveStore("vault-opens", state.openCounts);

  const lines = script.code.split("\n").length;
  const gutter = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
  const copies = state.copyCounts[id] || 0;
  const tags = script.tags.map((t) => `<span class="modal-tag">#${esc(t)}</span>`).join("");
  const run = script.run
    ? `<div class="modal-run"><span class="label">RUN</span><span>${esc(script.run)}</span></div>`
    : "";
  const thumb = thumbnailSrc(script.thumbnail);
  const modalThumb = thumb
    ? `<div class="modal-thumb"><img class="thumb-img" src="${esc(thumb)}" alt="Thumbnail for ${esc(script.title)}" /></div>`
    : "";

  const body = `<div class="modal-scroll">
    <div class="modal-head">
      <h2>${esc(script.title)}</h2>
      <span class="lang-badge">${esc(script.language)}</span>
    </div>
    ${modalThumb}
    <p class="modal-desc">${esc(script.description)}</p>
    ${tags ? `<div class="modal-tags">${tags}</div>` : ""}
    ${run}
    <div class="code-head">
      <span class="filepath">${esc(script.file)}</span>
      <button type="button" class="mac-btn" data-copy>${ICON_COPY}<span>Copy</span></button>
    </div>
    <div class="code-wrap">
      <pre class="code-gutter" aria-hidden="true">${gutter}</pre>
      <pre class="code-pre"><code>${highlight(script.code, script.language)}</code></pre>
    </div>
    <div class="modal-foot">
      <span>added ${esc(script.date)} · ${lines} lines</span>
      <span data-copy-count>${copies ? `copied ${copies}×` : "never copied yet"}</span>
    </div>
  </div>`;

  openOverlay(body, script.fileName);

  const copyBtn = $("[data-copy]", overlay);
  copyBtn?.addEventListener("click", async () => {
    const ok = await copyText(script.code);
    if (!ok) return;
    state.copyCounts[id] = (state.copyCounts[id] || 0) + 1;
    saveStore("vault-copies", state.copyCounts);
    copyBtn.classList.add("copied");
    $("span", copyBtn).textContent = "Copied!";
    const countEl = $("[data-copy-count]", overlay);
    if (countEl) countEl.textContent = `copied ${state.copyCounts[id]}×`;
    setTimeout(() => {
      copyBtn.classList.remove("copied");
      $("span", copyBtn).textContent = "Copy";
    }, 1600);
  });
}

function openAbout() {
  const body = `<div class="modal-scroll about-body">
    <p><strong>0x00con</strong> is a tiny static site for useful, weird, and slightly haunted scripts. everything lives in the repo's <code>scripts/</code> folder no database, no backend.</p>
    <p>to add one, drop a file into <code>scripts/&lt;language&gt;/</code> with a header like:</p>
    <pre># @title: My script
# @description: What it does, in one line.
# @tags: fun, bash
# @thumbnail: assets/thumbnails/my-script.png (optional)
# @run: ./my-script.sh (or any other lang u like)
# @date: MM/DD/YYYY</pre>
    <p>the submit form also has a thumbnail maker: pick a style, tweak the icon and colors or upload a picture, and it gets saved with your script. you can also drop an image into <code>assets/thumbnails/</code> named after your script or point <code>@thumbnail</code> at it.</p>
    <p>then run <code>node build.mjs</code> (or just push github actions bakes and deploys it) and it shows up here.</p>
    <p class="about-links">
      <button type="button" class="link-btn" data-open-submit>Submit a script</button>
      <span aria-hidden="true">·</span>
      <a href="https://github.com/Leich0/little_aca_of_Wonders/issues/new?template=feedback.yml" target="_blank" rel="noopener">Send your feedback</a>
    </p>
    <p class="about-join">and yeah u can join us by adding some simple and ridiculous scripts that you have made the first time u started to code&nbsp;<span class="about-join-emoji" aria-hidden="true">✨</span></p>
    <p>the only rule is JUST DON'T USE AI :)</p>
  </div>`;
  openOverlay(body, "About 0x00con");
}

/* ---------- submit a script ---------- */

let rawName = "";
const REPO_NEW_FILE_BASE = "https://github.com/Leich0/little_aca_of_Wonders/new/main";
const MAX_PREFILL_URL = 7000;

const SUBMIT_LANGS = {
  bash: {
    label: "Bash",
    folder: "bash",
    ext: ".sh",
    comment: "#",
    sample: '#!/usr/bin/env bash\necho "hello world"',
    file: "scream.sh",
    run: './scream.sh echo "hello world"',
  },
  zsh: {
    label: "Zsh",
    folder: "zsh",
    ext: ".zsh",
    comment: "#",
    sample: '#!/usr/bin/env zsh\necho "hello world"',
    file: "scream.zsh",
    run: "./scream.zsh",
  },
  python: {
    label: "Python",
    folder: "python",
    ext: ".py",
    comment: "#",
    sample: '#!/usr/bin/env python3\nprint("hello world")',
    file: "scream.py",
    run: "python3 scream.py",
  },
  javascript: {
    label: "JavaScript",
    folder: "js",
    ext: ".js",
    comment: "//",
    sample: '#!/usr/bin/env node\nconsole.log("hello world");',
    file: "scream.js",
    run: "node scream.js",
  },
  typescript: {
    label: "TypeScript",
    folder: "ts",
    ext: ".ts",
    comment: "//",
    sample: 'const message: string = "hello world";\nconsole.log(message);',
    file: "scream.ts",
    run: "npx tsx scream.ts",
  },
  ruby: {
    label: "Ruby",
    folder: "ruby",
    ext: ".rb",
    comment: "#",
    sample: '#!/usr/bin/env ruby\nputs "hello world"',
    file: "scream.rb",
    run: "ruby scream.rb",
  },
  lua: {
    label: "Lua",
    folder: "lua",
    ext: ".lua",
    comment: "--",
    sample: 'print("hello world")',
    file: "scream.lua",
    run: "lua scream.lua",
  },
  c: {
    label: "C",
    folder: "c",
    ext: ".c",
    comment: "//",
    sample: '#include <stdio.h>\n\nint main(void) {\n  printf("hello world\\n");\n  return 0;\n}',
    file: "scream.c",
    run: "gcc scream.c -o scream && ./scream",
  },
  cpp: {
    label: "C++",
    folder: "cpp",
    ext: ".cpp",
    comment: "//",
    sample: '#include <iostream>\n\nint main() {\n  std::cout << "hello world\\n";\n  return 0;\n}',
    file: "scream.cpp",
    run: "g++ scream.cpp -o scream && ./scream",
  },
  go: {
    label: "Go",
    folder: "go",
    ext: ".go",
    comment: "//",
    sample: 'package main\n\nimport "fmt"\n\nfunc main() {\n  fmt.Println("hello world")\n}',
    file: "scream.go",
    run: "go run scream.go",
  },
  rust: {
    label: "Rust",
    folder: "rust",
    ext: ".rs",
    comment: "//",
    sample: 'fn main() {\n    println!("hello world");\n}',
    file: "scream.rs",
    run: "rustc scream.rs && ./scream",
  },
  perl: {
    label: "Perl",
    folder: "perl",
    ext: ".pl",
    comment: "#",
    sample: '#!/usr/bin/env perl\nprint "hello world\\n";',
    file: "scream.pl",
    run: "perl scream.pl",
  },
  php: {
    label: "PHP",
    folder: "php",
    ext: ".php",
    comment: "//",
    sample: '<?php\necho "hello world\\n";',
    file: "scream.php",
    run: "php scream.php",
  },
};

function oneLine(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function slugFileName(rawName, title, spec) {
  let base = oneLine(rawName) || oneLine(title) || "script";
  base = base.split(/[\\/]/).pop().toLowerCase();
  base = base.replace(/\s+/g, "-").replace(/[^a-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^[-.]+|[-.]+$/g, "");
  if (!base) base = "script";
  if (!base.endsWith(spec.ext)) {
    base = base.replace(/\.[a-z0-9]+$/i, "");
    base += spec.ext;
  }
  return base;
}

function buildScriptFile({ title, description, language, tags, run, code, thumbnail = "", rawName = "" }) {
  const spec = SUBMIT_LANGS[language] || SUBMIT_LANGS.bash;
  const now = new Date();
  const date = `${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")}/${now.getFullYear()}`;
  const cleanTags = String(tags ?? "")
    .split(",")
    .map((tag) => oneLine(tag).replace(/^#+/, ""))
    .filter(Boolean)
    .join(", ");
  const cleanThumb = String(thumbnail ?? "").replace(/[\r\n]+/g, "").trim();
  const header = [
    `${spec.comment} @title: ${oneLine(title)}`,
    `${spec.comment} @description: ${oneLine(description)}`,
    cleanTags ? `${spec.comment} @tags: ${cleanTags}` : "",
    cleanThumb ? `${spec.comment} @thumbnail: ${cleanThumb}` : "",
    oneLine(run) ? `${spec.comment} @run: ${oneLine(run)}` : "",
    `${spec.comment} @date: ${date}`,
  ].filter(Boolean);

  const lines = String(code ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/^\n+|\n+$/g, "")
    .split("\n");
  const hasShebang = /^#!/.test(lines[0] || "");
  const body = hasShebang ? lines.slice(1) : lines;
  const content = [...(hasShebang ? [lines[0]] : []), ...header, "", ...body].join("\n") + "\n";
  return { content, fileName: slugFileName(rawName, title, spec), spec };
}

function openSubmit() {
  rawName = "";
  const options = Object.entries(SUBMIT_LANGS)
    .map(([id, spec]) => `<option value="${id}">${esc(spec.label)}</option>`)
    .join("");
  const presetOptions = THUMB_PRESET_ORDER.map(
    (id) => `<option value="${id}">${esc(THUMB_PRESETS[id].label)}</option>`,
  ).join("");
  const body = `<div class="modal-scroll submit-body">
    <p class="submit-intro">Fill this in and GitHub opens with the file ready to propose. No cloning, no issue wrangling it lands as a real pull request in <code>scripts/</code> with its <code>@</code>-headers baked in.</p>
    <form class="submit-form" id="submitForm" novalidate>
      <div class="submit-row two">
        <label>Script title
          <input name="title" required maxlength="80" placeholder="SCRIPT" autocomplete="off" />
        </label>
        <label>Language
          <select name="language">${options}</select>
        </label>
      </div>
      <label>What does it do?
        <input name="description" required maxlength="160" placeholder="Runs a command and yells the output in ALL CAPS." autocomplete="off" />
      </label>
      <div class="submit-row two">
        <label>Tags <span class="optional">optional</span>
          <input name="tags" placeholder="fun, prank, terminal" autocomplete="off" />
        </label>
        <label>How to run it <span class="optional">optional</span>
          <input name="run" autocomplete="off" />
        </label>
      </div>
      <label>File name <span class="optional">optional</span>
        <input name="filename" autocomplete="off" />
      </label>
      <p class="submit-path">Will be added as <code id="submitPath">scripts/bash/script.sh</code></p>
      <div class="thumb-studio" id="thumbStudio">
        <div class="thumb-studio-head">
          <label class="thumb-toggle">
            <input type="checkbox" name="useThumb" checked />
            <span>Add a card thumbnail</span>
          </label>
          <div class="thumb-studio-tools">
            <label class="mini-btn thumb-upload">
              Upload image
              <input type="file" name="thumbFile" accept="image/*" />
            </label>
            <button type="button" class="mini-btn" id="thumbClearImage" hidden>Use generated style</button>
          </div>
        </div>
        <div class="thumb-studio-grid">
          <div class="thumb-preview">
            <img id="thumbPreview" alt="Thumbnail preview" />
          </div>
          <div class="thumb-controls">
            <label>Style
              <select name="thumbPreset">${presetOptions}</select>
            </label>
            <div class="submit-row two">
              <label>Icon <span class="optional">optional</span>
                <input name="thumbIcon" maxlength="8" placeholder=">_" autocomplete="off" />
              </label>
              <label>Accent
                <input type="color" name="thumbAccent" value="${THUMB_PRESETS.terminal.accent}" />
              </label>
            </div>
            <label>Caption <span class="optional">defaults to description</span>
              <input name="thumbCaption" maxlength="90" autocomplete="off" />
            </label>
            <div class="thumb-controls-foot">
              <button type="button" class="mini-btn" id="thumbShuffle">Shuffle style</button>
              <button type="button" class="mini-btn" id="thumbReset">Reset</button>
            </div>
          </div>
        </div>
        <p class="thumb-hint">Generated thumbnails are saved into the script's <code>@thumbnail</code> header, so they show up as soon as your pull request lands.</p>
      </div>
      <label>The script
        <textarea name="code" rows="10" required spellcheck="false"></textarea>
      </label>
      <div class="submit-actions">
        <button type="submit" class="mac-btn">Open GitHub to propose →</button>
        <span class="submit-hint">You review the file on GitHub before anything is committed.</span>
      </div>
      <p class="submit-notice" id="submitNotice" hidden></p>
    </form>
  </div>`;

  openOverlay(body, "Submit a script");

  const form = $("#submitForm", overlay);
  const codeInput = $('textarea[name="code"]', form);
  const fileInput = $('input[name="filename"]', form);
  const runInput = $('input[name="run"]', form);
  const thumbStudio = $("#thumbStudio", overlay);
  const thumbPreview = $("#thumbPreview", overlay);
  const thumbToggle = form.elements.useThumb;
  const thumbPreset = form.elements.thumbPreset;
  const thumbAccent = form.elements.thumbAccent;
  const thumbIcon = form.elements.thumbIcon;
  const thumbCaption = form.elements.thumbCaption;
  const thumbFileInput = form.elements.thumbFile;
  const thumbClearImage = $("#thumbClearImage", overlay);
  const uploaded = { img: null };

  const updatePath = () => {
    const data = new FormData(form);
    const spec = SUBMIT_LANGS[data.get("language")] || SUBMIT_LANGS.bash;
    const fileName = slugFileName(data.get("filename") || rawName, data.get("title"), spec);
    $("#submitPath", overlay).textContent = `scripts/${spec.folder}/${fileName}`;
    codeInput.placeholder = spec.sample;
    fileInput.placeholder = spec.file;
    runInput.placeholder = spec.run;
    thumbIcon.placeholder = defaultThumbIcon(spec.label);
  };

  const getThumbConfig = () => {
    const data = new FormData(form);
    const languageId = data.get("language") || "bash";
    const spec = SUBMIT_LANGS[languageId] || SUBMIT_LANGS.bash;
    const title = oneLine(data.get("title")) || "Untitled script";
    const description = oneLine(data.get("description"));
    const fileName = slugFileName(data.get("filename") || rawName, title, spec);
    const presetId = data.get("thumbPreset") || "terminal";
    const preset = THUMB_PRESETS[presetId] || THUMB_PRESETS.terminal;
    return {
      title,
      description,
      language: spec.label,
      fileName,
      presetId,
      accent: normalizeHexColor(data.get("thumbAccent"), preset.accent),
      icon: Array.from(oneLine(data.get("thumbIcon"))).slice(0, 4).join(""),
      caption: oneLine(data.get("thumbCaption")),
    };
  };

  const renderThumbPreview = (cfg) => {
    if (uploaded.img) {
      const uploadedData = buildUploadedThumb({ ...cfg, img: uploaded.img });
      if (uploadedData) return uploadedData;
    }
    return buildThumbSvg(cfg);
  };

  const updateThumb = () => {
    thumbStudio.classList.toggle("is-off", !thumbToggle.checked);
    thumbPreview.src = renderThumbPreview(getThumbConfig());
    thumbClearImage.hidden = !uploaded.img;
  };

  const loadThumbUpload = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        uploaded.img = image;
        updateThumb();
      };
      image.onerror = () => {
        uploaded.img = null;
        updateThumb();
      };
      image.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  const handleFormChange = (e) => {
    if (e.target.name === "filename") rawName = e.target.value;
    if (e.target.name === "thumbPreset") {
      const preset = THUMB_PRESETS[e.target.value] || THUMB_PRESETS.terminal;
      thumbAccent.value = preset.accent;
    }
    updatePath();
    updateThumb();
  };

  form.addEventListener("input", handleFormChange);
  form.addEventListener("change", (e) => {
    if (e.target.name === "thumbFile") {
      loadThumbUpload(e.target.files?.[0]);
      return;
    }
    handleFormChange(e);
  });

  thumbClearImage.addEventListener("click", () => {
    uploaded.img = null;
    thumbFileInput.value = "";
    updateThumb();
  });

  $("#thumbReset", overlay).addEventListener("click", () => {
    uploaded.img = null;
    thumbFileInput.value = "";
    thumbToggle.checked = true;
    thumbPreset.value = "terminal";
    thumbAccent.value = THUMB_PRESETS.terminal.accent;
    thumbIcon.value = "";
    thumbCaption.value = "";
    updatePath();
    updateThumb();
  });

  $("#thumbShuffle", overlay).addEventListener("click", () => {
    const choices = THUMB_PRESET_ORDER.filter((id) => id !== thumbPreset.value);
    const next = choices[Math.floor(Math.random() * choices.length)] || "terminal";
    thumbPreset.value = next;
    thumbAccent.value = THUMB_PRESETS[next].accent;
    updateThumb();
  });

  updatePath();
  updateThumb();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const notice = $("#submitNotice", overlay);
    notice.hidden = true;
    const data = new FormData(form);
    const values = {
      title: oneLine(data.get("title")),
      description: oneLine(data.get("description")),
      language: data.get("language") || "bash",
      tags: data.get("tags"),
      run: data.get("run"),
      code: String(data.get("code") ?? ""),
    };

    if (!values.title || !values.description || !values.code.trim()) {
      notice.textContent = "Title, description, and the script itself are required.";
      notice.hidden = false;
      return;
    }

    const specForFile = SUBMIT_LANGS[values.language] || SUBMIT_LANGS.bash;
    const fileNameForThumb = slugFileName(data.get("filename") || rawName, values.title, specForFile);
    const thumbCfg = {
      ...getThumbConfig(),
      title: values.title,
      description: values.description,
      language: specForFile.label,
      fileName: fileNameForThumb,
    };
    const thumbnail = thumbToggle.checked ? renderThumbPreview(thumbCfg) : "";
    const { content, fileName, spec } = buildScriptFile({
      ...values,
      thumbnail,
      rawName: data.get("filename") || rawName,
    });
    const filePath = `scripts/${spec.folder}/${fileName}`;
    const fileQuery = `filename=${filePath.split("/").map(encodeURIComponent).join("/")}`;
    const fullUrl = `${REPO_NEW_FILE_BASE}?${fileQuery}&value=${encodeURIComponent(content)}`;

    if (fullUrl.length <= MAX_PREFILL_URL) {
      window.open(fullUrl, "_blank", "noopener");
      closeOverlay();
      return;
    }

    // Too long to prefill via URL: open the file page and hand the content to the clipboard instead.
    window.open(`${REPO_NEW_FILE_BASE}?${fileQuery}`, "_blank", "noopener");
    const copied = await copyText(content);
    notice.textContent = copied
      ? `That script (including its thumbnail) is too long to prefill in the URL, so GitHub opened with the file name ready and the full file is on your clipboard. Paste it into the editor.`
      : `That script (including its thumbnail) is too long to prefill in the URL. GitHub opened with the file name ready copy this script into the new file manually.`;
    notice.hidden = false;
  });
}

/* ---------- helpers & events ---------- */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

function setQuery(value, source) {
  state.query = value;
  const topSearch = $("#topSearch");
  if (topSearch && topSearch !== source) topSearch.value = value;
  renderContent();
  updatePills();
}

function setView(view) {
  state.view = view;
  renderContent();
  updatePills();
}

/* ---------- 0x00con Linux terminal ---------- */

const FS_HOME = "/home/visitor/0x00con";
const TERMINAL_COMMANDS = [
  ["search [query]", "filter scripts by title, tag, or language"],
  ["ls [path]", "list files and folders"],
  ["cd [path]", "change directory (try: cd scripts, cd ..)"],
  ["pwd", "print the current directory"],
  ["cat <file>", "print a file (try: cat README.md)"],
  ["clear", "clear the terminal"],
  ["help", "show this help"],
];

let terminalFS = null;
let terminalCwd = FS_HOME;
let terminalPrevCwd = FS_HOME;
let terminalHistoryIndex = 0;
let terminalDraft = "";
const terminalHistory = [];

function fsDir(children = {}) {
  return { type: "dir", children };
}

function fsFile(content, extra = {}) {
  return { type: "file", content, ...extra };
}

function createTerminalFS(scripts) {
  const scriptsDir = fsDir();
  for (const script of scripts) {
    const folder = script.folder || "misc";
    if (!scriptsDir.children[folder]) scriptsDir.children[folder] = fsDir();
    scriptsDir.children[folder].children[script.fileName] = fsFile(script.code, {
      executable: /^#!/.test(script.code),
      scriptId: script.id,
    });
  }

  const readme = [
    "# 0x00con",
    "",
    "A tiny vault of useful, weird, and slightly haunted scripts.",
    "",
    "Useful terminal commands:",
    "  ls scripts              list the scripts folders",
    "  cd scripts/bash         move into a folder",
    "  cat scripts.json        view the script index",
    "  search python           filter scripts from the terminal",
    "",
  ].join("\n");

  const vault = fsDir({
    "README.md": fsFile(readme),
    scripts: scriptsDir,
    "scripts.json": fsFile(JSON.stringify(scripts, null, 2) + "\n"),
  });

  return fsDir({
    home: fsDir({
      visitor: fsDir({ "0x00con": vault }),
    }),
  });
}

function normalizeFsPath(rawPath, base = terminalCwd) {
  let value = String(rawPath ?? "").trim();
  if (!value || value === "~") value = FS_HOME;
  else if (value.startsWith("~/")) value = FS_HOME + value.slice(1);
  else if (!value.startsWith("/")) value = `${base}/${value}`;

  const parts = [];
  for (const part of value.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return "/" + parts.join("/");
}

function getFsNode(absPath) {
  if (!terminalFS) return null;
  if (absPath === "/") return terminalFS;
  let node = terminalFS;
  for (const part of absPath.split("/").filter(Boolean)) {
    if (!node || node.type !== "dir" || !Object.prototype.hasOwnProperty.call(node.children, part)) return null;
    node = node.children[part];
  }
  return node;
}

function displayFsPath(absPath) {
  if (absPath === FS_HOME) return "~";
  if (absPath.startsWith(FS_HOME + "/")) return "~" + absPath.slice(FS_HOME.length);
  return absPath;
}

function splitCommandLine(line) {
  const tokens = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match;
  while ((match = re.exec(line))) tokens.push(match[1] ?? match[2] ?? match[3]);
  return tokens;
}

function terminalPromptHtml() {
  return `<span class="term-user">visitor@0x00con</span><span class="term-sep">:</span><span class="term-path">${esc(displayFsPath(terminalCwd))}</span><span class="term-sep">$</span>`;
}

function updateTerminalLocation() {
  const shown = displayFsPath(terminalCwd);
  const promptPath = $("#terminalPrompt .term-path");
  if (promptPath) promptPath.textContent = shown;
  const title = $("#terminalTitle");
  if (title) title.textContent = `visitor@0x00con: ${shown}`;
}

function terminalPrint(html, className = "") {
  const output = $("#terminalOutput");
  if (!output) return;
  const line = document.createElement("div");
  line.className = `term-line${className ? ` ${className}` : ""}`;
  line.innerHTML = html;
  output.append(line);
  output.scrollTop = output.scrollHeight;
}

function terminalFileLabel(name, node) {
  const cls = node.executable ? "term-exec" : /\.(md|json)$/i.test(name) ? "term-doc" : "";
  return cls ? `<span class="${cls}">${esc(name)}</span>` : esc(name);
}

function listDirectory(node, flags) {
  const entries = Object.entries(node.children).sort(([aName, aNode], [bName, bNode]) => {
    if (aNode.type !== bNode.type) return aNode.type === "dir" ? -1 : 1;
    return aName.localeCompare(bName);
  });
  if (!entries.length) return `<span class="term-muted">(empty)</span>`;

  if (flags.long) {
    return entries
      .map(([name, child]) => {
        const isDir = child.type === "dir";
        const perms = isDir ? "drwxr-xr-x" : child.executable ? "-rwxr-xr-x" : "-rw-r--r--";
        const size = isDir ? 4096 : new TextEncoder().encode(child.content ?? "").length;
        const label = isDir ? `<span class="term-dir">${esc(name)}</span>` : terminalFileLabel(name, child);
        return `<span class="term-perms">${perms}</span>  <span class="term-size">${String(size).padStart(6, " ")}</span>  ${label}`;
      })
      .join("\n");
  }

  return entries
    .map(([name, child]) => (child.type === "dir" ? `<span class="term-dir">${esc(name)}</span>` : terminalFileLabel(name, child)))
    .join("  ");
}

function terminalLs(args) {
  const flags = { long: false };
  const paths = [];
  for (const arg of args) {
    if (arg.startsWith("-") && paths.length === 0) {
      for (const flag of arg.slice(1)) {
        if (flag === "l") flags.long = true;
        else if (flag !== "a") {
          terminalPrint(`ls: invalid option -- '${esc(flag)}'`, "term-error");
          return;
        }
      }
    } else {
      paths.push(arg);
    }
  }
  if (!paths.length) paths.push(".");

  for (const raw of paths) {
    const abs = normalizeFsPath(raw);
    const node = getFsNode(abs);
    if (!node) {
      terminalPrint(`ls: cannot access '${esc(raw)}': No such file or directory`, "term-error");
      continue;
    }
    if (node.type === "dir") {
      terminalPrint(listDirectory(node, flags));
    } else {
      terminalPrint(terminalFileLabel(raw, node));
    }
  }
}

function terminalCd(args) {
  const target = args[0] ?? "~";
  const next = target === "-" ? terminalPrevCwd : normalizeFsPath(target);
  const node = getFsNode(next);
  if (!node) {
    terminalPrint(`cd: ${esc(target)}: No such file or directory`, "term-error");
    return;
  }
  if (node.type !== "dir") {
    terminalPrint(`cd: ${esc(target)}: Not a directory`, "term-error");
    return;
  }
  const previous = terminalCwd;
  terminalCwd = next;
  terminalPrevCwd = previous;
  updateTerminalLocation();
}

function terminalCat(args) {
  if (!args.length) {
    terminalPrint("cat: missing file operand", "term-error");
    return;
  }
  for (const raw of args) {
    if (raw.startsWith("-")) continue;
    const node = getFsNode(normalizeFsPath(raw));
    if (!node) {
      terminalPrint(`cat: ${esc(raw)}: No such file or directory`, "term-error");
    } else if (node.type === "dir") {
      terminalPrint(`cat: ${esc(raw)}: Is a directory`, "term-error");
    } else {
      terminalPrint(esc(node.content ?? ""), "term-file");
    }
  }
}

function clearTerminal() {
  const output = $("#terminalOutput");
  if (output) output.innerHTML = "";
}

function runTerminalCommand(rawLine) {
  terminalPrint(`${terminalPromptHtml()}&nbsp;<span class="term-command">${esc(rawLine)}</span>`);
  const tokens = splitCommandLine(rawLine);
  const command = tokens[0];
  const args = tokens.slice(1);
  if (!command) return;

  switch (command) {
    case "help":
      terminalPrint(`<span class="term-hint">Available commands</span>`);
      for (const [usage, description] of TERMINAL_COMMANDS) {
        terminalPrint(`  <span class="term-help-cmd">${esc(usage)}</span><span class="term-muted">${esc(description)}</span>`);
      }
      break;
    case "ls":
      terminalLs(args);
      break;
    case "cd":
      terminalCd(args);
      break;
    case "pwd":
      terminalPrint(esc(terminalCwd));
      break;
    case "cat":
      terminalCat(args);
      break;
    case "clear":
      clearTerminal();
      break;
    case "search": {
      const query = args.join(" ");
      if (!query) {
        if (state.query.trim()) {
          setQuery("", null);
          terminalPrint(`<span class="term-muted">Search cleared.</span>`);
        } else {
          terminalPrint(`<span class="term-muted">Usage: search &lt;query&gt;</span>`);
          terminalPrint(`<span class="term-muted">Try: search python, search bash, search fun</span>`);
        }
        break;
      }
      setQuery(query, null);
      const count = state.scripts.filter((s) => matches(s, query.toLowerCase())).length;
      terminalPrint(
        `<span class="term-muted">Searching for “${esc(query)}” — ${count} ${count === 1 ? "match" : "matches"} found below.</span>`,
      );
      requestAnimationFrame(() => $("#content")?.scrollIntoView({ behavior: "smooth", block: "start" }));
      break;
    }
    default:
      terminalPrint(`${esc(command)}: command not found`, "term-error");
      terminalPrint(`Type <span class="term-hint">help</span> to see available commands.`, "term-muted");
  }
}

function wireEvents() {
  document.addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (!(img instanceof HTMLImageElement) || !img.classList.contains("thumb-img")) return;
      const modalThumb = img.closest(".modal-thumb");
      if (modalThumb) {
        modalThumb.hidden = true;
        return;
      }
      const win = img.closest(".has-thumb");
      if (win) win.classList.add("thumb-broken");
    },
    true,
  );

  $("#pills").addEventListener("click", (e) => {
    const pill = e.target.closest(".pill");
    if (!pill) return;
    setView(pill.dataset.view);
  });

  $("#topSearchForm").addEventListener("submit", (e) => e.preventDefault());
  $("#topSearch").addEventListener("input", (e) => setQuery(e.target.value, e.target));

  const terminal = $("#terminal");
  const terminalInput = $("#terminalInput");
  const terminalBackdrop = $("#terminalBackdrop");
  const terminalTitlebar = $("#terminalTitlebar");
  const terminalMaximize = $("#terminalMaximize");
  let terminalDrag = null;
  let restoreDragStyle = null;

  const updateMaximizeControl = () => {
    const maximized = terminal.classList.contains("terminal-window--maximized");
    if (!terminalMaximize) return;
    terminalMaximize.setAttribute("aria-label", maximized ? "Restore terminal" : "Maximize terminal");
    terminalMaximize.title = maximized ? "Restore" : "Maximize";
  };

  const resetTerminalWindow = () => {
    terminal.classList.remove("terminal-window--dragged", "terminal-window--maximized");
    terminal.style.left = "";
    terminal.style.top = "";
    restoreDragStyle = null;
    updateMaximizeControl();
  };

  const setTerminalMaximized = (maximized) => {
    if (maximized === terminal.classList.contains("terminal-window--maximized")) return;
    if (maximized) {
      if (terminal.classList.contains("terminal-window--dragged")) {
        restoreDragStyle = { left: terminal.style.left, top: terminal.style.top };
        terminal.classList.remove("terminal-window--dragged");
      }
      terminal.style.left = "";
      terminal.style.top = "";
      terminal.classList.add("terminal-window--maximized");
    } else {
      terminal.classList.remove("terminal-window--maximized");
      if (restoreDragStyle) {
        terminal.style.left = restoreDragStyle.left;
        terminal.style.top = restoreDragStyle.top;
        terminal.classList.add("terminal-window--dragged");
        restoreDragStyle = null;
      }
    }
    updateMaximizeControl();
  };

  const hideTerminal = () => {
    if (terminal.hidden) return;
    terminal.hidden = true;
    terminalBackdrop.hidden = true;
    resetTerminalWindow();
    $("#terminalCta")?.focus({ preventScroll: true });
  };

  const minimizeTerminal = () => {
    if (terminal.hidden) return;
    terminal.hidden = true;
    terminalBackdrop.hidden = true;
    $("#terminalCta")?.focus({ preventScroll: true });
  };

  $("#terminalCta")?.addEventListener("click", () => {
    const wasHidden = terminal.hidden;
    terminal.hidden = false;
    terminalBackdrop.hidden = false;
    if (wasHidden) {
      terminal.classList.remove("terminal-window--attention");
      void terminal.offsetWidth;
      terminal.classList.add("terminal-window--attention");
      terminal.addEventListener("animationend", () => terminal.classList.remove("terminal-window--attention"), { once: true });
    }
    requestAnimationFrame(() => terminalInput.focus({ preventScroll: true }));
  });

  $("#terminalMinimize")?.addEventListener("click", minimizeTerminal);
  terminalMaximize?.addEventListener("click", () => {
    setTerminalMaximized(!terminal.classList.contains("terminal-window--maximized"));
  });
  $("#terminalClose")?.addEventListener("click", hideTerminal);

  terminalTitlebar?.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("button") || terminal.classList.contains("terminal-window--maximized")) return;
    const rect = terminal.getBoundingClientRect();
    terminalDrag = {
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
    };
    terminal.classList.add("terminal-window--dragged");
    terminal.style.left = `${rect.left}px`;
    terminal.style.top = `${rect.top}px`;
    terminalTitlebar.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  terminalTitlebar?.addEventListener("pointermove", (e) => {
    if (!terminalDrag) return;
    const minX = Math.min(0, 80 - terminalDrag.width);
    const maxX = window.innerWidth - 80;
    const minY = 0;
    const maxY = window.innerHeight - 44;
    const x = Math.min(Math.max(e.clientX - terminalDrag.offsetX, minX), maxX);
    const y = Math.min(Math.max(e.clientY - terminalDrag.offsetY, minY), maxY);
    terminal.style.left = `${x}px`;
    terminal.style.top = `${y}px`;
  });

  const endTerminalDrag = (e) => {
    if (!terminalDrag) return;
    if (terminalTitlebar.hasPointerCapture(e.pointerId)) terminalTitlebar.releasePointerCapture(e.pointerId);
    terminalDrag = null;
  };
  terminalTitlebar?.addEventListener("pointerup", endTerminalDrag);
  terminalTitlebar?.addEventListener("pointercancel", endTerminalDrag);

  terminal.addEventListener("click", (e) => {
    if (e.target.closest("input, button, a, label")) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && terminal.contains(selection.anchorNode)) return;
    terminalInput.focus();
  });

  $("#terminalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = terminalInput.value.trim();
    terminalInput.value = "";
    terminalDraft = "";
    terminalHistoryIndex = terminalHistory.length;
    if (!raw) return;
    if (terminalHistory[terminalHistory.length - 1] !== raw) terminalHistory.push(raw);
    terminalHistoryIndex = terminalHistory.length;
    runTerminalCommand(raw);
  });

  terminalInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      if (!terminalHistory.length) return;
      e.preventDefault();
      if (terminalHistoryIndex === terminalHistory.length) terminalDraft = terminalInput.value;
      terminalHistoryIndex = Math.max(0, terminalHistoryIndex - 1);
      terminalInput.value = terminalHistory[terminalHistoryIndex] ?? "";
      requestAnimationFrame(() => terminalInput.setSelectionRange(terminalInput.value.length, terminalInput.value.length));
    } else if (e.key === "ArrowDown") {
      if (terminalHistoryIndex >= terminalHistory.length) return;
      e.preventDefault();
      terminalHistoryIndex = Math.min(terminalHistory.length, terminalHistoryIndex + 1);
      terminalInput.value = terminalHistoryIndex === terminalHistory.length ? terminalDraft : terminalHistory[terminalHistoryIndex];
      requestAnimationFrame(() => terminalInput.setSelectionRange(terminalInput.value.length, terminalInput.value.length));
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault();
      clearTerminal();
    }
  });

  $("#terminalHints")?.addEventListener("click", (e) => {
    const hint = e.target.closest("[data-terminal-command]");
    if (!hint) return;
    terminalInput.value = hint.dataset.terminalCommand;
    $("#terminalForm").requestSubmit();
    terminalInput.focus({ preventScroll: true });
  });

  const openFromEvent = (e) => {
    const target = e.target.closest("[data-open]");
    if (!target) return;
    openScript(target.dataset.open);
  };

  $("#featured").addEventListener("click", openFromEvent);

  $("#heroDots").addEventListener("click", (e) => {
    const dot = e.target.closest(".dot[data-slide]");
    if (!dot) return;
    const page = Number(dot.dataset.slide);
    if (!Number.isInteger(page) || page === state.featuredPage) return;
    state.featuredPage = page;
    renderHero();
  });

  const stepHero = (delta) => {
    const pages = Math.ceil(Math.min(state.scripts.length, FEATURED_LIMIT) / FEATURED_PAGE_SIZE);
    const page = Math.min(Math.max(0, state.featuredPage + delta), Math.max(0, pages - 1));
    if (page === state.featuredPage) return;
    state.featuredPage = page;
    renderHero();
  };
  $("#heroPrev").addEventListener("click", () => stepHero(-1));
  $("#heroNext").addEventListener("click", () => stepHero(1));

  $("#content").addEventListener("click", (e) => {
    const more = e.target.closest("[data-more]");
    if (more) {
      if (more.dataset.more === "clear") {
        setQuery("", null);
      } else {
        setView("all");
      }
      return;
    }
    openFromEvent(e);
  });

  $("#content").addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".card[data-open]");
    if (!card) return;
    e.preventDefault();
    openScript(card.dataset.open);
  });

  overlay.addEventListener("click", (e) => {
    const submitTrigger = e.target.closest("[data-open-submit]");
    if (submitTrigger) {
      e.preventDefault();
      openSubmit();
      return;
    }
    if (e.target === overlay || e.target.closest("[data-close]")) closeOverlay();
  });

  $("#openSubmit").addEventListener("click", openSubmit);

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!overlay.hidden) closeOverlay();
    else if (!$("#terminal").hidden) hideTerminal();
  });

  $("#aboutBtn").addEventListener("click", openAbout);

  $("#randomBtn").addEventListener("click", () => {
    if (!state.scripts.length) return;
    const pick = state.scripts[Math.floor(Math.random() * state.scripts.length)];
    openScript(pick.id);
  });

  $(".brand").addEventListener("click", (e) => {
    e.preventDefault();
    setQuery("", null);
    setView("recent");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function initClock() {
  const el = $("#menuClock");
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

function heroTimeOfDay(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 17 && hour < 21) return "evening";
  if (hour >= 21 || hour < 5) return "night";
  return "day";
}

function initHeroPattern() {
  const apply = () => {
    const time = heroTimeOfDay();
    if (document.documentElement.dataset.heroTime !== time) {
      document.documentElement.dataset.heroTime = time;
    }
  };
  apply();
  // keep the background in sync if the page stays open across a time boundary
  setInterval(apply, 60 * 1000);
  document.addEventListener("visibilitychange", apply);
}

async function init() {
  terminalFS = createTerminalFS([]);
  wireEvents();
  initClock();
  initHeroPattern();
  try {
    const res = await fetch("scripts.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("bad scripts.json");
    state.scripts = data;
    terminalFS = createTerminalFS(state.scripts);
    renderAll();
  } catch (err) {
    $("#stats").textContent = "Couldn't load scripts.json.";
    $("#featured").innerHTML = "";
    $("#content").innerHTML = `<div class="empty"><strong>The vault couldn't load its index.</strong>Run <code>node build.mjs</code> and serve the folder (e.g. <code>node build.mjs --serve</code>), then reload.</div>`;
  } finally {
    hideLoader();
  }
}

let loaderShownAt = performance.now();

function hideLoader() {
  const loader = $("#loader");
  if (!loader) return;
  const wait = Math.max(0, 700 - (performance.now() - loaderShownAt));
  setTimeout(() => {
    loader.classList.add("loader--hide");
    loader.setAttribute("aria-hidden", "true");
    loader.addEventListener("transitionend", () => loader.remove(), { once: true });
    const terminal = $("#terminal");
    if (terminal && !terminal.hidden) $("#terminalInput")?.focus({ preventScroll: true });
  }, wait);
}

init();
