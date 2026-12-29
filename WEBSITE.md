# Akshararth Financial Advisory

This project includes 37 main pages. The 18 core topics from the company’s outline sit alongside a 19-product catalogue, subsidy guidance, a ten-step process, 15 illustrative stories, 33 short answers in the Knowledge Centre, two worked guides and 14 FAQs. The company’s planning notes and suggested future location pages stay out of the published content.

## Run the source locally

Use Node.js 22.12 or later in the 22.x series, or Node.js 24, with npm. Open a terminal in the extracted folder containing package.json.

1. Run `npm ci` to install the locked dependencies.
2. Run `npm run dev` and open the local address shown in the terminal. Restart the server after changing Markdown or the build configuration.
3. Run `npm test` to build the static files and check every page, link target, asset, navigation menu, form fallback and legacy URL.
4. Run `npm run preview` to review the built site on the local address it prints.

## Review the site

- On the home page, open **Finance products**. Select a facility, then follow its assessment button. The contact form should show the facility you chose.
- Open **Subsidies & incentives** and choose **Request a subsidy assessment**. Use the optional project details, then choose **Prepare email draft**. Use test details only.
- Choose **Funding assessment** to return to funding questions. The form keeps shared details and excludes fields specific to the other form from the draft.
- The site has no backend. A visitor can copy the message or send it from an email app. Long messages offer the copy option. No form submission is stored by this site.
- Test **Our process** on a phone using the swipeable steps. Check the **Client voices** example controls, the FAQs and the article links in **Knowledge centre**.

## Edit the website

| File | Purpose |
| --- | --- |
| `content.md` | Page copy, section titles, tables, SEO text, calls to action and contact details |
| `content.js` | Parses Markdown, builds the navigation, defines old paths and the shared disclaimer |
| `src/ui.jsx` | Header, mobile navigation, footer, links and tables |
| `src/pages.jsx` | Page layouts, client examples, article navigation, FAQs and process steps |
| `src/contact.jsx` | Form fields, validation and local email drafts |
| `src/style.css`, `src/motion.js` and `src/cursor.js` | Branding, responsive layouts, reduced motion and desktop cursor |
| `public/` | Logo, icon, photos and third-party notices |
| `seo.js` | Selects the production origin, canonical links, social cards and structured data |
| `src/photos.js` | Associates pages with photos and their dimensions |
| `vite.config.js` | Builds an HTML document for every URL, including the 404 page |

Keep the page numbers, section hierarchy, route lines and SEO field labels intact when editing copy. Page numbers are stable identifiers with deliberate gaps. For an internal link, use Markdown such as `[Finance products](#page-09)`. The build translates it into the actual path. The contact page is 42, subsidy guidance is 43, client stories are 44 and website information is 45. Page 42 lists the phone, general email and query email in that order. The footer uses the same details. If the phone number changes, update the WhatsApp link in content.md to match. Rebuild the site after edits.

## Review before publication

- The phone and WhatsApp number is +91 97027 74559. General information uses info@aksharath.com. The enquiry drafts and privacy questions use contact@akshararth.com. The two domains differ by one letter, as supplied. Confirm both inboxes before publication. The listed hours are Monday to Saturday, 9 am to 7 pm IST.
- The client stories are presented as illustrations. Confirm the service descriptions, financial and subsidy guidance, examples, privacy wording and terms with the company before release.
- The palette uses #004aad, #ff751f and white. The site includes Poppins. Keyword text uses Recoleta Alt when locally available, with Poppins as fallback. Add a licensed webfont and an @font-face rule to guarantee Recoleta Alt on every device.
- The former services and audience links open the catalogue and industries pages. Eight older service links covering accounting, tax, business advisory and personal lending show an availability notice with the contact form.
- The default review build requests `noindex,nofollow`. This setting is a request to search engines. Anyone able to open a public deployment can see it. Keep the files local or use access-controlled hosting while reviewing.

## Search and deployment

The source supports two builds. Both use real HTML files at directory URLs. Use the folder containing package.json as the project root. The output folder is `dist`.

| Purpose | Command | Search settings |
| --- | --- | --- |
| Private review | `npm test` without CANONICAL_ORIGIN | All pages request no indexing. No public sitemap or production canonical links. |
| Company launch | `npm run build:seo` | The 37 main pages allow indexing under https://www.akshararth.com. The build includes sitemap.xml, robots.txt, canonical links, JSON-LD and social previews. |

The SEO deployment ZIP already contains the launch build at its root. Use this version only for the company domain. If a different primary domain is approved, set `CANONICAL_ORIGIN` to its full HTTPS origin and rebuild from source. A path, query or fragment will fail the build.

For a later Git-based release on Vercel or Netlify, keep the included build command `npm test` and set `CANONICAL_ORIGIN=https://www.akshararth.com` in the **production environment only**. A production origin explicitly enables indexing. Vercel preview and Netlify deploy-preview contexts remain excluded. Automatic host URLs alone never enable indexing.

Serve the site at the root of the domain with directory indexes. Keep 404.html for unknown URLs and return HTTP 404 for those requests. Avoid catch-all rewrites to the homepage. The two existing aliases declare their preferred URLs as /loans/ and /industries/. Eight retired service notices and the error page request no indexing.

## Search review checklist

1. Before launch, check the primary hostname, both email spellings, opening hours, office address and the scope of the finance and subsidy services. Keep the business details in seo.js consistent with page 42. Review the two guides and FAQs with a company advisor.
2. Edit the title and description under each page’s SEO settings in content.md. Search themes are editorial notes. Use the service names customers recognise and describe what the page actually covers.
3. To test locally, run `npm run build:seo` followed by `npm run preview`. Inspect /robots.txt, /sitemap.xml, the homepage, /msme-loans/, /subsidies-incentives/ and /contact/. Confirm the intended URL and the robots directive in the page source.
4. After launch, check that the production host serves the correct page for each address, redirects alternate hostnames to the selected domain, and adds no conflicting X-Robots-Tag header. Verify the site in Google Search Console and submit /sitemap.xml. Use URL Inspection on key service pages, then follow indexing and search performance there.

[Google Search Console](https://search.google.com/search-console/) · [Sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Google Rich Results Test](https://search.google.com/test/rich-results)

For local testing of the deployment ZIP on Windows with Python installed, extract the ZIP, open its folder in a terminal and run `py -m http.server 8000 --bind 127.0.0.1`. Visit `http://127.0.0.1:8000/` and press Ctrl+C to stop. Use the separate self-contained HTML preview if you prefer to open a file directly.
