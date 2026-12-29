import React from "react";
import { hydrateRoot } from "react-dom/client";
import { App } from "./app.jsx";
import { mountBrandCursor } from "./cursor.js";
import "./style.css";

const props = JSON.parse(document.getElementById("data").textContent);
hydrateRoot(document.getElementById("root"), React.createElement(App, props));

// Keep bookmarks from the original long page and the five-page preview.
const legacy = {
  services: "/#services",
  accounting: "/accounting-advisory/",
  subsidies: "/subsidies-incentives/",
  testimonials: "/client-voices/",
  financing: "/loans/",
  loans: "/loans/",
  finance: "/finance/",
  faq: "/faqs/",
  faqs: "/faqs/",
  process: "/process/",
  about: "/about/",
  clients: "/industries/",
  industries: "/industries/",
  "who-we-serve": "/industries/",
  why: "/about/",
  "why-us": "/about/",
  contact: "/contact/",
};
function followBookmark() {
  const id = location.hash.slice(1);
  const target = Object.hasOwn(legacy, id) && legacy[id];
  if (target && !document.getElementById(id) && target !== props.page.path)
    location.replace(target);
}
followBookmark();
window.addEventListener("hashchange", followBookmark);
mountBrandCursor();
