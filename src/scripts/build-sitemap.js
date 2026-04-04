import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const publicDir = path.join(rootDir, 'public');

if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
}

const domain = 'https://snippets.spacetools.dev';

const staticRoutes = [
    { en: '/', pt: '/pt/' },
    { en: '/features/', pt: '/pt/features/' },
    { en: '/about/', pt: '/pt/about/' },
    { en: '/insights/', pt: '/pt/insights/' },
    { en: '/terms/', pt: '/pt/terms/' },
    { en: '/privacy/', pt: '/pt/privacy/' }
];

let urls = '';

const addUrl = (loc, priority = '0.8', changefreq = 'weekly') => {
    urls += `
    <url>
        <loc>${domain}${loc}</loc>
        <changefreq>${changefreq}</changefreq>
        <priority>${priority}</priority>
    </url>`;
};

staticRoutes.forEach(route => {
    let priority = '0.8';
    if (route.en === '/') priority = '1.0';
    else if (['/terms/', '/privacy/'].includes(route.en)) priority = '0.5';

    if (route.en) addUrl(route.en, priority);
    if (route.pt) addUrl(route.pt, priority);
});

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}
</urlset>`;

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap.trim());
console.log('Sitemap gerado com sucesso em public/sitemap.xml');