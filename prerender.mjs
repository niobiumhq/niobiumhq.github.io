// Turns the built page into one finished HTML file per language, with inlined CSS,
// preloaded fonts & hero image, JSON-LD structured data, robots.txt, sitemap.xml,
// llms.txt and 404.html, ready for browsers, search engines and AI crawlers.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const here = import.meta.dirname;
const base = process.env.SITE_BASE ?? "/";
const origin = process.env.SITE_ORIGIN ?? "https://niobiumhq.github.io";
const repo = "https://github.com/niobiumhq/windows";
const downloadUrl = `${repo}/releases/download/v0.1.0/Niobium_0.1.0_x64-setup.exe`;
const pkg = JSON.parse(readFileSync(join(here, "package.json"), "utf8"));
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

const latinFont = assets.find((f) => f.startsWith("inter-latin-wght-normal-") && f.endsWith(".woff2"));
const latinExtFont = assets.find((f) => f.startsWith("inter-latin-ext-wght-normal-") && f.endsWith(".woff2"));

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
        softwareVersion: pkg.version,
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
    latinFont && `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/${latinFont}" />`,
    lang === "pl" && latinExtFont && `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/${latinExtFont}" />`,
    `<link rel="preload" as="image" type="image/webp" fetchpriority="high" imagesrcset="${base}garden/night-660.webp 660w, ${base}garden/night.webp 1140w" imagesizes="(max-width: 720px) 88vw, 620px" />`,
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
    "Niobium lets AI agents (Claude Code, Codex, Antigravity, Cursor, GitHub Copilot, Gemini CLI, and any agent that reads `AGENTS.md`) record what changed, what was decided, and what failed in a local `niobium/` folder. Humans review work, answer decision cards, enforce red lines, and undo individual changes without needing to know Git or code.",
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
    `- [Download latest Windows installer (v0.1.0)](${downloadUrl})`,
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
    <style>
      :root { color-scheme: dark light; font-family: system-ui, -apple-system, sans-serif; }
      body { margin: 0; min-height: 100svh; display: grid; place-items: center; padding: 24px; background: #0d0f13; color: #f4f5f7; }
      @media (prefers-color-scheme: light) { body { background: #f5f6f7; color: #191c22; } }
      main { max-width: 440px; text-align: center; }
      h1 { font-size: 32px; margin: 0 0 12px; }
      p { opacity: 0.78; margin: 0 0 24px; line-height: 1.5; }
      nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
      a { color: inherit; padding: 8px 14px; border-radius: 8px; border: 1px solid color-mix(in srgb, currentColor 22%, transparent); text-decoration: none; }
      a:hover { border-color: currentColor; }
    </style>
  </head>
  <body>
    <main>
      <h1>Page not found</h1>
      <p>This link doesn't exist on Niobium. Choose a language to go home.</p>
      <nav>
        <a href="${base}">English</a>
        <a href="${base}pl/">Polski</a>
        <a href="${base}de/">Deutsch</a>
        <a href="${base}es/">Español</a>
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
