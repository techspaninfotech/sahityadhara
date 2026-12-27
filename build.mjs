import {
  readdirSync,
  cpSync as copy,
  readFileSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import s from "./site.json" with { type: "json" };
import policies from "./policies.json" with { type: "json" };
const base = new URL(
  process.env.SITE_URL || "https://sahityadhara.in/",
).href.replace(/\/?$/, "/");
const write = (name, body) => writeFileSync("dist/" + name, body);
mkdirSync("dist", { recursive: true });
for (const dir of ["reader", "assets"])
  copy(dir, "dist/" + dir, { recursive: true });
for (const family of ["sans", "serif"]) {
  const name = "noto-" + family + "-devanagari",
    path = "node_modules/@fontsource-variable/" + name;
  copy(
    `${path}/files/${name}-devanagari-wght-normal.woff2`,
    `dist/assets/${family}.woff2`,
  );
  copy(path + "/LICENSE", "dist/assets/" + family + "-license.txt");
}
copy("node_modules/lucide-static/LICENSE", "dist/assets/icons-license.txt");
const icon = (name) =>
  readFileSync(
    "node_modules/lucide-static/icons/" + name + ".svg",
    "utf8",
  ).replace("<svg", '<svg aria-hidden="true"');
const map = (a, f) => a.map(f).join("");
const link = (href, text, cls = "") =>
  `<a href="${href}" class="${cls}">${text}</a>`;
const logo = link(
  "./",
  '<img width="63" height="60" src="assets/logo.svg" alt=""><div>साहित्यधारा<small>SAHITYADHARA</small></div>',
  "logo",
);
const nav = map(
  ["./", "./#about", "./#services", "./#books", "./#publish", "contact/"],
  (url, i) => link(url, s.nav[i]),
);
const wa = (n) =>
  "https://wa.me/91" + n + "?text=" + encodeURIComponent(s.message);
const contacts = `<div class="contacts"><h3>${s.contact}</h3>${map(s.phones, (n) => `<div>${link("tel:+91" + n, icon("phone") + n)} ${link(wa(n), icon("message-circle") + "WhatsApp", "chat")}</div>`)}${link("mailto:" + s.email, icon("mail") + s.email)}</div>`;
const serviceNames = s.services.map((a) => a[0]);
const options = (a) =>
  map(["निवडा", ...a], (v, i) => `<option value="${i ? v : ""}">${v}</option>`);
const fields = [
  "author",
  "phone",
  "email",
  "city",
  "title",
  "category",
  "service",
  "summary",
  "message",
];
const form = `<section id="publish"><div class="wrap split"><aside>${contacts}<h3>प्रकाशन शुल्क</h3><p>${s.pricing}</p>${link("./#fees", "प्रकाशन शुल्काबाबत चौकशी करा", "btn outline")}</aside>
<form id="fees" action="https://formsubmit.co/ajax/${s.email}" method="post"><h2>${s.form}</h2>
<input type="hidden" name="_subject" value="साहित्यधारा प्रकाशन चौकशी"><input type="text" name="_honey" tabindex="-1" hidden autocomplete="off">
<div class="fields">${map(fields, (name, i) => `<label>${s.fields[i]}${i < 2 ? " *" : ""}${i > 6 ? `<textarea name="${name}" maxlength="2000"></textarea>` : i >= 5 ? `<select name="${name}">${options(i === 5 ? s.categories : serviceNames)}</select>` : `<input name="${name}" type="${["text", "tel", "email"][i] || "text"}" maxlength="150" ${i < 2 ? "required" : ""} ${!i ? 'pattern=".*[^ ].*"' : ""}>`}</label>`)}</div>
<label><input type="checkbox" required name="consent"> मी ${link("privacy/", "गोपनीयता धोरण")} वाचले असून संपर्कासाठी माझी संमती आहे. *</label>
<button class="btn">${s.submit} ${icon("send")}</button><output role="status" data-success="${s.success}"></output></form></div></section>`;
const heading = (t) => `<h2>${t}</h2><div class="orn">◆</div>`;
const card = (b, detail = false) =>
  `<article><img loading="lazy" alt="${b.title} मुखपृष्ठ" src="${b.cover}"><div><b>${b.category}</b><h2>${b.title}</h2><strong>${s.authors[b.author]}</strong><p>${b.description}</p><div class="actions">${link(b.url, icon("book-open") + "पुस्तक वाचा", "btn")}${detail ? link(b.bio || b.url, "लेखक परिचय", "btn outline") : link(b.slug + "/", "अधिक माहिती", "btn outline")}<button class="share" data-url="${b.slug}/" aria-label="दुवा शेअर करा">${icon("share-2")}</button></div><output></output></div></article>`;
const home = `<section class="hero"><div class="wrap"><div class="copy"><b>${icon("feather")} डिजिटल साहित्य प्रकाशन</b><h1>आपल्या साहित्याला देऊया<br><span>डिजिटल विश्वात नवी ओळख!</span></h1><p>${s.intro}</p><div class="actions">${link("./#publish", icon("pen-line") + s.publish, "btn")}${link("./#books", icon("book-open") + s.browse, "btn outline")}</div></div></div></section>
<section id="services" class="wrap">${heading("आमच्या प्रकाशन सेवा")}<div class="grid">${map(s.services, ([title, id]) => link("./#publish", icon(id) + title, "service"))}</div><button id="more" aria-expanded="false">सर्व सेवा पहा ${icon("chevron-down")}</button></section>
<section id="books">${heading(s.nav[3])}${map(s.books, (b) => card(b))}</section>
<section id="about" class="wrap split"><div><h2>साहित्यधाराविषयी</h2>${map(s.about, (t) => `<p>${t}</p>`)}</div><div><h2>साहित्यधाराच का निवडावी?</h2>${map(s.why, (t) => `<div class="point">${icon("circle-check")}${t}</div>`)}</div></section>
<section class="steps">${heading("प्रकाशन प्रक्रिया")}<ol class="wrap">${map(s.steps, (t) => `<li>${t}</li>`)}</ol></section>${form}`;
const footer = `<footer><div class="wrap"><div>${logo}<p>${s.tag}</p>${map(Object.entries(s.social), ([k, v]) => (v ? link(v, k) : ""))}</div><div><b>द्रुत दुवे</b>${nav}</div><div><b>प्रकाशन सेवा</b>${map(serviceNames.slice(0, 5), (t) => link("./#services", t))}</div><div><b>धोरणे</b>${map(Object.entries(policies), ([k, [title]]) => link(k + "/", title))}</div>${contacts}</div><center>© साहित्यधारा | सर्व हक्क राखीव. <time>${new Date().getFullYear()}</time></center></footer>`;
const urls = [];
copy("favicon.ico", "dist/favicon.ico");
const favicons = (prefix = "") => `<link rel="icon" href="${prefix}favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/svg+xml" sizes="any" href="${prefix}assets/favicon.svg"><link rel="apple-touch-icon" sizes="180x180" href="${prefix}assets/apple-touch-icon.png">`;

function page(path, title, desc, body, book) {
  const url = base + path;
  urls.push(url);
  mkdirSync("dist/" + path, { recursive: true });
  const schema = book
    ? {
        "@type": "Book",
        name: book.title,
        author: { "@type": "Person", name: s.authors[book.author] },
        image: base + book.cover,
        inLanguage: "mr",
      }
    : {
        "@type": "Organization",
        name: "साहित्यधारा",
        alternateName: "Sahityadhara",
        email: s.email,
        telephone: s.phones,
        logo: base + "assets/logo.svg",
      };
  write(
    path + "index.html",
    `<!doctype html><html lang="mr"><head><meta charset="utf-8"><base href="${path ? "../" : "./"}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | साहित्यधारा</title><meta name="description" content="${desc}"><meta name="keywords" content="${s.keywords}, Marathi Digital Publishing, Sahityadhara"><link rel="canonical" href="${url}"><meta property="og:title" content="${title} | साहित्यधारा"><meta property="og:url" content="${url}"><meta property="og:description" content="${desc}"><meta property="og:type" content="${book ? "book" : "website"}"><meta property="og:image" content="${base + (book?.cover || "assets/art.webp")}"><meta name="twitter:card" content="summary_large_image">${favicons()}<link rel="stylesheet" href="assets/site.css"><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", url: book ? url : base, ...schema })}</script><script defer src="assets/site.js"></script></head>
<body><header><div class="wrap">${logo}<nav id="nav">${nav}</nav>${link("tel:+91" + s.phones[0], icon("phone-call") + "संपर्क साधा", "btn")}<button id="menu" aria-label="मेनू" aria-expanded="false" aria-controls="nav">${icon("menu")}</button></div></header><main>${body}</main>${footer}
<button id="top" hidden aria-label="वर जा">${icon("arrow-up")}</button><div class="floating" hidden>${contacts}</div><button id="whatsapp" aria-expanded="false" aria-label="WhatsApp"><svg viewBox="0 0 32 32"><path fill="none" stroke="white" stroke-width="2" d="M5 23a13 13 0 1 1 5 5l-7 2Z"/><path fill="white" d="M10 9q2-1 3 2l1 2-2 2q1 3 6 5l2-2 4 2q0 5-6 3Q9 19 9 12Z"/></svg></button></body></html>`,
  );
}
page("", "मराठी डिजिटल साहित्य प्रकाशन | Sahityadhara", s.tag, home);
page(
  "contact/",
  "संपर्क",
  s.form,
  form.replace("./#fees", "contact/#fees").replaceAll("h2", "h1"),
);
for (const b of s.books)
  page(
    b.slug + "/",
    b.title + " – " + b.category,
    b.description,
    `<section>${card(b, true).replaceAll("h2", "h1")}</section>`,
    b,
  );
for (const [key, [title, ...paragraphs]] of Object.entries(policies))
  page(
    key + "/",
    title,
    paragraphs[0],
    `<section class="policy"><h1>${title}</h1>${map(paragraphs, (p) => `<p>${p}</p>`)}<p>सादर केलेल्या साहित्याचे हक्क किंवा आवश्यक परवानगी लेखकाकडे असणे बंधनकारक आहे. व्यावसायिक अटींवर सहमती व लेखकाची अंतिम मान्यता मिळाल्यानंतरच प्रकाशन होईल.</p>${contacts}</section>`,
  );
write(
  "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + base + "sitemap.xml",
);
write(
  "sitemap.xml",
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${map(urls, (url) => `<url><loc>${url}</loc></url>`)}</urlset>`,
);
// Keep the original reader files intact in source, including their original canonicals.
for (const file of readdirSync("reader").filter((f) => f.endsWith(".html"))) {
  const path = "reader/" + file;
  write(
    path,
    readFileSync(path, "utf8").replace('<meta charset="utf-8">', match => match + favicons("../")).replace(
      '× बंद</button><a href="index.html">',
      '× बंद</button><a href="../">साहित्यधारा</a><a href="index.html">',
    ),
  );
}
if (new URL(base).hostname === "sahityadhara.in") copy("CNAME", "dist/CNAME");
