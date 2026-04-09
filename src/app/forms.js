import { state, addItemToState, updateItemInState, deleteItemFromState } from './state.js';
import { filterItems } from './search.js';
import { closeAllModals } from './modals.js';
import { switchView } from './ui.js';
import { renderTagsBar } from './tags.js';

export function initForms() {
    const addItemForm = document.getElementById('addItemForm');
    const itemInput = document.getElementById('itemInput');
    const tagInput = document.getElementById('tagInput');
    const itemObservation = document.getElementById('itemObservation');
    const itemIsCodeCheckbox = document.getElementById('itemIsCodeCheckbox');

    addItemForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        const newText = itemInput.value.trim();

        if (!newText) {
            itemInput.classList.add('border-danger');
            return;
        }

        itemInput.classList.remove('border-danger');

        let newTags = tagInput.value.split(',').map(tag => tag.trim().replace(/^#/, '')).filter(tag => tag !== '');
        newTags = [...new Set(newTags)];

        const newItem = {
            text: newText,
            tags: newTags,
            isFavorite: false,
            observation: itemObservation.value.trim(),
            copyCount: 0,
            isCode: itemIsCodeCheckbox.checked
        };

        addItemToState(newItem);

        itemInput.value = '';
        tagInput.value = '';
        itemObservation.value = '';
        itemIsCodeCheckbox.checked = false;

        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = '';
        
        state.activeTags = [];
        state.isShowingFavorites = false;
        
        filterItems('');
        renderTagsBar();
        switchView('viewList');
    });

    itemInput?.addEventListener('input', () => {
        itemInput.classList.remove('border-danger');
    });

    const editItemForm = document.getElementById('editItemForm');
    const editItemIndex = document.getElementById('editItemIndex');
    const editItemInput = document.getElementById('editItemInput');
    const editItemObservation = document.getElementById('editItemObservation');
    const editItemIsCodeCheckbox = document.getElementById('editItemIsCodeCheckbox');
    const editTagInput = document.getElementById('editTagInput');

    editItemForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        const indexToEdit = parseInt(editItemIndex.value);
        const newText = editItemInput.value.trim();

        if (!newText) {
            editItemInput.classList.add('border-danger');
            return;
        }

        editItemInput.classList.remove('border-danger');

        let newTags = editTagInput.value.split(',').map(tag => tag.trim().replace(/^#/, '')).filter(tag => tag !== '');
        newTags = [...new Set(newTags)];

        if (!isNaN(indexToEdit)) {
            const updatedItem = {
                ...state.allItems[indexToEdit],
                text: newText,
                tags: newTags,
                observation: editItemObservation.value.trim(),
                isCode: editItemIsCodeCheckbox.checked
            };

            updateItemInState(indexToEdit, updatedItem);
            
            const searchInput = document.getElementById('searchInput');
            filterItems(searchInput?.value || '', state.activeTags, state.isShowingFavorites);
            renderTagsBar();
            switchView('viewList');
        }
    });

    editItemInput?.addEventListener('input', () => {
        editItemInput.classList.remove('border-danger');
    });

    const confirmYesBtn = document.getElementById('confirmYesBtn');
    confirmYesBtn?.addEventListener('click', () => {
        if (state.itemToDeleteIndex !== null) {
            deleteItemFromState(state.itemToDeleteIndex);
            
            const searchInput = document.getElementById('searchInput');
            filterItems(searchInput?.value || '', state.activeTags, state.isShowingFavorites);
            
            renderTagsBar();
            state.itemToDeleteIndex = null;
            closeAllModals();
        }
    });
}