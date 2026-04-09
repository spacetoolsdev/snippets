import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pt from '../locales/pt.js';
import en from '../locales/en.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '../../');
const publicDir = path.join(rootDir, 'public');
const pagesDir = path.resolve(__dirname, '../pages');

if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
}

const domain = 'https://snippets.spacetools.dev';
const locales = { pt, en };

let urls = '';

const addUrl = (loc, lastmod, priority = '0.8', changefreq = 'weekly') => {
    urls += `
    <url>
        <loc>${domain}${loc}</loc>
        <lastmod>${lastmod}</lastmod>
        <changefreq>${changefreq}</changefreq>
        <priority>${priority}</priority>
    </url>`;
};

const pages = fs.readdirSync(pagesDir);

for (const page of pages) {
    const pagePath = path.join(pagesDir, page, 'index.html');
    if (!fs.existsSync(pagePath)) continue;

    if (page === '404' || page === 'app') continue;

    const stat = fs.statSync(pagePath);
    const lastmod = stat.mtime.toISOString().split('T')[0];

    let priority = '0.8';
    if (page === 'home') priority = '1.0';
    else if (['terms', 'privacy'].includes(page)) priority = '0.5';

    for (const [langKey, locale] of Object.entries(locales)) {
        let routeName = locale.routes?.[page] ?? page;
        if (routeName === 'home') routeName = '';

        const locPath = langKey === 'en'
            ? `/${routeName ? routeName + '/' : ''}`
            : `/${langKey}/${routeName ? routeName + '/' : ''}`;

        addUrl(locPath, lastmod, priority);
    }
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}
</urlset>`;

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap.trim());
console.log('✓ Sitemap dinâmico gerado com sucesso em public/sitemap.xml');