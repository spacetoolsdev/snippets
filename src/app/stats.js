import { state } from './state.js';
import { getText } from '../i18n/index.js';
import { openModal } from './modals.js';

function calculateStats() {
    const totalItems = state.allItems.length;
    const totalFavorites = state.allItems.filter(item => item.isFavorite).length;
    
    const tagCounts = {};
    state.allItems.forEach(item => {
        if (item.tags) {
            item.tags.forEach(tag => {
                const lowerTag = tag.toLowerCase();
                tagCounts[lowerTag] = (tagCounts[lowerTag] || 0) + 1;
            });
        }
    });
    
    const totalCopies = state.allItems.reduce((sum, item) => sum + (item.copyCount || 0), 0);
    const sortedTags = Object.keys(tagCounts).sort((a, b) => tagCounts[b] - tagCounts[a]);
    const top5Tags = sortedTags.slice(0, 5);
    const sortedItemsByCopyCount = [...state.allItems].sort((a, b) => (b.copyCount || 0) - (a.copyCount || 0));
    const top5CopiedItems = sortedItemsByCopyCount.slice(0, 5);
    const localStorageData = localStorage.getItem('storedItems') || '[]';
    const storageSizeInKb = (new Blob([localStorageData]).size / 1024).toFixed(2);
    
    return { totalItems, totalFavorites, top5Tags, tagCounts, top5CopiedItems, storageSizeInKb, totalCopies };
}

export function renderStats() {
    const statsContent = document.getElementById('statsContent');
    if (!statsContent) return;

    const stats = calculateStats();
    statsContent.innerHTML = '';

    const createStatItem = (label, value) => {
        const div = document.createElement('div');
        div.className = 'flex justify-between p-2.5 bg-bg-tertiary rounded-lg mb-2.5';
        div.innerHTML = `<h4 class="m-0 text-text-secondary">${label}</h4> <span class="font-bold text-accent">${value}</span>`;
        return div;
    };

    statsContent.appendChild(createStatItem(getText('stats_total_copies'), stats.totalCopies));
    statsContent.appendChild(createStatItem(getText('stats_total_items'), stats.totalItems));
    statsContent.appendChild(createStatItem(getText('stats_total_favorites'), stats.totalFavorites));
    statsContent.appendChild(createStatItem(getText('stats_total_storage'), `${stats.storageSizeInKb} KB`));
    
    const tagsTitle = document.createElement('h4');
    tagsTitle.className = 'mt-5 mb-1.5 text-text-primary';
    tagsTitle.textContent = getText('stats_top5_tags');
    statsContent.appendChild(tagsTitle);
    
    if (stats.top5Tags.length > 0) {
        stats.top5Tags.forEach(tag => {
            statsContent.appendChild(createStatItem(`#${tag}:`, stats.tagCounts[tag]));
        });
    } else {
        const noTags = document.createElement('p');
        noTags.className = 'text-sm text-text-secondary';
        noTags.textContent = getText('stats_no_tags');
        statsContent.appendChild(noTags);
    }

    const copiedItemsTitle = document.createElement('h4');
    copiedItemsTitle.className = 'mt-5 mb-1.5 text-text-primary';
    copiedItemsTitle.textContent = getText('stats_top5_copied');
    statsContent.appendChild(copiedItemsTitle);

    if (stats.top5CopiedItems.length > 0) {
        stats.top5CopiedItems.forEach(item => {
            const displayTitle = item.text.length > 30 ? item.text.substring(0, 27) + '...' : item.text;
            statsContent.appendChild(createStatItem(`"${displayTitle}"`, item.copyCount || 0));
        });
    } else {
        const noCopies = document.createElement('p');
        noCopies.className = 'text-sm text-text-secondary';
        noCopies.textContent = getText('stats_no_copies');
        statsContent.appendChild(noCopies);
    }
}

export function initStats() {
    document.getElementById('statsBtn')?.addEventListener('click', () => {
        renderStats();
        openModal('statsBalloon');
    });
}