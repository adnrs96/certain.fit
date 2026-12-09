import { readFile, writeFile } from "node:fs/promises";
import { getPageSeo, render, renderSeoHead, seoPages, siteOrigin } from "../dist-ssr/entry-server.js";

const dist = new URL("../dist/", import.meta.url);
const template = await readFile(new URL("index.html", dist), "utf8");
const appTemplate = await readFile(new URL("app.html", dist), "utf8");
if (!template.includes("<!-- seo-head:start -->") || !template.includes('<div id="root"></div>')) {
  throw new Error("The prerender template is missing its SEO or root placeholder.");
}
for (const path of [...seoPages.map(page => page.path), "/404", "/app"]) {
  const page = getPageSeo(path);
  const baseHtml = path === "/app" ? appTemplate : template;
  const html = baseHtml
    .replace(/<!-- seo-head:start -->[\s\S]*?<!-- seo-head:end -->/, () => `<!-- seo-head:start -->\n    ${renderSeoHead(page)}\n    <!-- seo-head:end -->`)
    .replace('<div id="root"></div>', () => `<div id="root">${path === "/app" ? "" : render(path)}</div>`);
  await writeFile(new URL(path === "/" ? "index.html" : `${path.slice(1)}.html`, dist), html);
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${seoPages.map(page => `  <url><loc>${siteOrigin}${page.path}</loc></url>`).join("\n")}\n</urlset>\n`;
await writeFile(new URL("sitemap.xml", dist), sitemap);
await writeFile(new URL("sitemap-pages.xml", dist), sitemap);
console.log(`Prerendered ${seoPages.length} public pages, an app shell and a 404 page; generated sitemap.xml and sitemap-pages.xml.`);
