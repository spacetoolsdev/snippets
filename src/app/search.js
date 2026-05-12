import { state } from './state.js';
import { renderItems } from './list.js';
import { getText } from '../i18n/index.js';

function normalizeText(text) {
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function updateNavButtons(showFavorites) {
    const homeBtn = document.getElementById('homeBtn');
    const favoritesBtn = document.getElementById('favoritesBtn');
    const searchInput = document.getElementById('searchInput');

    if (homeBtn && favoritesBtn) {
        if (showFavorites) {
            favoritesBtn.classList.replace('menu-btn', 'menu-btn-active');
            homeBtn.classList.replace('menu-btn-active', 'menu-btn');
        } else if (state.activeTags.length === 0 && (!searchInput || !searchInput.value.trim())) {
            homeBtn.classList.replace('menu-btn', 'menu-btn-active');
            favoritesBtn.classList.replace('menu-btn-active', 'menu-btn');
        } else {
            homeBtn.classList.replace('menu-btn-active', 'menu-btn');
            favoritesBtn.classList.replace('menu-btn-active', 'menu-btn');
        }
    }
}

function closeMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const useElement = mobileMenuToggle?.querySelector('use');
    
    if (sidebar && !sidebar.classList.contains('max-md:-translate-x-full')) {
        sidebar.classList.add('max-md:-translate-x-full');
        if(overlay) overlay.classList.add('opacity-0', 'pointer-events-none');
        if (useElement) {
            useElement.setAttribute('href', '/icons.svg#menu');
        }
    }
}

export function filterItems(searchTerm = '', tagsFilter = [], showFavorites = false) {
    const normalizedSearchTerm = normalizeText(searchTerm.toLowerCase());
    
    if (showFavorites) {
        state.filteredItems = state.allItems.filter(item => item.isFavorite);
    } else if (tagsFilter.length > 0) {
        const normalizedTagsToFilter = tagsFilter.map(tag => normalizeText(tag.toLowerCase()));
        
        const itemsWithTags = state.allItems.filter(item => {
            if (!item.tags || item.tags.length === 0) return false;
            const normalizedItemTags = item.tags.map(tag => normalizeText(tag.toLowerCase()));
            return normalizedTagsToFilter.some(tag => normalizedItemTags.includes(tag));
        });
        
        itemsWithTags.sort((a, b) => {
            const normalizedATags = (a.tags || []).map(tag => normalizeText(tag.toLowerCase()));
            const normalizedBTags = (b.tags || []).map(tag => normalizeText(tag.toLowerCase()));
            const aRelevance = normalizedTagsToFilter.filter(tag => normalizedATags.includes(tag)).length;
            const bRelevance = normalizedTagsToFilter.filter(tag => normalizedBTags.includes(tag)).length;
            return bRelevance - aRelevance;
        });
        
        state.filteredItems = itemsWithTags;
    } else {
        const searchObservationCheckbox = document.getElementById('searchObservationCheckbox');
        const isSearchingObservations = searchObservationCheckbox?.checked;

        state.filteredItems = state.allItems.filter(item => {
            if (isSearchingObservations) {
                const normalizedObservation = normalizeText((item.observation || '').toLowerCase());
                return normalizedObservation.includes(normalizedSearchTerm);
            } else {
                const normalizedItemText = normalizeText(item.text.toLowerCase());
                const normalizedTags = (item.tags || []).map(tag => normalizeText(tag.toLowerCase()));
                const tagsMatch = normalizedTags.some(tag => tag.includes(normalizedSearchTerm));
                return normalizedItemText.includes(normalizedSearchTerm) || tagsMatch;
            }
        });
    }

    updateNavButtons(showFavorites);

    state.currentPage = 1;
    renderItems();
}

export function initSearch() {
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const searchContentCheckbox = document.getElementById('searchContentCheckbox');
    const searchObservationCheckbox = document.getElementById('searchObservationCheckbox');
    const homeBtn = document.getElementById('homeBtn');
    const favoritesBtn = document.getElementById('favoritesBtn');

    // Monitora a digitação para filtrar e mostrar/esconder o botão de limpar
    searchInput?.addEventListener('input', (event) => {
        const searchTerm = event.target.value;
        const trimmedTerm = searchTerm.trim();
        
        // Lógica do botão de limpar: aparece se houver qualquer caractere
        if (searchTerm.length > 0) {
            clearSearchBtn?.classList.remove('hidden');
        } else {
            clearSearchBtn?.classList.add('hidden');
        }

        state.activeTags = [];
        state.isShowingFavorites = false;
        
        // Suporte para busca por múltiplas tags separadas por vírgula
        if (searchContentCheckbox?.checked && trimmedTerm.includes(',')) {
            const tagsFromSearch = trimmedTerm.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
            filterItems('', tagsFromSearch);
        } else {
            filterItems(trimmedTerm);
        }
    });

    // Evento para o botão de X (limpar campo)
    clearSearchBtn?.addEventListener('click', () => {
        if (searchInput) {
            searchInput.value = '';
            searchInput.focus();
        }
        clearSearchBtn.classList.add('hidden');
        filterItems('');
    });

    // Alterna entre buscar no conteúdo/tags ou nas observações
    searchContentCheckbox?.addEventListener('change', () => {
        if (searchContentCheckbox.checked) {
            if (searchObservationCheckbox) searchObservationCheckbox.checked = false;
            searchInput.placeholder = getText('search_placeholder_default');
        } else {
            searchContentCheckbox.checked = true;
            searchInput.placeholder = getText('search_placeholder_obs');
        }
        state.activeTags = [];
        filterItems(searchInput?.value || '');
    });

    searchObservationCheckbox?.addEventListener('change', () => {
        if (searchObservationCheckbox.checked) {
            if (searchContentCheckbox) searchContentCheckbox.checked = false;
            searchInput.placeholder = getText('search_placeholder_obs');
        } else {
            if (searchContentCheckbox) searchContentCheckbox.checked = true;
            searchInput.placeholder = getText('search_placeholder_default');
        }
        state.activeTags = [];
        filterItems(searchInput?.value || '');
    });

    // Navegação para a Home
    homeBtn?.addEventListener('click', () => {
        closeMobileMenu();
        if (searchInput) searchInput.value = '';
        if (clearSearchBtn) clearSearchBtn.classList.add('hidden');
        state.activeTags = [];
        state.isShowingFavorites = false;
        filterItems('');
        document.getElementById('content-area')?.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Navegação para Favoritos
    favoritesBtn?.addEventListener('click', () => {
        closeMobileMenu();
        if (searchInput) searchInput.value = '';
        if (clearSearchBtn) clearSearchBtn.classList.add('hidden');
        state.activeTags = [];
        state.isShowingFavorites = true;
        filterItems('', [], true);
        document.getElementById('content-area')?.scrollTo({ top: 0, behavior: 'smooth' });
    });
}