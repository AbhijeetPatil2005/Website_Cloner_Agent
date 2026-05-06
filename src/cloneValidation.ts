/**
 * Quality gates for assignment clone output.
 * Goal: prevent simplistic placeholder pages from being accepted.
 */

const HTML_MIN_LEN = 2800;
const CSS_MIN_LEN = 3000;
const JS_MIN_LEN = 260;

type CloneBundle = {
  html: string;
  css: string;
  js: string;
};

export function validateCloneFile(relativePath: string, content: string): string | null {
  const norm = relativePath.replace(/\\/g, "/").toLowerCase();
  const base = norm.split("/").pop() ?? "";

  if (base.endsWith(".html")) return validateHtml(content);
  if (base.endsWith(".css")) return validateCss(content);
  if (base === "main.js" || base === "app.js") return validateJs(content);

  return null;
}

/** Cross-file gate used before final OUTPUT. */
export function validateCloneBundle(bundle: CloneBundle): string | null {
  const htmlErr = validateHtml(bundle.html);
  if (htmlErr) return htmlErr;
  const cssErr = validateCss(bundle.css);
  if (cssErr) return cssErr;
  const jsErr = validateJs(bundle.js);
  if (jsErr) return jsErr;

  const html = bundle.html.toLowerCase();
  const css = bundle.css.toLowerCase();
  const js = bundle.js.toLowerCase();

  const sectionCount = countRegex(html, /<section\b/g);
  if (sectionCount < 2) {
    return `Clone rejected: add richer structure. Found ${sectionCount} <section> blocks; need at least 2 (hero + supporting section).`;
  }

  if (!html.includes('id="') && !html.includes("id='")) {
    return "Clone rejected: add meaningful section IDs (e.g. #programs, #reviews, #pricing) and link nav/CTA anchors to them.";
  }

  const navLinks = countRegex(html, /<nav[\s\S]*?<\/nav>/g) > 0
    ? countRegex(html, /<nav[\s\S]*?<a\b/g)
    : 0;
  if (navLinks < 5) {
    return `Clone rejected: top navigation is too shallow (${navLinks} links). Add 5+ realistic nav links.`;
  }

  const footerLinks = countRegex(html, /<footer[\s\S]*?<a\b/g);
  if (footerLinks < 8) {
    return `Clone rejected: footer is too thin (${footerLinks} links). Add multi-column footer with 8+ links.`;
  }

  if (!css.includes("@media")) {
    return "Clone rejected: missing responsive @media styles for mobile layout.";
  }

  const gradientCount =
    countRegex(css, /linear-gradient\(/g) + countRegex(css, /radial-gradient\(/g);
  if (gradientCount < 2) {
    return "Clone rejected: styling is too flat. Use 2+ gradients to resemble Scaler-like hero/header treatment.";
  }

  if (!css.includes(".btn") && !css.includes("button")) {
    return "Clone rejected: CSS must style CTAs (.btn or button selectors).";
  }

  const palette = extractColorPalette(css);
  if (palette.size < 6) {
    return `Clone rejected: color palette is too flat (${palette.size} unique colors). Use 6+ distinct colors/shades for depth, contrast, and section separation.`;
  }

  if (hasSingleToneGradient(css)) {
    return "Clone rejected: gradient uses the same color stop repeatedly (single-tone purple). Use multi-color gradients with distinct stops.";
  }

  if (!css.includes(":hover")) {
    return "Clone rejected: add hover states for nav links and CTA buttons.";
  }

  if (!css.includes(".btn.primary") && !css.includes(".btn-primary")) {
    return "Clone rejected: define a dedicated primary CTA button style.";
  }

  if (!css.includes(".btn.secondary") && !css.includes(".btn-secondary")) {
    return "Clone rejected: define a dedicated secondary CTA button style.";
  }

  const eventCount = countRegex(js, /addeventlistener\(/g);
  if (eventCount < 2) {
    return `Clone rejected: JS interactivity too weak (${eventCount} event listeners). Add nav/menu + CTA/anchor interaction.`;
  }

  if (!js.includes("classlist.toggle") && !js.includes("classlist.add")) {
    return "Clone rejected: JS should toggle visual state (e.g. mobile nav open/close class).";
  }

  const brokenAnchor = findBrokenHashAnchors(bundle.html);
  if (brokenAnchor) {
    return `Clone rejected: anchor ${brokenAnchor} has no target section ID. Ensure nav/CTA hash links point to existing elements.`;
  }

  const jsSelectorIssue = findMissingJsSelectors(bundle.html, bundle.js);
  if (jsSelectorIssue) {
    return `Clone rejected: JS references missing selector ${jsSelectorIssue}. Keep HTML and JS selectors consistent.`;
  }

  return null;
}

function validateHtml(html: string): string | null {
  const t = html.trim();
  const low = t.toLowerCase();
  if (t.length < HTML_MIN_LEN) {
    return `Clone rejected: index.html is only ${t.length} chars. Need ${HTML_MIN_LEN}+ with real header/hero/footer content.`;
  }
  if (!low.includes("<header")) return "Clone rejected: add a <header> with logo and nav.";
  if (!low.includes("<nav")) return "Clone rejected: add <nav> with multiple links.";
  if (!low.includes("<footer")) return "Clone rejected: add a complete <footer> section.";
  if (!low.includes("<h1")) return "Clone rejected: add a visible hero <h1> headline.";
  if (!low.includes("href=")) return "Clone rejected: add real <a href> links in nav/footer.";
  const hasCta =
    low.includes("<button") ||
    (low.includes("class=") && (low.includes("cta") || low.includes("btn")));
  if (!hasCta) return "Clone rejected: add primary and secondary CTA buttons.";
  if (!low.includes("<main") && !low.includes("hero")) {
    return "Clone rejected: include a <main> area with a hero block.";
  }
  if (!low.includes("stylesheet") || !low.includes(".css")) {
    return "Clone rejected: link the CSS file in <head>.";
  }
  if (!low.includes("main.js") && !low.includes("app.js")) {
    return "Clone rejected: include main.js (or app.js) with <script ... defer>.";
  }
  const bodyInner = t.replace(/[\s\S]*<body[^>]*>/i, "").replace(/<\/body>[\s\S]*/i, "");
  if (bodyInner.length < 900) {
    return "Clone rejected: <body> content is too small. Add full sections, not minimal placeholder blocks.";
  }
  return null;
}

function validateCss(css: string): string | null {
  const t = css.trim();
  const low = t.toLowerCase();
  if (t.length < CSS_MIN_LEN) {
    return `Clone rejected: styles.css is only ${t.length} chars. Need ${CSS_MIN_LEN}+ for complete visual system.`;
  }
  const blocks = (t.match(/\{/g) ?? []).length;
  if (blocks < 26) {
    return `Clone rejected: CSS lacks depth (found ${blocks} rule blocks). Need 26+ blocks for full layout/typography/components/responsive styles.`;
  }
  if (!low.includes("flex") && !low.includes("grid")) {
    return "Clone rejected: use flex or grid for real layout structure.";
  }
  if (!low.includes("header") || !low.includes("footer") || !low.includes("hero")) {
    return "Clone rejected: CSS must explicitly style header, hero, and footer sections.";
  }
  return null;
}

function validateJs(js: string): string | null {
  const t = js.trim();
  const low = t.toLowerCase();
  if (t.length < JS_MIN_LEN) {
    return `Clone rejected: main.js is only ${t.length} chars. Need ${JS_MIN_LEN}+ chars with real DOM behavior.`;
  }
  if (!/\b(addEventListener|querySelector|getElementById|querySelectorAll)\b/.test(t)) {
    return "Clone rejected: JS must manipulate DOM (querySelector/getElementById + addEventListener).";
  }
  const lines = t.split(/\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("//"));
  const onlyConsole = lines.length <= 4 && lines.every((l) => l.startsWith("console.log"));
  if (onlyConsole) {
    return "Clone rejected: do not ship console-only JS. Implement actual interactivity.";
  }
  if (!low.includes("click")) {
    return "Clone rejected: add at least one click interaction (menu toggle, CTA, accordion, etc.).";
  }
  return null;
}

function countRegex(input: string, re: RegExp): number {
  return (input.match(re) ?? []).length;
}

function extractColorPalette(css: string): Set<string> {
  const palette = new Set<string>();
  const lower = css.toLowerCase();
  for (const m of lower.matchAll(/#[0-9a-f]{3,8}\b/g)) palette.add(m[0]);
  for (const m of lower.matchAll(/\brgba?\([^)]+\)/g)) palette.add(m[0].replace(/\s+/g, ""));
  for (const m of lower.matchAll(/\bhsla?\([^)]+\)/g)) palette.add(m[0].replace(/\s+/g, ""));
  return palette;
}

function hasSingleToneGradient(css: string): boolean {
  const lower = css.toLowerCase();
  const gradients = [...lower.matchAll(/(?:linear|radial)-gradient\(([^)]+)\)/g)].map((m) => m[1]);
  for (const g of gradients) {
    const colors = [
      ...g.matchAll(/#[0-9a-f]{3,8}\b|rgba?\([^)]+\)|hsla?\([^)]+\)/g),
    ].map((m) => m[0].replace(/\s+/g, ""));
    if (colors.length >= 2 && new Set(colors).size === 1) return true;
  }
  return false;
}

function findBrokenHashAnchors(html: string): string | null {
  const idSet = new Set(
    [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((m) => m[1].toLowerCase())
  );
  const hrefs = [...html.matchAll(/\bhref=["'](#([^"']*))["']/gi)].map((m) => m[1]);
  for (const href of hrefs) {
    if (href === "#") return href;
    const id = href.slice(1).toLowerCase();
    if (!idSet.has(id)) return href;
  }
  return null;
}

function findMissingJsSelectors(html: string, js: string): string | null {
  const selectors = [
    ...js.matchAll(/querySelector\((["'`])([^"'`]+)\1\)/g),
    ...js.matchAll(/querySelectorAll\((["'`])([^"'`]+)\1\)/g),
  ].map((m) => m[2]);

  for (const sel of selectors) {
    if (sel.startsWith(".") || sel.startsWith("#")) {
      const escaped = sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const classOrId = sel.startsWith(".")
        ? new RegExp(`\\bclass=["'][^"']*\\b${escaped.slice(2)}\\b`, "i")
        : new RegExp(`\\bid=["']${escaped.slice(2)}["']`, "i");
      if (!classOrId.test(html)) return sel;
    }
  }
  return null;
}
