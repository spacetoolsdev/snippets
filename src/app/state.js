import { loadItems, saveItems } from './storage.js';

export const state = {
    allItems: loadItems(),
    filteredItems: [],
    activeTags: [],
    isShowingFavorites: false,
    currentPage: 1,
    itemsPerPage: 10,
    itemToDeleteIndex: null
};

export function updateAllItems(newItems) {
    state.allItems = newItems;
    saveItems(state.allItems);
}

export function addItemToState(item) {
    state.allItems.unshift(item);
    saveItems(state.allItems);
}

export function updateItemInState(index, item) {
    state.allItems[index] = item;
    saveItems(state.allItems);
}

export function deleteItemFromState(index) {
    state.allItems.splice(index, 1);
    saveItems(state.allItems);
}