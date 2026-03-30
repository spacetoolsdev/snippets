import { initI18n } from '../i18n/index.js';
import { initUI } from './ui.js';
import { initTooltips } from './tooltip.js';
import { initModals } from './modals.js';
import { initSearch, filterItems } from './search.js';
import { initTags } from './tags.js';
import { initForms } from './forms.js';
import { initSettings } from './settings.js';
import { initBackup } from './backup.js';
import { initStats } from './stats.js';

document.addEventListener('DOMContentLoaded', async () => {
    await initI18n();
    initUI();
    initTooltips();
    initModals();
    initSearch();
    initTags();
    initForms();
    initSettings();
    initBackup();
    initStats();
    
    filterItems(''); 
});