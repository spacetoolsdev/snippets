import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pt from '../locales/pt.js';
import en from '../locales/en.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename); // /src/scripts

const locales = { pt, en };
const domain = 'https://seusite.com'; // TODO: Altere para o domínio real do app

// Ajuste dos caminhos baseados na pasta src/
const pagesDir = path.resolve(__dirname, '../pages');
const componentsDir = path.resolve(__dirname, '../components');
const rootDir = path.resolve(__dirname, '../../'); // Raiz do projeto

// Lendo os templates do Header e Footer
const headerTemplate = fs.readFileSync(path.join(componentsDir, 'header.html'), 'utf-8');
const footerTemplate = fs.readFileSync(path.join(componentsDir, 'footer.html'), 'utf-8');

function getNestedValue(obj, objPath) {
    return objPath.split('.').reduce((acc, part) => acc && acc[part], obj);
}

// Função para processar chaves {{ }} em um texto HTML
function translateHTML(htmlText, locale) {
    return htmlText.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, p1) => {
        if (p1 === 'lang') return locale.lang;
        const value = getNestedValue(locale, p1);
        return value !== undefined ? value : match;
    });
}

function buildPages() {
    const pages = fs.readdirSync(pagesDir);

    for (const page of pages) {
        const pagePath = path.join(pagesDir, page, 'index.html');
        if (!fs.existsSync(pagePath)) continue;

        const template = fs.readFileSync(pagePath, 'utf-8');

        for (const [langKey, locale] of Object.entries(locales)) {
            let routeName = locale.routes?.[page] ?? page;
            const isDefault = langKey === 'en'; // Inglês como raiz
            
            // Regra para a Landing Page (home) ficar na raiz e não em /home/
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

            // 1. Traduz e prepara o Header e Footer específicos para este idioma
            let translatedHeader = translateHTML(headerTemplate, locale);
            let translatedFooter = translateHTML(footerTemplate, locale);

            // 2. Traduz a página inteira
            let html = translateHTML(template, locale);
            html = html.replace(/\{\{\s*canonical_url\s*\}\}/g, canonicalUrl);

            // 3. Injeta o Header e Footer nos placeholders
            html = html.replace(/<div\s+id="global-header-placeholder"\s*>\s*<\/div>/i, translatedHeader);
            html = html.replace(/<div\s+id="global-footer-placeholder"\s*>\s*<\/div>/i, translatedFooter);

            if (!fs.existsSync(outDirPath)) {
                fs.mkdirSync(outDirPath, { recursive: true });
            }

            fs.writeFileSync(outFilePath, html, 'utf-8');
            console.log(`Página gerada: ${outFilePath}`);
        }
    }
}

buildPages();