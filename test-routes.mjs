import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolveOrigin } from "./seo.js";
import { pages, shared, aliases, retired } from "./content.js";
const read = (path) => readFileSync("dist" + path + "index.html", "utf8");
const sitemap = existsSync("dist/sitemap.xml")
  ? readFileSync("dist/sitemap.xml", "utf8")
  : "";
const origin = resolveOrigin(process.env, process.argv.includes("--seo"));
const robots = readFileSync("dist/robots.txt", "utf8");
assert.equal(
  robots,
  "User-agent: *\nAllow: /\n" +
    (origin ? "Sitemap: " + origin + "/sitemap.xml\n" : ""),
);
assert.equal(resolveOrigin({}), "");
assert.equal(
  resolveOrigin({ VERCEL_PROJECT_PRODUCTION_URL: "example.org" }),
  "",
);
assert.equal(
  resolveOrigin(
    { VERCEL_ENV: "preview", CANONICAL_ORIGIN: "https://example.org" },
    true,
  ),
  "",
);
assert.equal(resolveOrigin({ CONTEXT: "deploy-preview" }, true), "");
assert.equal(
  resolveOrigin({ CANONICAL_ORIGIN: "https://example.org/" }),
  "https://example.org",
);
assert.equal(resolveOrigin({}, true), "https://www.akshararth.com");
for (const bad of [
  "http://example.org",
  "https://example.org/page",
  "https://example.org/?domain=1",
  "https://user@example.org/",
])
  assert.throws(() => resolveOrigin({ CANONICAL_ORIGIN: bad }));
assert.equal(Boolean(sitemap), Boolean(origin));
const paths = new Set(pages.map((p) => p.path));
let links = 0;
assert.equal(paths.size, 37);
if (sitemap) assert.equal((sitemap.match(/<loc>/g) || []).length, paths.size);
const decode = (s) =>
  s
    .replaceAll("&amp;", "&")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
