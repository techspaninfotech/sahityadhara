# साहित्यधारा · Sahityadhara

Marathi-first static publishing site. Use Node.js 22.12+ or 24 and Python 3.

```sh
npm ci
npm start
```

The development server builds and serves dist on port 8000. Run npm run build after edits. Run npm test with Chromium at /usr/bin/chromium or set CHROMIUM to its executable path. The test starts a temporary server on 8173, checks internal paths and uses Playwright to exercise the UI. FormSubmit responses are simulated. No customer messages are sent.

## Deployment

Build from a clean checkout using npm ci and npm run build. Publish only dist/ to a static host with HTTPS and directory index support. Set SITE_URL to the final public URL including any path prefix before building for accurate canonical URLs, previews, robots and sitemap. The default is https://techspaninfotech.github.io/sahityadhara/ . Do not point the original Kapildhara subdomain at this build.

For GitHub Pages compatibility, choose GitHub Actions under Settings → Pages and manually run the Pages workflow from the merged default branch. Set the SITE_URL repository variable if using a custom domain. Check GitHub Pages usage limits before launch. Use a host that permits commercial business sites for this publishing service.

## Form activation and launch checks

1. Verify email and phones in site.json. The form posts JSON directly to the FormSubmit AJAX endpoint for contact.sahityadhara@gmail.com. This is the public recipient address. No credentials belong in this repository.
2. From each deployed origin, submit a controlled test with consent. The inbox owner must follow the FormSubmit activation email, checking spam if necessary. Repeat if changing recipient or domain. Send a second test and verify all fields arrive before advertising the form. Activation requests are not counted as successful enquiries.
3. Check browser network errors, FormSubmit status, spam filtering and activation if delivery fails. Allow connect-src https://formsubmit.co in any host CSP. Phone validation, required fields and duplicate suppression run in the browser. The _honey trap and provider filtering help reduce spam. Custom server-side field rules and durable deduplication would require a validation backend. A positive response means provider acceptance, not inbox delivery.
4. **Business owner review required before commercial launch.** Edit policies.json with approved privacy, retention, processing, rights, commercial terms, cancellation and refund details. Verify third-party processing, rights to all book assets, author approvals and contact details.

## Editing

- site.json contains Marathi copy, phones, public email, WhatsApp message, services as title and Lucide icon pairs, and optional social links as label-to-HTTPS-URL entries. Keep entries trusted and HTML-safe. Set social to an empty object to hide links.
- Add a unique author key and display name under authors. Append a books entry with a unique lowercase URL slug, title, category, author key, description, cover, url and bio. Use site-root-relative paths without a leading slash. Place new covers and self-contained reading pages under assets/books/SLUG/. The build copies assets recursively and generates the detail page, metadata and sitemap entry. Use only authorized material.
- reader/ is the original static collection from techspaninfotech/kapildhara gh-pages at a890001346d18d4b32ae24eaa35f25118f65c0fd. The build adds a return link to the drawer. Original canonical links and QR references remain with the original publisher site. Browser bookmarks and preferences use origin-local storage and do not migrate across domains.
- build.mjs renders the pages, assets/site.css handles layout and assets/site.js handles interactions. Local Noto fonts and Lucide icons ship with license notices. The hero artwork was generated for this project.
