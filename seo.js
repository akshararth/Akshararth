import { imageFor, photoHeight } from "./src/photos.js";

const brand = "Akshararth Financial Advisory";
const companyOrigin = "https://www.akshararth.com";

// A staging URL must never become the production identity of the company.
export function resolveOrigin(env, launch = false) {
  if (
    (env.VERCEL_ENV && env.VERCEL_ENV !== "production") ||
    (env.CONTEXT && env.CONTEXT !== "production")
  )
    return "";
  const value = env.CANONICAL_ORIGIN || (launch ? companyOrigin : "");
  if (!value) return "";
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    !url.hostname.includes(".") ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    !/^https:\/\/[^/?#]+\/?$/i.test(value)
  )
    throw new Error(
      "CANONICAL_ORIGIN must be the HTTPS site origin, without a path, credentials, query or fragment.",
    );
  return url.origin;
}

export function escapeText(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
function graph(page, shared, origin, image) {
  const url = origin + page.path;
  const home = origin + "/";
  const orgId = home + "#business";
  const siteId = home + "#website";
  const business = {
    "@type": "FinancialService",
    "@id": orgId,
    name: brand,
    alternateName: "Akshararth",
    url: home,
    logo: origin + "/assets/icon.png",
    image: origin + "/photos/towers.jpg",
    telephone: shared.contacts.phone.href.slice(4),
    email: shared.contacts.queries.label,
    address: {
      "@type": "PostalAddress",
      streetAddress: shared.address.split(", Ahmedabad")[0],
      addressLocality: "Ahmedabad",
      addressRegion: "Gujarat",
      postalCode: "380015",
      addressCountry: "IN",
    },
    areaServed: { "@type": "Country", name: "India" },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ].map((day) => "https://schema.org/" + day),
      opens: "09:00",
      closes: "19:00",
    },
  };
  const site = {
    "@type": "WebSite",
    "@id": siteId,
    url: home,
    name: "Akshararth",
    alternateName: brand,
    inLanguage: "en-IN",
    publisher: { "@id": orgId },
  };
  const entry = {
    "@type":
      {
        36: "AboutPage",
        42: "ContactPage",
        9: "CollectionPage",
        38: "CollectionPage",
      }[page.id] || "WebPage",
    "@id": url + "#webpage",
    url,
    name: page.title,
    description: page.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": siteId },
    publisher: { "@id": orgId },
    image,
  };
  const nodes = [business, site, entry];
  if (page.id !== 1) {
    const parent = shared.directory.find((p) => p.menu === page.menu);
    const trail = [["Home", "/"]];
    if (parent.id !== page.id) trail.push([parent.menu, parent.path]);
    trail.push([page.label, page.path]);
    entry.breadcrumb = { "@id": url + "#breadcrumb" };
    nodes.push({
      "@type": "BreadcrumbList",
      ...entry.breadcrumb,
      itemListElement: trail.map(([name, path], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: origin + path,
      })),
    });
  }
  if (["Funding", "Trade"].includes(page.menu) && page.id !== 9) {
    entry.mainEntity = { "@id": url + "#service" };
    nodes.push({
      "@type": "Service",
      ...entry.mainEntity,
      name: page.sections[0].title,
      serviceType:
        page.id === 43
          ? "Subsidy and incentive advisory"
          : "Business finance advisory",
      description: page.description,
      url,
      provider: { "@id": orgId },
      areaServed: business.areaServed,
    });
  }
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function pageHead(page, shared, origin) {
  const e = escapeText;
  const indexable = Boolean(origin && page.id && !page.previous);
  const head = [
    "<title>" + e(page.title) + "</title>",
    '<meta name="description" content="' + e(page.description) + '">',
    '<meta name="robots" content="' +
      (indexable
        ? "index,follow,max-image-preview:large"
        : "noindex,nofollow") +
      '">',
    '<meta property="og:site_name" content="' + brand + '">',
    '<meta property="og:locale" content="en_IN">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="' + e(page.title) + '">',
    '<meta property="og:description" content="' + e(page.description) + '">',
  ];
  if (indexable) {
    const absolute = origin + page.path;
    const photo = imageFor(page.id);
    const image = origin + "/photos/" + photo + ".jpg";
    const json = JSON.stringify(graph(page, shared, origin, image)).replaceAll(
      "<",
      "\\u003c",
    );
    head.push(
      '<link rel="canonical" href="' + e(absolute) + '">',
      '<meta property="og:url" content="' + e(absolute) + '">',
      '<meta property="og:image" content="' + e(image) + '">',
      '<meta property="og:image:width" content="1000">',
      '<meta property="og:image:height" content="' + photoHeight(photo) + '">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<meta name="twitter:title" content="' + e(page.title) + '">',
      '<meta name="twitter:description" content="' + e(page.description) + '">',
      '<meta name="twitter:image" content="' + e(image) + '">',
      '<script type="application/ld+json">' + json + "</script>",
    );
  }
  return head.join("\n  ");
}
