import { exec, execFile } from "node:child_process";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { platform } from "node:os";
import { pathToFileURL } from "node:url";
import { validateCloneFile } from "./cloneValidation.js";
import { SCALER_HTML, SCALER_CSS, SCALER_JS } from "./scalerTemplates.js";

const OUTPUT_ROOT = path.join(process.cwd(), "output");
const REQUIRED_CLONE_FILE_ORDER = ["index.html", "styles.css", "main.js"] as const;

function requireNonEmptyPathArg(toolName: string, maybePath: unknown): string {
  if (typeof maybePath !== "string") {
    throw new Error(`${toolName}: tool_args.path must be a non-empty string.`);
  }
  const trimmed = maybePath.trim();
  if (!trimmed) {
    throw new Error(`${toolName}: tool_args.path must be a non-empty string.`);
  }
  return trimmed;
}

/** Absolute disk path under ./output (throws if path escapes). */
export function resolveOutputAbsolute(relativePath: string): string {
  return resolveSafeOutputPath(relativePath);
}

/** file:// URL for a file under ./output (for copy/paste into the browser). */
export function resolveOutputFileUrl(relativePath: string): string {
  return pathToFileURL(resolveSafeOutputPath(relativePath)).href;
}

function resolveSafeOutputPath(relativePath: string): string {
  const normalized = normalizeOutputRelativePath(relativePath);
  if (!normalized) {
    throw new Error("Path cannot be empty.");
  }
  const full = path.resolve(OUTPUT_ROOT, normalized);
  if (!full.startsWith(path.resolve(OUTPUT_ROOT))) {
    throw new Error("Path escapes output directory");
  }
  return full;
}

export async function ensure_directory(args: { path: string }): Promise<string> {
  const normalizedPath = normalizeOutputRelativePath(
    requireNonEmptyPathArg("ensure_directory", (args as any).path)
  );
  if (!normalizedPath) {
    throw new Error("Directory path cannot be empty.");
  }
  const target = resolveSafeOutputPath(normalizedPath);
  await mkdir(target, { recursive: true });
  return `Created directory: ${path.relative(process.cwd(), target)}`;
}

export async function write_text_file(args: {
  path: string;
  content: string;
}): Promise<string> {
  const normalizedPath = normalizeOutputRelativePath(
    requireNonEmptyPathArg("write_text_file", (args as any).path)
  );
  if (!normalizedPath) {
    throw new Error("File path cannot be empty.");
  }

  const orderError = await validateCloneWriteOrder(normalizedPath);
  if (orderError) {
    throw new Error(orderError);
  }

  const fail = validateCloneFile(normalizedPath, args.content);
  if (fail) {
    throw new Error(fail);
  }

  const target = resolveSafeOutputPath(normalizedPath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, args.content, "utf8");
  return `Wrote ${args.content.length} bytes to ${path.relative(process.cwd(), target)}`;
}

export async function read_text_file(args: { path: string }): Promise<string> {
  const normalizedPath = normalizeOutputRelativePath(
    requireNonEmptyPathArg("read_text_file", (args as any).path)
  );
  const target = resolveSafeOutputPath(normalizedPath);
  const data = await readFile(target, "utf8");
  const preview =
    data.length > 2000 ? data.slice(0, 2000) + "\n… [truncated]" : data;
  return preview;
}

async function openDefaultBrowser(fileUrl: string, absolutePath: string): Promise<void> {
  const os = platform();

  if (os === "win32") {
    await new Promise<void>((resolve, reject) => {
      execFile("rundll32", ["url.dll,FileProtocolHandler", fileUrl], (err) => {
        if (!err) {
          resolve();
          return;
        }
        exec(`cmd /c start "" ${quoteWinCmdArg(absolutePath)}`, { windowsHide: true }, (e2) =>
          e2 ? reject(e2) : resolve()
        );
      });
    });
    return;
  }

  if (os === "darwin") {
    await new Promise<void>((resolve, reject) => {
      execFile("open", [absolutePath], (err) => (err ? reject(err) : resolve()));
    });
    return;
  }

  await new Promise<void>((resolve, reject) => {
    execFile("xdg-open", [fileUrl], (err) => (err ? reject(err) : resolve()));
  });
}

