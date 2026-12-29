// Parse the editorial file once, at build time. Markdown is never executed.
import { readFileSync } from "node:fs";
import { marked } from "marked";
import assert from "node:assert/strict";

const source = readFileSync("content.md", "utf8").replace(/\r/g, "");
const parts = source
  .trim()
  .split(/^## Page /m)
  .slice(1);
const directory = parts.map((part) => {
  const [, num, menu, group, label, path] = part.match(
    /^(\d+)\s+\*\*(.+?) \/ (.+?) \/ (.+?)\*\* · `(\/[a-z\d/-]*)`/,
  );
  return { id: Number(num), menu, group, label, path };
});
assert.equal(new Set(directory.map((p) => p.id)).size, 37);
assert.equal(new Set(directory.map((p) => p.path)).size, 37);

function inline(tokens) {
  return tokens.map((t) => {
    if (t.type === "text" || t.type === "escape") return t.text;
    if (t.type === "strong") return { strong: inline(t.tokens) };
    if (t.type === "link") {
      const ref = t.href.match(/^#page-(\d+)$/);
      if (ref) {
        const target = directory.find((p) => p.id === Number(ref[1]));
        assert(target, "Missing page " + t.href);
        return { href: target.path, label: t.text, id: target.id };
      }
      assert(/^(https:\/\/|tel:|mailto:)/.test(t.href), t.href);
      return { href: t.href, label: t.text };
    }
    throw Error("Unsupported inline content " + t.type);
  });
}
function parseBody(raw) {
  return marked
    .lexer(raw.trim())
    .filter((t) => t.type !== "space")
    .map((t) => {
      if (t.type === "paragraph") {
        const items = inline(t.tokens);
        if (
          items.every(
            (x) => x.href || (typeof x === "string" && /^[ ·]+$/.test(x)),
          )
        )
          return { links: items.filter((x) => x.href) };
        return { text: items };
      }
      if (t.type === "list")
        return {
          list: t.items.map((item) =>
            inline(marked.Lexer.lexInline(item.text)),
          ),
        };
      if (t.type === "table")
        return {
          table: [t.header, ...t.rows].map((row) =>
            row.map((cell) => inline(cell.tokens)),
          ),
        };
      throw Error("Unsupported block " + t.type);
    });
}
function section(raw) {
  const [start, ...groups] = raw.split(/^#### /m);
  const [title, ...lines] = start.trim().split("\n");
  return {
    title: title.trim(),
    blocks: parseBody(lines.join("\n")),
    groups: groups.map(section),
  };
}
export const pages = parts.map((part, i) => {
  const info = directory[i];
  const [body, metadata] = part.split("#### SEO settings");
  const [title, description, keywords] = metadata
    .trim()
    .split("\n")
    .slice(0, 3)
    .map((x) => x.split("** — ")[1].trim());
  assert(title && description && keywords);
  const pieces = body.split(/^### \d+\.\d+ · /m).slice(1);
  const form = info.id === 42 ? pieces.pop() : null;
  // The last contact link becomes the main action for each page.
  let action;
  if (!form) {
    const last = pieces.length - 1;
    pieces[last] = pieces[last]
      .trim()
      .replace(
        /(?: · )?(?:\*\*)?\[([^\]]+)\]\(#page-42\)(?:\*\*)?$/,
        (_, label) => {
          action = label;
          return "";
        },
      );
    assert(action, "Missing contact action " + info.path);
  }
  const sections = pieces.map(section);
  const page = { ...info, sections, title, description, keywords, action };
  if (form) {
    const label = (name) =>
      form.match(new RegExp("\\*\\*" + name + "\\*\\* — (.+)"))[1].trim();
    page.form = {
      title: form.split("\n")[0],
      consent: label("Checkbox"),
      button: label("Button"),
      failure: label("If delivery fails"),
    };
  }
  return page;
});
const contact = pages.find((p) => p.id === 42);
const [phone, general, queries] = contact.sections[1].blocks[0].links;
assert(phone.href.startsWith("tel:+"));
for (const email of [general, queries])
  assert.equal(email.href, "mailto:" + email.label);
const whatsapp = "https://wa.me/" + phone.href.slice(5);
export const shared = {
  directory,
  address: contact.sections[2].blocks[0].text[0],
  contacts: { phone, general, queries, whatsapp },
  hours: contact.sections[3].blocks[0].text[0],
  faq: pages
    .find((p) => p.id === 41)
    .sections.slice(1, -1)
    .flatMap((g) => g.groups)
    .filter((q, i) => [0, 9, 12].includes(i)),
  disclaimer:
    "Akshararth Financial Advisory provides advice and loan facilitation. We are not a lender. We cannot guarantee credit approval, disbursement, rates, limits, collateral terms or incentives. Lenders and government authorities make independent decisions under their current rules.",
};
export const aliases = { "/services/": 9, "/who-we-serve/": 35 };
// Preserve previous bookmarks without advertising services outside the new scope.
export const retired = {
  "/accounting-advisory/": "Accounting and advisory",
  "/bookkeeping/": "Bookkeeping",
  "/audit-compliance/": "Audit and compliance",
  "/tax-gst/": "Tax and GST",
  "/virtual-cfo/": "Virtual CFO",
  "/startup-advisory/": "Start-up advisory",
  "/transaction-advisory/": "Transaction advisory",
  "/home-personal-loans/": "Home and personal loans",
};
