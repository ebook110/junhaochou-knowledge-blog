import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Matches remark-math syntax: $$ blocks or inline $…$ that starts and ends without spaces. */
const mathPattern = /\$\$[\s\S]+?\$\$|(^|[^\\$\w])\$(?=\S)[^$\n]*?\S\$(?![\w$])/u;

export const hasMath = (body: string) =>
  mathPattern.test(body.replace(/```[\s\S]*?```|`[^`\n]*`/gu, ""));

const { version } = JSON.parse(
  readFileSync(join(process.cwd(), "node_modules/katex/package.json"), "utf8"),
) as { version: string };

/** Written by scripts/copy-katex.mjs before dev and build. */
export const katexStylesheet = `/vendor/katex/${version}/katex.min.css`;
