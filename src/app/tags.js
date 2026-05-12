import { state } from './state.js';
import { filterItems } from './search.js';
import { getText } from '../i18n/index.js';

export function getAllTags() {
    const allTags = state.allItems.flatMap(item => item.tags || []);
    return [...new Set(allTags)].sort();
}

// Renderiza a Pill Bar
export function renderTagsBar() {
    const tagsBarContainer = document.getElementById('tagsBarContainer');
    const tagsBar = document.getElementById('tagsBar');
    
    if (!tagsBar || !tagsBarContainer) return;
    
    tagsBar.innerHTML = '';
    const tags = getAllTags();
    
    // Se não tiver tags, esconde a barra
    if (tags.length === 0) {
        tagsBarContainer.classList.add('hidden');
        return;
    }

    tagsBarContainer.classList.remove('hidden');

    tags.forEach(tag => {
        const tagButton = document.createElement('button');
        tagButton.textContent = `#${tag}`;
        tagButton.className = `border-0 py-1.5 px-4 rounded-full cursor-pointer text-sm active:opacity-70 transition-all duration-300 whitespace-nowrap shrink-0 ${state.activeTags.includes(tag) ? 'bg-accent text-text-dark font-bold' : 'bg-bg-tertiary text-text-primary hover:bg-bg-button-hover'}`;
        
        tagButton.addEventListener('click', (e) => {
            // TRAVA DE SEGURANÇA: Se o usuário estiver arrastando a barra, ignora o clique!
            if (tagsBar.dataset.isDragging === 'true') {
                e.preventDefault();
                return;
            }

            const tagIndex = state.activeTags.indexOf(tag);
            if (tagIndex > -1) {
                state.activeTags.splice(tagIndex, 1);
            } else {
                state.activeTags.push(tag);
            }
            
            const searchInput = document.getElementById('searchInput');
            if (searchInput) searchInput.value = '';
            
            state.isShowingFavorites = false;
            renderTagsBar(); 
            filterItems('', state.activeTags); 
        });
        
        tagsBar.appendChild(tagButton);
    });
}

function removeDuplicatesFromTagInput(inputElement) {
    const tags = inputElement.value
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag !== '');

    const uniqueTags = [...new Set(tags)];
    const endsWithComma = inputElement.value.endsWith(', ');
    inputElement.value = uniqueTags.join(', ') + (endsWithComma ? ', ' : '');
}

function renderAutocomplete(inputElement, autocompleteContainer) {
    const text = inputElement.value;
    const lastTag = text.split(',').pop().trim().toLowerCase();
    
    if (lastTag.length < 2) {
        autocompleteContainer.classList.add('hidden');
        return;
    }

    const allTags = getAllTags();
    const suggestions = allTags.filter(tag => tag.toLowerCase().startsWith(lastTag));
    
    autocompleteContainer.innerHTML = '';
    
    if (suggestions.length > 0) {
        suggestions.forEach(tag => {
            const item = document.createElement('div');
            item.className = 'p-2.5 cursor-pointer text-text-primary text-sm transition-colors duration-300 hover:bg-bg-tertiary';
            item.textContent = `#${tag}`;
            
            item.addEventListener('click', () => {
                const allParts = inputElement.value.split(',').map(p => p.trim());
                allParts.pop();
                inputElement.value = allParts.join(', ') + (allParts.length > 0 ? ', ' : '') + tag + ', ';
                removeDuplicatesFromTagInput(inputElement);
                autocompleteContainer.classList.add('hidden');
                inputElement.focus();
            });
            
            autocompleteContainer.appendChild(item);
        });
        autocompleteContainer.classList.remove('hidden');
    } else {
        autocompleteContainer.classList.add('hidden');
    }
}

