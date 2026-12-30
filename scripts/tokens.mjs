// Copies the app's design tokens to the site and writes down the commit they came from.
//   npm run tokens -- ../windows        only says what would change
//   npm run tokens -- ../windows --yes  does it
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const here = resolve(import.meta.dirname, "..");
const app = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!app) throw new Error("Say where the app's repository is: npm run tokens -- ../windows");
const path = "ui/src/styles/tokens.css";
const git = (...a) => execFileSync("git", ["-C", app, ...a], { encoding: "utf8" }).trim();
const commit = git("rev-parse", "--short", "HEAD");
const theirs = git("show", `HEAD:${path}`).replace(/^@import .*\n+/gm, "").replace(/^\/\*[\s\S]*?\*\/\n/, "");
const mine = join(here, "src/styles/tokens.css");

const defined = (css) => new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
const walk = (dir) => readdirSync(dir, { withFileTypes: true, recursive: true }).filter((f) => /\.(css|tsx)$/.test(f.name)).map((f) => join(f.parentPath, f.name));
const rest = walk(join(here, "src")).filter((f) => f !== mine).map((f) => readFileSync(f, "utf8")).join("\n");
const known = new Set([...defined(theirs), ...defined(rest)]);
const missing = [...new Set([...rest.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]))].filter((t) => defined(readFileSync(mine, "utf8")).has(t) && !known.has(t));
// The site may be ahead of the app. Copying older tokens over it would quietly take colours away.
if (missing.length) {
  console.error(`The app at ${commit} doesn't have these yet, and the site uses them: ${missing.join(", ")}. Nothing was changed.`);
  process.exit(1);
}
const next = `/* Every colour, size and distance, shared with the app. Copied from niobiumhq/windows ${path} at ${commit}. Don't edit here. */\n${theirs}`;
if (next === readFileSync(mine, "utf8")) console.log(`Already the same as ${commit}.`);
else if (!process.argv.includes("--yes")) console.log(`Would copy the tokens from ${commit}. Add --yes to do it.`);
else writeFileSync(mine, next), console.log(`Copied the tokens from ${commit}.`);