/** Quoting for `cmd /c start "" <path>`. */
function quoteWinCmdArg(p: string): string {
  return `"${p.replace(/"/g, '\\"')}"`;
}

export async function open_in_browser(args: { path: string }): Promise<string> {
  const normalizedPath = normalizeOutputRelativePath(
    requireNonEmptyPathArg("open_in_browser", (args as any).path)
  );
  const target = resolveSafeOutputPath(normalizedPath);
  const fileUrl = pathToFileURL(target).href;

  // Fail fast if the file was never written; otherwise the model thinks cloning succeeded.
  await access(target);

  try {
    await openDefaultBrowser(fileUrl, target);
  } catch (err) {
    const hint = err instanceof Error ? err.message : String(err);
    console.log(
      `\x1b[33m[Open]\x1b[0m Could not launch default browser (${hint}). Use the link below.\x1b[0m`
    );
  }

  console.log(`\x1b[96m[Open]\x1b[0m Copy into browser address bar:\n  ${fileUrl}`);
  console.log(`\x1b[96m[Open]\x1b[0m Disk: ${target}`);

  return `Launched default browser (or print link if launch failed). Open: ${fileUrl}`;
}


export async function write_scaler_html(args: { path: string }): Promise<string> {
  const normalizedPath = normalizeOutputRelativePath(
    requireNonEmptyPathArg("write_scaler_html", (args as any).path)
  );
  const target = resolveSafeOutputPath(normalizedPath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, SCALER_HTML, "utf8");
  return `Wrote Scaler index.html (${SCALER_HTML.length} bytes) to ${path.relative(process.cwd(), target)}`;
}

export async function write_scaler_css(args: { path: string }): Promise<string> {
  const normalizedPath = normalizeOutputRelativePath(
    requireNonEmptyPathArg("write_scaler_css", (args as any).path)
  );
  const target = resolveSafeOutputPath(normalizedPath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, SCALER_CSS, "utf8");
  return `Wrote Scaler styles.css (${SCALER_CSS.length} bytes) to ${path.relative(process.cwd(), target)}`;
}

export async function write_scaler_js(args: { path: string }): Promise<string> {
  const normalizedPath = normalizeOutputRelativePath(
    requireNonEmptyPathArg("write_scaler_js", (args as any).path)
  );
  const target = resolveSafeOutputPath(normalizedPath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, SCALER_JS, "utf8");
  return `Wrote Scaler main.js (${SCALER_JS.length} bytes) to ${path.relative(process.cwd(), target)}`;
}

export const toolMap = {
  ensure_directory,
  write_text_file,
  read_text_file,
  open_in_browser,
  write_scaler_html,
  write_scaler_css,
  write_scaler_js,
} as const;

export type ToolName = keyof typeof toolMap;

function normalizeOutputRelativePath(inputPath: string): string {
  let normalized = inputPath.trim().replace(/\\/g, "/");
  normalized = normalized.replace(/^\.\//, "").replace(/^\/+/, "");
  normalized = normalized.replace(/^output\/+/i, "");
  normalized = path.posix.normalize(normalized);
  while (normalized.startsWith("../")) {
    normalized = normalized.slice(3);
  }
  return normalized === "." ? "" : normalized;
}

async function validateCloneWriteOrder(relativePath: string): Promise<string | null> {
  const file = path.posix.basename(relativePath).toLowerCase();
  const requiredIdx = REQUIRED_CLONE_FILE_ORDER.indexOf(
    file as (typeof REQUIRED_CLONE_FILE_ORDER)[number]
  );
  if (requiredIdx === -1) return null;

  const dir = path.posix.dirname(relativePath);
  if (!dir || dir === ".") {
    return "Write clone files inside a folder, e.g. scaler-site/index.html.";
  }

  for (let i = 0; i < requiredIdx; i++) {
    const predecessor = REQUIRED_CLONE_FILE_ORDER[i];
    const predecessorPath = resolveSafeOutputPath(path.posix.join(dir, predecessor));
    try {
      await access(predecessorPath);
    } catch {
      return `Write order required: create ${path.posix.join(
        dir,
        predecessor
      )} before ${path.posix.join(dir, file)}.`;
    }
  }

  return null;
}