function handleAutocompleteNavigation(event, inputElement, autocompleteContainer) {
    const items = autocompleteContainer.querySelectorAll('div');
    if (items.length === 0) return;

    let selectedIndex = -1;
    for (let i = 0; i < items.length; i++) {
        if (items[i].classList.contains('bg-bg-tertiary')) {
            selectedIndex = i;
            break;
        }
    }

    if (event.key === 'ArrowDown') {
        event.preventDefault();
        selectedIndex = (selectedIndex + 1) % items.length;
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        selectedIndex = (selectedIndex - 1 + items.length) % items.length;
    } else if (event.key === 'Enter' && selectedIndex !== -1) {
        event.preventDefault();
        items[selectedIndex].click();
        return;
    } else {
        return;
    }

    items.forEach(item => item.classList.remove('bg-bg-tertiary'));
    if (items[selectedIndex]) {
        items[selectedIndex].classList.add('bg-bg-tertiary');
        items[selectedIndex].scrollIntoView({ block: 'nearest' });
    }
}

function handleTagInput(event, inputElement, autocompleteContainer) {
    if (event.key === 'Enter') {
        const hasSelection = autocompleteContainer.querySelector('.bg-bg-tertiary');
        if (hasSelection) return;

        event.preventDefault();
        removeDuplicatesFromTagInput(inputElement);

        const inputValue = inputElement.value.trim();
        if (inputValue && !inputValue.endsWith(',')) {
            inputElement.value = inputValue + ', ';
        }

        inputElement.selectionStart = inputElement.selectionEnd = inputElement.value.length;
    }
}

export function initTags() {
    renderTagsBar();

    // === LÓGICA DE ARRASTAR PARA ROLAR (Drag to Scroll) ===
    const tagsBar = document.getElementById('tagsBar');
    if (tagsBar) {
        let isDown = false;
        let startX;
        let scrollLeft;

        tagsBar.addEventListener('mousedown', (e) => {
            isDown = true;
            tagsBar.dataset.isDragging = 'false'; // Reseta o estado
            startX = e.pageX - tagsBar.offsetLeft;
            scrollLeft = tagsBar.scrollLeft;
            // Opcional: muda o cursor para uma "mãozinha agarrando"
            tagsBar.style.cursor = 'grabbing'; 
        });

        tagsBar.addEventListener('mouseleave', () => {
            isDown = false;
            tagsBar.style.cursor = '';
        });

        tagsBar.addEventListener('mouseup', () => {
            isDown = false;
            tagsBar.style.cursor = '';
        });

        tagsBar.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - tagsBar.offsetLeft;
            const walk = (x - startX); // Calcula a distância movida exata
            
            // Se moveu mais de 5 pixels, consideramos que foi um "Arrasto" e não um "Clique"
            if (Math.abs(walk) > 5) {
                tagsBar.dataset.isDragging = 'true';
            }
            
            // O multiplicador foi removido! Agora o movimento é 1:1 com o mouse
            tagsBar.scrollLeft = scrollLeft - walk; 
        });
    }

    const tagInput = document.getElementById('tagInput');
    const autocompleteContainer = document.getElementById('autocompleteContainer');
    const editTagInput = document.getElementById('editTagInput');
    const editAutocompleteContainer = document.getElementById('editAutocompleteContainer');

    if (tagInput && autocompleteContainer) {
        tagInput.addEventListener('input', () => renderAutocomplete(tagInput, autocompleteContainer));
        tagInput.addEventListener('keydown', (e) => handleAutocompleteNavigation(e, tagInput, autocompleteContainer));
        tagInput.addEventListener('keydown', (e) => handleTagInput(e, tagInput, autocompleteContainer));
        tagInput.addEventListener('blur', () => setTimeout(() => autocompleteContainer.classList.add('hidden'), 100));
    }

    if (editTagInput && editAutocompleteContainer) {
        editTagInput.addEventListener('input', () => renderAutocomplete(editTagInput, editAutocompleteContainer));
        editTagInput.addEventListener('keydown', (e) => handleAutocompleteNavigation(e, editTagInput, editAutocompleteContainer));
        editTagInput.addEventListener('keydown', (e) => handleTagInput(e, editTagInput, editAutocompleteContainer));
        editTagInput.addEventListener('blur', () => setTimeout(() => editAutocompleteContainer.classList.add('hidden'), 100));
    }
}