for (const p of pages) {
  const html = read(p.path);
  assert.equal((html.match(/<h1>/g) || []).length, 1);
  assert.equal(
    decode(html.match(/<h1>(.*?)<\/h1>/s)[1].replace(/<[^>]*>/g, "")),
    p.sections[0].title,
  );
  assert.equal(decode(html.match(/<title>(.+?)<\/title>/)[1]), p.title);
  for (const [name, value] of [["description", p.description]]) {
    const m = html.match(
      new RegExp('<meta name="' + name + '" content="([^"]*)"'),
    );
    assert.equal(decode(m[1]), value);
  }
  const directives = Array.from(
    html.matchAll(/<meta name="robots" content="([^"]+)"/g),
    (m) => m[1],
  );
  assert.deepEqual(directives, [
    origin ? "index,follow,max-image-preview:large" : "noindex,nofollow",
  ]);
  assert.equal((html.match(/rel="canonical"/g) || []).length, origin ? 1 : 0);
  const found = html.match(/rel="canonical" href="([^"]*)"/)?.[1];
  const canonical = new URL(p.path, origin || "http://localhost").href;
  assert.equal(found, origin ? canonical : undefined);
  assert.equal(new URL(canonical).pathname, p.path);
  if (sitemap) assert(sitemap.includes("<loc>" + canonical + "</loc>"));
  const structured = html.match(
    /<script type="application\/ld\+json">(.+?)<\/script>/s,
  );
  if (origin) {
    assert(structured, p.path);
    const graph = JSON.parse(structured[1]);
    assert.equal(graph["@context"], "https://schema.org");
    const nodes = graph["@graph"];
    const find = (type) => nodes.find((n) => n["@type"] === type);
    const org = find("FinancialService");
    assert.equal(org.telephone, shared.contacts.phone.href.slice(4));
    assert.equal(org.email, shared.contacts.queries.label);
    assert(
      shared.address.includes(org.address.streetAddress) &&
        shared.address.includes(org.address.postalCode),
    );
    assert.equal(find("WebSite").url, origin + "/");
    const pageInfo = nodes.find((n) => n["@id"] === canonical + "#webpage");
    assert.equal(pageInfo.name, p.title);
    assert.equal(pageInfo.description, p.description);
    assert.equal(pageInfo.url, canonical);
    assert.equal(pageInfo.publisher["@id"], org["@id"]);
    assert(!find("Review") && !find("AggregateRating"));
    if (p.id !== 1) {
      const trail = find("BreadcrumbList").itemListElement;
      assert.equal(trail[0].item, origin + "/");
      assert.equal(trail.at(-1).item, canonical);
      trail.forEach((x, i) => {
        assert.equal(x.position, i + 1);
        assert(paths.has(new URL(x.item).pathname));
      });
    }
    if (["Funding", "Trade"].includes(p.menu) && p.id !== 9)
      assert.equal(find("Service").provider["@id"], org["@id"]);
    for (const [property, value] of [
      ["og:url", canonical],
      ["og:title", p.title],
      ["og:description", p.description],
      ["og:image", pageInfo.image],
      ["twitter:image", pageInfo.image],
    ]) {
      const m = html.match(
        new RegExp(
          '<meta (?:name|property)="' + property + '" content="([^"]+)"',
        ),
      );
      assert.equal(decode(m[1]), value);
    }
    for (const asset of [org.logo, pageInfo.image]) {
      assert.equal(new URL(asset).origin, origin);
      assert(existsSync("dist" + new URL(asset).pathname));
    }
  } else {
    assert(!structured && !html.includes('property="og:url"'));
  }
  assert(html.includes(shared.disclaimer));
  const footer = html.match(/<footer .*?<\/footer>/s)[0];
  assert(
    footer
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .includes("Expanding Life, Elevating Futures"),
  );
  const { phone, general, queries, whatsapp } = shared.contacts;
  for (const href of [phone.href, general.href, queries.href, whatsapp]) {
    assert(
      footer.includes('href="' + href + '"'),
      p.path + " footer is missing " + href,
    );
    if (p.id === 42)
      assert(
        html.match(/<main .*?<\/main>/s)[0].includes('href="' + href + '"'),
      );
  }
  assert(!html.includes("#page-") && !html.includes("SEO settings"));
  const nav = html.match(/<nav id="navigation".*?<\/nav>/s)[0];
  assert.equal((nav.match(/aria-current="page"/g) || []).length, 1);
  const destinations = Array.from(
    nav.matchAll(/<a [^>]*href="([^"]+)"/g),
    ([, href]) => {
      const { pathname } = new URL(decode(href), canonical);
      return pathname;
    },
  );
  assert.equal(destinations.length, paths.size);
  assert.deepEqual(
    new Set(destinations),
    paths,
    "Missing navigation link at " + p.path,
  );
  // The rendered HTML must also provide a way in before React loads.
  assert(html.includes('<details class="basic-toggle">'));
  assert.equal((nav.match(/<details class="menu-group"/g) || []).length, 4);
  assert(!nav.includes('hidden=""'));
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "Duplicate ID at " + p.path);
  for (const [, id] of html.matchAll(/aria-controls="([^"]+)"/g))
    assert(ids.includes(id), "Missing control target " + id + " at " + p.path);
  for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
    if (href.startsWith("#"))
      assert(html.includes('id="' + href.slice(1) + '"'), href);
    else if (href.startsWith("/")) {
      const { pathname, hash } = new URL(decode(href), canonical);
      assert(paths.has(pathname), href);
      if (hash)
        assert(read(pathname).includes('id="' + hash.slice(1) + '"'), href);
    } else assert(/^(mailto:|https:\/\/|tel:)/.test(href), href);
    links++;
  }
  for (const [, file] of html.matchAll(
    /(?:src|href)="(\/(?:photos|assets)\/[^"]+)"/g,
  ))
    assert(existsSync("dist" + file), file);
  const main = html.match(/<main .*?<\/main>/s)[0];
  if (p.id !== 42) assert(main.includes("/contact/"));
  if (["Funding", "Trade"].includes(p.menu)) {
    const topic = p.id === 43 ? "Subsidy" : "Funding";
    assert(
      main.includes("?service=" + topic + "&amp;from=" + p.id + "#enquiry"),
      p.path,
    );
  }
  if (p.id === 9)
    assert.equal((main.match(/class="single-choice"/g) || []).length, 19);
  if (p.id === 1)
    assert.equal((main.match(/class="practice"/g) || []).length, 6);
  if (p.id === 44) assert.equal((main.match(/<figcaption>/g) || []).length, 15);
  if (p.id === 37)
    assert.equal((main.match(/class="card step/g) || []).length, 10);
  if (p.id === 41 || p.id === 38)
    assert.equal(
      (main.match(/<summary>/g) || []).length,
      p.id === 41 ? 14 : 33,
    );
  if (p.id === 43)
    assert(
      main.includes("Gujarat Government incentives") &&
        main.includes("Central Government incentives"),
    );
  if (p.id === 42) assert(main.includes("9:00 am to 7:00 pm IST"));
  assert(
    !/YOUR MOBILE NUMBER|YOUR EMAIL ADDRESS|YOUR DOMAIN|YOUR OFFICE ADDRESS|SEO PAGE STRUCTURE|RECOMMENDED WEBSITE BLUEPRINT/i.test(
      html,
    ),
  );
  if (p.id === 42) {
    assert(nav.includes('href="#enquiry"'));
    assert(
      main
        .match(/<form .*?<\/form>/s)[0]
        .includes('href="' + shared.contacts.queries.href + '"'),
    );
  }
}
for (const html of [
  readFileSync("dist/404.html", "utf8"),
  ...Object.keys(retired).map(read),
]) {
  assert(html.includes('name="robots" content="noindex,nofollow"'));
  assert(
    !html.includes('rel="canonical"') && !html.includes("application/ld+json"),
  );
}
for (const path of Object.keys(retired)) {
  const html = read(path);
  assert(
    html.includes('class="legacy-note"') && html.includes('id="enquiry"'),
    path,
  );
}
for (const page of pages) {
  const { description, title, keywords } = page;
  assert(description && title && keywords);
  assert(!description.includes("#page-") && !description.includes("**"));
}
assert.equal(new Set(pages.map((p) => p.title)).size, pages.length);
assert.equal(new Set(pages.map((p) => p.description)).size, pages.length);
console.log(
  origin
    ? "Search metadata, canonical links, structured data, robots and sitemap passed for " +
        origin
    : "Review build verified with noindex and no sitemap.",
);

for (const [alias, id] of Object.entries(aliases))
  assert.equal(read(alias), read(pages.find((p) => p.id === id).path));
assert(existsSync("dist/404.html"));
console.log(
  "Passed all 37 pages, metadata, navigation, " +
    links +
    " links, assets, product links, FAQs, guides, stories, legacy routes and 404.",
);
