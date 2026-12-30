// Turns the built page into one finished HTML file per language, with inlined CSS,
// preloaded fonts & hero image, JSON-LD structured data, robots.txt, sitemap.xml,
// llms.txt and 404.html, ready for browsers, search engines and AI crawlers.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const here = import.meta.dirname;
const base = process.env.SITE_BASE ?? "/";
const origin = process.env.SITE_ORIGIN ?? "https://niobiumhq.github.io";
const repo = "https://github.com/niobiumhq/windows";
const release = JSON.parse(readFileSync(join(here, "src/release.json"), "utf8"));
const downloadUrl = `${repo}/releases/download/v${release.version}/${release.file}`;
const { pages } = await import("./.ssr/server.js");
const dist = join(here, "dist");
const assetsDir = join(dist, "assets");
const assets = readdirSync(assetsDir);

let shell = readFileSync(join(dist, "index.html"), "utf8");

// Inline the built CSS into <head> to eliminate the render-blocking stylesheet request.
const cssMatch = shell.match(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/);
if (cssMatch) {
  const cssFile = cssMatch[1].slice(base.length);
  const css = readFileSync(join(dist, cssFile), "utf8");
  shell = shell.replace(cssMatch[0], `<style>${css}</style>`);
  rmSync(join(dist, cssFile), { force: true });
}

const latinFont = assets.find((f) => f.startsWith("inter-latin-opsz-normal-") && f.endsWith(".woff2"));
const showFont = assets.find((f) => f.startsWith("archivo-latin-") && !f.startsWith("archivo-latin-ext-") && f.endsWith(".woff2"));
const latinExtFont = assets.find((f) => f.startsWith("inter-latin-ext-opsz-normal-") && f.endsWith(".woff2"));

const pathOf = (lang) => (lang === "en" ? "" : `${lang}/`);
const urlOf = (lang) => `${origin}${base}${pathOf(lang)}`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, "\\u003c");
const OG_LOCALE = { en: "en_US", pl: "pl_PL", de: "de_DE", es: "es_ES" };

const choose = `<script>
      (() => {
        const known = ${JSON.stringify(pages.map((p) => p.lang))};
        let want;
        try { want = localStorage.getItem("lang"); } catch {}
        want ??= navigator.languages.map((l) => l.toLowerCase().split("-")[0]).find((l) => known.includes(l));
        if (want && want !== "en" && known.includes(want)) location.replace(${JSON.stringify(base)} + want + "/" + location.hash);
      })();
    </script>`;

for (const { lang, title, description, ogImageAlt, faq, html } of pages) {
  const langChunk = assets.find((f) => f.startsWith(`${lang}-`) && f.endsWith(".js"));
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${origin}${base}#website`,
        name: "Niobium",
        url: `${origin}${base}`,
        inLanguage: pages.map((p) => p.lang),
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${origin}${base}#app`,
        name: "Niobium",
        description,
        url: urlOf(lang),
        downloadUrl,
        softwareVersion: release.version,
        operatingSystem: "Windows 10, Windows 11",
        applicationCategory: "DeveloperApplication",
        license: "https://opensource.org/licenses/MIT",
        isAccessibleForFree: true,
        inLanguage: lang,
        image: `${origin}${base}preview.png`,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.title,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.text,
          },
        })),
      },
    ],
  };

  const preloads = [
    showFont && `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/${showFont}" />`,
    latinFont && `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/${latinFont}" />`,
    lang === "pl" && latinExtFont && `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/${latinExtFont}" />`,
    `<link rel="preload" as="image" type="image/webp" fetchpriority="high" imagesrcset="${base}garden/night-660.webp 660w, ${base}garden/night.webp 1140w" imagesizes="(max-width: 720px) 88vw, 480px" />`,
    langChunk && `<link rel="modulepreload" crossorigin href="${base}assets/${langChunk}" />`,
  ].filter(Boolean);

  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${urlOf(lang)}" />`,
    ...pages.map((p) => `<link rel="alternate" hreflang="${p.lang}" href="${urlOf(p.lang)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${urlOf("en")}" />`,
    `<meta property="og:site_name" content="Niobium" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
    ...pages.filter((p) => p.lang !== lang).map((p) => `<meta property="og:locale:alternate" content="${OG_LOCALE[p.lang]}" />`),
    `<meta property="og:url" content="${urlOf(lang)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${origin}${base}preview.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${origin}${base}preview.png" />`,
    `<meta name="twitter:image:alt" content="${esc(ogImageAlt)}" />`,
    ...preloads,
    `<script type="application/ld+json">${jsonLd(schema)}</script>`,
  ].join("\n    ");

  const page = shell
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace("<!--head-->", () => head)
    .replace("<!--choose-->", () => (lang === "en" ? choose : ""))
    .replace("<!--app-->", () => html);
  mkdirSync(join(dist, pathOf(lang)), { recursive: true });
  writeFileSync(join(dist, pathOf(lang), "index.html"), page);
}

// robots.txt: explicitly welcomes search engines and AI crawlers.
writeFileSync(
  join(dist, "robots.txt"),
  [
    "User-agent: *",
    "Allow: /",
    "",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "",
    "User-agent: ClaudeBot",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    "User-agent: Google-Extended",
    "Allow: /",
    "",
    `Sitemap: ${origin}${base}sitemap.xml`,
    "",
  ].join("\n"),
);

// sitemap.xml with multilingual hreflang alternates.
const today = new Date().toISOString().slice(0, 10);
const alternates = [
  ...pages.map((p) => `    <xhtml:link rel="alternate" hreflang="${p.lang}" href="${urlOf(p.lang)}" />`),
  `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf("en")}" />`,
].join("\n");
writeFileSync(
  join(dist, "sitemap.xml"),
  [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
    ...pages.map(
      (p) =>
        `  <url>\n    <loc>${urlOf(p.lang)}</loc>\n    <lastmod>${today}</lastmod>\n${alternates}\n  </url>`,
    ),
    `</urlset>`,
    "",
  ].join("\n"),
);

