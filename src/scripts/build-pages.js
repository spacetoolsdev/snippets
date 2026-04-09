import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pt from '../locales/pt.js';
import en from '../locales/en.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const locales = { pt, en };
const domain = 'https://snippets.spacetools.dev';

const pagesDir = path.resolve(__dirname, '../pages');
const componentsDir = path.resolve(__dirname, '../components');
const rootDir = path.resolve(__dirname, '../../');

const headerTemplate = fs.readFileSync(path.join(componentsDir, 'header.html'), 'utf-8');
const footerTemplate = fs.readFileSync(path.join(componentsDir, 'footer.html'), 'utf-8');

function getNestedValue(obj, objPath) {
    const value = objPath.split('.').reduce((acc, part) => acc && acc[part], obj);
    return typeof value === 'string' ? value : undefined;
}

function translateHTML(htmlText, locale) {
    return htmlText.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, p1) => {
        if (p1 === 'lang') return match;
        const value = getNestedValue(locale, p1);
        return value !== undefined ? value : match;
    });
}

function generateRootRedirect404() {
    const localesDir = path.resolve(__dirname, '../locales');
    const publicDir = path.resolve(__dirname, '../../public');
    
    const supportedLangs = fs.readdirSync(localesDir)
        .map(file => file.replace('.js', ''))
        .filter(lang => lang !== 'en');

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="robots" content="noindex">
    <script>
        const supported = ${JSON.stringify(supportedLangs)};
        const saved = localStorage.getItem('snippetsLang');
        const browser = navigator.language.split('-')[0];
        const lang = saved || browser;

        if (supported.includes(lang)) {
            window.location.replace('/' + lang + '/404/');
        } else {
            window.location.replace('/404/');
        }
    </script>
    <title>Redirecting...</title>
</head>
<body>
</body>
</html>`;

    if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
    }
    fs.writeFileSync(path.join(publicDir, '404.html'), htmlContent, 'utf-8');
    console.log(`✓ Redirect 404 dinâmico gerado em public/404.html para: ${supportedLangs.join(', ')}`);
}

function buildPages() {
    const pages = fs.readdirSync(pagesDir);

    for (const page of pages) {
        const pagePath = path.join(pagesDir, page, 'index.html');
        if (!fs.existsSync(pagePath)) continue;

        const template = fs.readFileSync(pagePath, 'utf-8');

        const alternateLinks = [];
        const navUrls = {};
        for (const [lKey, lData] of Object.entries(locales)) {
            let rName = lData.routes?.[page] ?? page;
            if (rName === 'home') rName = '';
            
            const absoluteUrl = lKey === 'en'
                ? `${domain}/${rName ? rName + '/' : ''}`
                : `${domain}/${lKey}/${rName ? rName + '/' : ''}`;
                
            const relativeUrl = lKey === 'en'
                ? `/${rName ? rName + '/' : ''}`
                : `/${lKey}/${rName ? rName + '/' : ''}`;
            
            navUrls[lKey] = relativeUrl;
            
            const hreflang = lKey === 'pt' ? 'pt-BR' : lKey;
            alternateLinks.push(`<link rel="alternate" hreflang="${hreflang}" href="${absoluteUrl}">`);
            
            if (lKey === 'en') {
                alternateLinks.push(`<link rel="alternate" hreflang="x-default" href="${absoluteUrl}">`);
            }
        }
        const alternateTagsHTML = alternateLinks.join('\n    ');

        for (const [langKey, locale] of Object.entries(locales)) {
            let routeName = locale.routes?.[page] ?? page;
            const isDefault = langKey === 'en';
            
            if (routeName === 'home') {
                routeName = '';
            }

            const outDirPath = isDefault 
                ? path.join(rootDir, routeName) 
                : path.join(rootDir, langKey, routeName);
            
            const outFilePath = path.join(outDirPath, 'index.html');

            const canonicalUrl = isDefault
                ? `${domain}/${routeName ? routeName + '/' : ''}`
                : `${domain}/${langKey}/${routeName ? routeName + '/' : ''}`;

            const seoLang = langKey === 'pt' ? 'pt-BR' : langKey;

            let fullHtml = template
                .replace(/<div\s+id="global-header-placeholder"\s*>\s*<\/div>/i, headerTemplate)
                .replace(/<div\s+id="global-footer-placeholder"\s*>\s*<\/div>/i, footerTemplate);

            let html = translateHTML(fullHtml, locale);
            
            html = html.replace(/\{\{\s*canonical_url\s*\}\}/g, canonicalUrl);
            html = html.replace(/\{\{\s*lang\s*\}\}/g, seoLang);
            html = html.replace(/\{\{\s*alternate_links\s*\}\}/g, alternateTagsHTML);
            html = html.replace(/\{\{\s*url_en\s*\}\}/g, navUrls.en);
            html = html.replace(/\{\{\s*url_pt\s*\}\}/g, navUrls.pt);
            
            const metaSupportedLocales = `<meta name="supported-locales" content="${Object.keys(locales).join(',')}">`;
            html = html.replace(/<\/head>/i, `    ${metaSupportedLocales}\n</head>`);

            if (!fs.existsSync(outDirPath)) {
                fs.mkdirSync(outDirPath, { recursive: true });
            }

            fs.writeFileSync(outFilePath, html, 'utf-8');
            console.log(`✓ Página gerada: ${langKey.toUpperCase()} -> ${outFilePath}`);
        }
    }
    
    generateRootRedirect404();
}

buildPages();