import { getText } from '../i18n/index.js';
import { state } from './state.js';
import { filterItems } from './search.js';
import { renderTagsBar } from './tags.js';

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

export function switchView(viewId) {
    const views = ['viewList', 'viewAdd', 'viewEdit', 'viewSettings', 'viewStats', 'viewInfo'];
    
    views.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.classList.add('hidden');
            el.classList.remove('flex');
        }
    });

    const target = document.getElementById(viewId);
    if (target) {
        target.classList.remove('hidden');
        target.classList.add('flex');
    }

    closeMobileMenu();
    
    document.getElementById('content-area')?.scrollTo({ top: 0, behavior: 'smooth' });
}

export function initUI() {
    const preloader = document.getElementById('preloader');
    
    if (preloader) {
        if (document.documentElement.classList.contains('skip-preloader')) {
            preloader.remove();
        } else {
            setTimeout(() => {
                preloader.classList.add('opacity-0', 'pointer-events-none');
                setTimeout(() => preloader.remove(), 500);
            }, 100);
        }
    }

    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const overlay = document.getElementById('overlay');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            if (sidebar.classList.contains('is-minimized')) {
                // EXPANDINDO O MENU (Controle nativo de largura)
                sidebar.style.width = 'var(--width-sidebar)';
                
                sidebar.querySelectorAll('.btn-text').forEach(el => el.style.display = 'block');
                sidebarToggle.setAttribute('data-tooltip', getText('tooltip_collapse'));
                sidebar.classList.remove('is-minimized');
            } else {
                // MINIMIZANDO O MENU (Controle nativo de largura)
                sidebar.style.width = 'var(--width-sidebar-collapsed)';
                
                sidebar.querySelectorAll('.btn-text').forEach(el => el.style.display = 'none');
                sidebarToggle.setAttribute('data-tooltip', getText('tooltip_expand'));
                sidebar.classList.add('is-minimized');
            }
            
            const globalTooltip = document.getElementById('global-tooltip');
            if(globalTooltip && !globalTooltip.classList.contains('hidden')) {
                globalTooltip.textContent = sidebarToggle.getAttribute('data-tooltip');
            }
        });
    }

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

    document.getElementById('homeBtn')?.addEventListener('click', () => {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = '';
        
        state.activeTags = [];
        state.isShowingFavorites = false;
        
        if (typeof filterItems === 'function') filterItems('');
        if (typeof renderTagsBar === 'function') renderTagsBar();
        
        switchView('viewList');
    });

    document.getElementById('favoritesBtn')?.addEventListener('click', () => {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = '';
        
        state.activeTags = [];
        state.isShowingFavorites = true;
        
        if (typeof filterItems === 'function') filterItems('');
        if (typeof renderTagsBar === 'function') renderTagsBar();
        
        switchView('viewList');
    });

    document.getElementById('tagsBtn')?.addEventListener('click', () => {
        switchView('viewList');
    });

    document.getElementById('addTextBtn')?.addEventListener('click', () => switchView('viewAdd'));
    document.getElementById('placeholderAddBtn')?.addEventListener('click', () => switchView('viewAdd'));
    document.getElementById('statsBtn')?.addEventListener('click', () => switchView('viewStats'));
    document.getElementById('settingsBtn')?.addEventListener('click', () => switchView('viewSettings'));
    document.getElementById('guideBtn')?.addEventListener('click', () => switchView('viewInfo'));

    document.querySelectorAll('.btn-back-view').forEach(btn => {
        btn.addEventListener('click', () => switchView('viewList'));
    });
}