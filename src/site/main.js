document.addEventListener('DOMContentLoaded', async () => {
    // --- 1. CONFIGURAÇÃO DE IDIOMAS (REDIRECIONAMENTO) ---
    const metaTag = document.querySelector('meta[name="supported-locales"]');
    let availableLocales = ['en'];
    
    if (metaTag) {
        // Plano A: Pega da Meta Tag gerada no build
        availableLocales = metaTag.content.split(',');
    } else {
        // Plano B: Backup dinâmico de segurança lendo as tags de alternate
        const alternates = document.querySelectorAll('link[rel="alternate"]');
        if (alternates.length > 0) {
            availableLocales = Array.from(alternates).map(l => l.hreflang);
        } else {
            availableLocales = ['en', 'pt']; // Fallback de emergência
        }
    }

    const getTargetLang = () => {
        const saved = localStorage.getItem('snippetsLang');
        if (saved && availableLocales.includes(saved)) return saved;

        const browserLang = navigator.language.split('-')[0];
        if (availableLocales.includes(browserLang)) return browserLang;

        return 'en';
    };

    const userLang = getTargetLang();
    const currentPath = window.location.pathname;
    const isRoot = currentPath === '/' || currentPath === '/index.html';

    if (userLang !== 'en' && isRoot) {
        window.location.href = `/${userLang}/`;
        return;
    } 
    
    if (userLang === 'en' && currentPath.includes('/pt/')) {
        window.location.href = '/';
        return;
    }

    // --- 2. EFEITO DE SCROLL NO HEADER ---
    const headerNav = document.querySelector('header nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            headerNav?.classList.add('shadow-accent/5', 'border-accent/20');
        } else {
            headerNav?.classList.remove('shadow-accent/10', 'border-accent/20');
        }
    });

    // --- 3. LÓGICA DE MENUS (IDIOMA E MOBILE) ---
    const langSwitcher = document.getElementById('languageSwitcher');
    const langToggleBtn = document.getElementById('langToggleBtn');
    const langPopover = document.getElementById('langPopover');
    const langChevron = document.getElementById('langChevron');

    const mobileMenu = document.getElementById('mobileMenu');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDropdown = document.getElementById('mobileDropdown');
    const menuIcon = document.querySelector('#menuIcon use');

    // Funções de Controle
    function closeLangPopover() {
        langPopover?.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
        langChevron?.classList.remove('rotate-180');
    }

    function closeMobileMenu() {
        mobileDropdown?.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
        menuIcon?.setAttribute('href', '/icons.svg#menu');
        mobileMenuBtn?.classList.remove('bg-bg-tertiary');
    }

    // Eventos do Seletor de Idiomas
    if (langToggleBtn && langPopover) {
        langToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !langPopover.classList.contains('opacity-0');
            
            if (isOpen) {
                closeLangPopover();
            } else {
                closeMobileMenu();
                langPopover.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
                langChevron?.classList.add('rotate-180');
            }
        });

        langPopover.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                const selectedLang = link.getAttribute('data-lang');
                if (!selectedLang) return;
                
                localStorage.setItem('snippetsLang', selectedLang);
                closeLangPopover();

                const alternateLink = document.querySelector(`link[rel="alternate"][hreflang="${selectedLang}"]`);
                
                if (alternateLink && alternateLink.href) {
                    try {
                        const targetUrl = new URL(alternateLink.href);
                        window.location.href = targetUrl.pathname;
                    } catch(err) {
                        window.location.href = alternateLink.href;
                    }
                } else {
                    window.location.href = selectedLang === 'en' ? '/' : `/${selectedLang}/`;
                }
            });
        });
    }

    // Eventos do Menu Mobile
    if (mobileMenuBtn && mobileDropdown) {
        mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !mobileDropdown.classList.contains('opacity-0');
            
            if (isOpen) {
                closeMobileMenu();
            } else {
                closeLangPopover(); // Fecha o idioma se abrir mobile
                mobileDropdown.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
                menuIcon?.setAttribute('href', '/icons.svg#close');
                mobileMenuBtn.classList.add('bg-bg-tertiary');
            }
        });

        mobileDropdown.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => closeMobileMenu());
        });
    }

    // Listener Global para fechar ao clicar fora
    document.addEventListener('click', (e) => {
        if (langSwitcher && !langSwitcher.contains(e.target)) {
            closeLangPopover();
        }
        if (mobileMenu && !mobileMenu.contains(e.target)) {
            closeMobileMenu();
        }
    });

    // --- 4. ANO ATUAL NO FOOTER ---
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});