// llms.txt: concise Markdown summary for AI assistants and search tools.
writeFileSync(
  join(dist, "llms.txt"),
  [
    "# Niobium",
    "",
    "> Free, open-source Windows desktop app that gives AI coding agents shared project memory in plain Markdown files inside your repository.",
    "",
    "Niobium lets AI agents (Claude Code, Codex, Antigravity, Grok Build (formerly Cursor), GitHub Copilot, Gemini CLI, and any agent that reads `AGENTS.md`) record what changed, what was decided, and what failed in a local `niobium/` folder. Humans review work, answer decision cards, enforce red lines, and undo individual changes without needing to know Git or code.",
    "",
    "## Key facts",
    "",
    "- **Platform:** Windows 10 and Windows 11",
    "- **Price & license:** Free and open source (MIT License)",
    "- **Privacy:** Local plain-text files next to your code; no account, no cloud server, no tracking",
    "- **Languages:** English, Polish, German, Spanish",
    "",
    "## Pages",
    "",
    `- [English](${urlOf("en")}): Main overview, interactive demo, and FAQ`,
    `- [Polski](${urlOf("pl")}): Polish version`,
    `- [Deutsch](${urlOf("de")}): German version`,
    `- [Español](${urlOf("es")}): Spanish version`,
    "",
    "## Links",
    "",
    `- [Download latest Windows installer (v${release.version})](${downloadUrl})`,
    `- [Source code on GitHub](${repo})`,
    `- [Installing on Windows](${repo}/blob/main/docs/windows.md)`,
    `- [MIT License](${repo}/blob/main/LICENSE)`,
    "",
  ].join("\n"),
);

// Styled 404.html for GitHub Pages.
writeFileSync(
  join(dist, "404.html"),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark light" />
    <meta name="robots" content="noindex" />
    <title>404 - Niobium</title>
    <link rel="icon" href="${base}favicon.ico" sizes="any" />
    <style>
      :root { color-scheme: dark light; --bg: oklch(0.225 0.006 270); --ink: oklch(0.967 0.003 270); --ink-2: oklch(0.875 0.008 270); --fill: oklch(1 0 0 / 0.06); --line: oklch(1 0 0 / 0.16); --tile: #000; --bars: #fff; }
      @media (prefers-color-scheme: light) { :root { --bg: oklch(0.97 0.002 270); --ink: oklch(0.22 0.008 270); --ink-2: oklch(0.41 0.01 270); --fill: oklch(0.2 0.01 270 / 0.05); --line: oklch(0.2 0.01 270 / 0.2); --tile: #fff; --bars: #000; } }
      body { margin: 0; min-height: 100svh; display: grid; place-items: center; background: var(--bg); color: var(--ink); font: 400 17px/28px "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif; }
      main { max-width: 440px; padding: 24px; text-align: center; }
      h1 { margin: 24px 0 8px; font-size: 40px; line-height: 48px; font-weight: 600; letter-spacing: -0.028em; }
      p { margin: 0 0 32px; color: var(--ink-2); }
      nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
      a { padding: 8px 20px; border-radius: 999px; background: var(--fill); box-shadow: inset 0 0 0 1px var(--line); color: inherit; font-weight: 500; font-size: 15px; text-decoration: none; }
      a:hover { background: var(--line); }
      a:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    </style>
  </head>
  <body>
    <main>
      <svg width="64" height="64" viewBox="60 60 904 904" aria-hidden="true"><rect x="68" y="68" width="888" height="888" rx="230" fill="var(--tile)" /><g fill="var(--bars)"><path d="M260 648V504a144 144 0 0 1 144-144v288a144 144 0 0 1-144 144z" /><rect x="440" y="296" width="144" height="432" rx="72" /><path d="M764 376v144a144 144 0 0 1-144 144V376a144 144 0 0 1 144-144z" /></g></svg>
      <h1>Page not found</h1>
      <p>Nobody wrote this one down. Choose a language to go home.</p>
      <nav>
        <a href="${base}">English</a>
        <a href="${base}pl/" lang="pl">Polski</a>
        <a href="${base}de/" lang="de">Deutsch</a>
        <a href="${base}es/" lang="es">Español</a>
      </nav>
    </main>
  </body>
</html>
`,
);

// GitHub Pages would otherwise leave out files that start with an underscore.
writeFileSync(join(dist, ".nojekyll"), "");
rmSync(join(here, ".ssr"), { recursive: true, force: true });
console.log(`${pages.length} pages: ${pages.map((p) => urlOf(p.lang)).join(" ")}`);
