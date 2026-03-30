const LOCAL_STORAGE_KEY = 'storedItems';

export function loadItems() {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

export function saveItems(items) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
}

export function clearStorage() {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
}