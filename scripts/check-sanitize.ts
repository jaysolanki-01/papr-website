import { postSchema, readingTime, sanitizeArticle, slugify } from "../src/lib/cms/blog";

const bad = `<h2 onclick="x()">Hi</h2><script>alert(1)</script><p style="x">ok <a href="javascript:alert(1)">bad</a> <a href="https://e.com" target="_blank">good</a></p><img src="javascript:x" onerror="y()"><img src="https://e.com/a.png" alt="a"><iframe src="https://evil"></iframe><h1>big</h1>`;
const out = sanitizeArticle(bad);
const checks: [string, boolean][] = [
  ["script removed", !/script|alert\(1\)/.test(out.replace(/javascript:alert\(1\)/, ""))],
  ["on* handlers removed", !/onclick|onerror/.test(out)],
  ["javascript: href removed", !/javascript:/.test(out)],
  ["iframe removed", !/iframe/.test(out)],
  ["h1 dropped to text", !/<h1/.test(out)],
  ["safe link kept with rel", /<a href="https:\/\/e.com"[^>]*rel="noopener noreferrer"/.test(out)],
  ["safe image kept", /<img src="https:\/\/e.com\/a.png"/.test(out)],
  ["slugify", slugify("GST & Invoicing: Café Basics!") === "gst-and-invoicing-cafe-basics"],
  ["reading time min 1", readingTime("<p>hi</p>") === 1],
  ["reading time 450 words = 3", readingTime(`<p>${"word ".repeat(450)}</p>`) === 3],
  ["slug validation rejects spaces", !postSchema.shape.slug.safeParse("Bad Slug").success],
  ["image url must be http(s)", !postSchema.shape.featuredImageUrl.safeParse("javascript:x").success],
];
let failed = 0;
for (const [n, ok] of checks) { if (!ok) failed++; console.log(ok ? "ok  " : "FAIL", n); }
if (failed) console.log("\n", out);
process.exit(failed ? 1 : 0);
