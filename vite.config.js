import { defineConfig } from "vite";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { resolve, dirname } from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { App } from "./src/app.jsx";
import { pages, shared, aliases, retired } from "./content.js";

import { resolveOrigin, pageHead, escapeText } from "./seo.js";

export default defineConfig(({ command, mode }) => {
  const domain =
    command === "build" ? resolveOrigin(process.env, mode === "seo") : "";
  const template = readFileSync("index.html", "utf8");
  const entries = [];
  function emit(file, contents) {
    const full = resolve(".pages", file);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, contents);
    if (file.endsWith(".html")) entries.push(full);
  }
  // Pre-render a complete document for each direct URL, including legacy links.
  function render(page, path = page.path) {
    const props = { page, shared };
    const propsJSON = JSON.stringify(props).replaceAll("<", "\\u003c");
    const meta = pageHead(page, shared, domain);
    const content = renderToString(React.createElement(App, props));
    emit(
      page.id ? path.slice(1) + "index.html" : "404.html",
      template
        .replace("<!--meta-->", () => meta)
        .replace("<!--page-->", () => content)
        .replace("<!--props-->", () => propsJSON),
    );
  }
  rmSync(".pages", { recursive: true, force: true });
  emit("main.js", "import '../src/main.js'");
  pages.forEach((p) => render(p));
  for (const [alias, id] of Object.entries(aliases))
    render(
      pages.find((p) => p.id === id),
      alias,
    );
  for (const [oldPath, label] of Object.entries(retired)) {
    const contact = pages.find((p) => p.id === 42);
    render(
      { ...contact, previous: label, title: label + " | Contact Akshararth" },
      oldPath,
    );
  }
  render({
    id: 0,
    path: "/404.html",
    title: "Page not found | Akshararth",
    description: "Return to Akshararth.",
    keywords: "",
  });
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages
      .map((p) => "  <url><loc>" + escapeText(domain + p.path) + "</loc></url>")
      .join("\n") +
    "\n</urlset>";
  return {
    root: resolve(".pages"),
    publicDir: resolve("public"),
    appType: "mpa",
    server: { fs: { allow: [resolve(".")] } },
    build: {
      outDir: resolve("dist"),
      emptyOutDir: true,
      rollupOptions: { input: entries },
    },
    plugins: [
      {
        name: "search-files",
        generateBundle() {
          // Allow crawlers to read the noindex directive on review builds.
          this.emitFile({
            type: "asset",
            fileName: "robots.txt",
            source:
              "User-agent: *\nAllow: /\n" +
              (domain ? "Sitemap: " + domain + "/sitemap.xml\n" : ""),
          });
          if (domain)
            this.emitFile({
              type: "asset",
              fileName: "sitemap.xml",
              source: sitemap,
            });
        },
      },
    ],
  };
});
