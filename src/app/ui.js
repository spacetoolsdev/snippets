import { getText } from '../i18n/index.js';

/**
 * Fecha o menu lateral no telemóvel e restaura o ícone original
 */
export function closeMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const useElement = mobileMenuToggle?.querySelector('use');

    if (sidebar && !sidebar.classList.contains('max-md:-translate-x-full')) {
        sidebar.classList.add('max-md:-translate-x-full');
        
        if (overlay) {
            overlay.classList.add('opacity-0', 'pointer-events-none');
        }
        
        if (useElement) {
            useElement.setAttribute('href', '/icons.svg#menu');
        }
    }
}

export function initUI() {
    const preloader = document.getElementById('preloader');
    
    if (preloader) {
        // Se o CSS já escondeu a tela via head script, só removemos do DOM imediatamente
        if (document.documentElement.classList.contains('skip-preloader')) {
            preloader.remove();
        } else {
            // Se for carregamento fresco, fazemos a animação de saída suave
            setTimeout(() => {
                preloader.classList.add('opacity-0', 'pointer-events-none');
                setTimeout(() => preloader.remove(), 500);
            }, 700);
        }
    }

    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const overlay = document.getElementById('overlay');
    const logoMinimized = document.getElementById('logo-minimized');

    // Alternar menu lateral (Desktop)
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            const root = document.documentElement;
            const isMinimized = root.style.getPropertyValue('--width-sidebar') === '90px';
            
            if (isMinimized) {
                root.style.setProperty('--width-sidebar', '260px');
                document.querySelectorAll('.btn-text').forEach(el => el.style.display = 'inline');
                sidebarToggle.setAttribute('data-tooltip', getText('tooltip_collapse'));
                sidebar.classList.remove('is-minimized');
            } else {
                root.style.setProperty('--width-sidebar', '90px');
                document.querySelectorAll('.btn-text').forEach(el => el.style.display = 'none');
                sidebarToggle.setAttribute('data-tooltip', getText('tooltip_expand'));
                sidebar.classList.add('is-minimized');
            }
            
            const globalTooltip = document.getElementById('global-tooltip');
            if(globalTooltip && !globalTooltip.classList.contains('hidden')) {
                globalTooltip.textContent = sidebarToggle.getAttribute('data-tooltip');
            }
        });
    }

    // Abrir/Fechar menu lateral (Mobile)
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            const isClosing = !sidebar.classList.contains('max-md:-translate-x-full');
            
            if (isClosing) {
                closeMobileMenu();
            } else {
                sidebar.classList.remove('max-md:-translate-x-full');
                overlay.classList.remove('opacity-0', 'pointer-events-none');
                mobileMenuToggle.querySelector('use')?.setAttribute('href', '/icons.svg#close');
            }
        });
    }

    if (overlay) {
        overlay.addEventListener('click', closeMobileMenu);
    }

    if (sidebar) {
        sidebar.addEventListener('click', (event) => {
            const btn = event.target.closest('button');
            const link = event.target.closest('a');
            
            if ((btn && btn.id !== 'sidebarToggle') || link) {
                closeMobileMenu();
            }
        });
    }
}