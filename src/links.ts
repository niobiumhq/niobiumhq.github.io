import release from "./release.json";

/** The one place that knows which version the site offers. prerender.mjs reads the same file. */
export const RELEASE = { ...release, size: `${(release.bytes / 1024 / 1024).toFixed(1)} MB` };
const REPO = "https://github.com/niobiumhq/windows";
export const LINKS = {
  source: REPO,
  release: `${REPO}/releases/tag/v${release.version}`,
  download: `${REPO}/releases/download/v${release.version}/${release.file}`,
  issues: `${REPO}/issues`,
  licence: `${REPO}/blob/main/LICENSE`,
  others: `${REPO}/blob/main/THIRD_PARTY.md`,
  install: `${REPO}/blob/main/docs/windows.md`,
  format: `${REPO}/blob/main/docs/format.md`,
  x: "https://x.com/niobium_hq",
};
/** A file in `public`, wherever the site is served from. */
export const file = (path: string) => import.meta.env.BASE_URL + path;
