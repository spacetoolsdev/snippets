import { changeLanguage, currentLang } from '../i18n/index.js';
import { updateAllItems } from './state.js';
import { closeAllModals } from './modals.js';

export function initSettings() {
    const langPtBtn = document.getElementById('langPtBtn');
    const langEnBtn = document.getElementById('langEnBtn');

    function updateActiveButton() {
        if (currentLang === 'en') {
            langEnBtn?.classList.add('bg-bg-button-hover');
            langPtBtn?.classList.remove('bg-bg-button-hover');
        } else {
            langPtBtn?.classList.add('bg-bg-button-hover');
            langEnBtn?.classList.remove('bg-bg-button-hover');
        }
    }

    updateActiveButton();

    langPtBtn?.addEventListener('click', async () => {
        if (currentLang !== 'pt') {
            await changeLanguage('pt');
            window.location.reload(); 
        }
    });

    langEnBtn?.addEventListener('click', async () => {
        if (currentLang !== 'en') {
            await changeLanguage('en');
            window.location.reload();
        }
    });

    const confirmClearBtn = document.getElementById('confirmClearBtn');
    confirmClearBtn?.addEventListener('click', () => {
        updateAllItems([]);
        closeAllModals();
        window.location.reload();
    });
}