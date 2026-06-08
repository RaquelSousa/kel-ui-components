/**
 * Wrap the compiled stylesheet in a native CSS cascade layer.
 *
 * This library ships a full Tailwind build (preflight + utilities). Without a
 * cascade layer those rules are *unlayered*, and unlayered CSS always beats a
 * consuming app's *layered* Tailwind v4 utilities — so the library's `.hidden`,
 * `.block`, etc. silently override the app's own responsive variants.
 *
 * Wrapping everything in `@layer kel-ui-components { ... }` ranks the whole
 * library below any consumer's utilities (layers only break same-specificity
 * ties, so component styling is unaffected). Consumers then need no workaround.
 *
 * Tailwind v3's CSS directives can't emit a top-level native @layer, so we wrap
 * the built output here as a post-build step. (On a future Tailwind v4 upgrade
 * this can move into the CSS entry via `@import "tailwindcss" layer(...)`.)
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const LAYER = "kel-ui-components";
const cssPath = fileURLToPath(new URL("../dist/styles.css", import.meta.url));

const css = await readFile(cssPath, "utf8");

if (css.trimStart().startsWith(`@layer ${LAYER}`)) {
  console.log(`dist/styles.css already wrapped in @layer ${LAYER}; skipping.`);
} else {
  // @charset, if present, must stay at the top level (not inside @layer).
  const charset = css.match(/^\s*@charset[^;]+;/);
  const head = charset ? charset[0] : "";
  const body = charset ? css.slice(charset[0].length) : css;

  await writeFile(cssPath, `${head}@layer ${LAYER}{${body}}`, "utf8");
  console.log(`Wrapped dist/styles.css in @layer ${LAYER}.`);
}
