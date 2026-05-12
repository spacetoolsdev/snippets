import { state, updateItemInState } from './state.js';
import { getText } from '../i18n/index.js';
import { openModal } from './modals.js';
import hljs from 'highlight.js';
import { switchView } from './ui.js';

export function renderItems() {
    const resultsList = document.getElementById('resultsList');
    const emptyState = document.getElementById('emptyStatePlaceholder');
    const backupWarning = document.getElementById('backupWarningPlaceholder');
    
    resultsList.innerHTML = '';
    emptyState.classList.add('hidden');
    if (backupWarning) backupWarning.classList.add('hidden');
    
    const startIndex = (state.currentPage - 1) * state.itemsPerPage;
    const endIndex = startIndex + state.itemsPerPage;
    const itemsToRender = state.filteredItems.slice(startIndex, endIndex);

    if (itemsToRender.length === 0) {
        if (state.allItems.length === 0) {
            emptyState.classList.remove('hidden');
            if (backupWarning) backupWarning.classList.remove('hidden');
            renderPagination(0);
            return;
        } else {
            resultsList.innerHTML = `<p class="text-text-secondary text-center w-full py-5">${getText('empty_list_search')}</p>`;
        }
    }

    itemsToRender.forEach(item => {
        const realIndex = state.allItems.findIndex(i => i.text === item.text && JSON.stringify(i.tags) === JSON.stringify(item.tags));
        const li = document.createElement('li');
        li.className = 'bg-bg-elevated p-4 mb-4 rounded-lg flex flex-col transition-colors duration-300';

        const itemInfoDiv = document.createElement('div');
        itemInfoDiv.className = 'flex flex-col w-full';

        const textDiv = document.createElement('div');
        const pre = document.createElement('pre');
        pre.className = 'm-0 bg-transparent p-0';
        const code = document.createElement('code');
        code.textContent = item.text;
        code.className = 'block whitespace-pre-wrap break-all text-[15px] bg-transparent rounded-md border border-border-secondary p-2.5';

        if (item.isCode) {
            const languageTag = item.tags?.find(tag => ['js', 'javascript', 'html', 'css', 'python', 'php'].includes(tag.toLowerCase()));
            if (languageTag) code.classList.add(`language-${languageTag.toLowerCase()}`);
        } else {
            code.classList.add('plaintext');
        }

        pre.appendChild(code);
        textDiv.appendChild(pre);
        itemInfoDiv.appendChild(textDiv);

        if (item.observation?.trim()) {
            const obsDiv = document.createElement('div');
            obsDiv.className = 'text-sm text-text-secondary bg-bg-tertiary px-3 py-2 mt-2 mb-2.5 rounded-md flex justify-between items-start gap-2 overflow-hidden transition-all duration-300';
            
            const isLong = item.observation.length > 40;
            
            const obsText = document.createElement('span');
            obsText.textContent = item.observation;
            obsText.className = 'truncate flex-1 min-w-0 transition-all duration-300';
            obsDiv.appendChild(obsText);

            if (isLong) {
                const seeMoreBtn = document.createElement('a');
                seeMoreBtn.href = 'javascript:void(0)';
                seeMoreBtn.className = 'text-accent text-xs no-underline cursor-pointer hover:opacity-70 shrink-0 whitespace-nowrap mt-0.5 font-bold transition-opacity';
                seeMoreBtn.textContent = getText('btn_see_more');
                
                let isExpanded = false;
                
                seeMoreBtn.addEventListener('click', () => {
                    isExpanded = !isExpanded;
                    
                    if (isExpanded) {
                        obsText.classList.remove('truncate');
                        obsText.classList.add('whitespace-normal');
                        seeMoreBtn.textContent = getText('btn_see_less') || 'Ver menos';
                    } else {
                        obsText.classList.add('truncate');
                        obsText.classList.remove('whitespace-normal');
                        seeMoreBtn.textContent = getText('btn_see_more');
                    }
                });
                
                obsDiv.appendChild(seeMoreBtn);
            }
            itemInfoDiv.appendChild(obsDiv);
        }

        if (item.tags?.length > 0) {
            const tagsDiv = document.createElement('div');
            tagsDiv.className = 'flex flex-wrap text-xs text-text-secondary mt-2 gap-y-2.5';
            tagsDiv.innerHTML = item.tags.map(tag => `<span class="bg-bg-tertiary rounded-full px-2 py-0.5 mr-1">#${tag}</span>`).join('');
            itemInfoDiv.appendChild(tagsDiv);
        }

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'flex w-full items-center justify-between mt-4 pt-3 border-t border-border-secondary gap-2';

        const rightActionsDiv = document.createElement('div');
        rightActionsDiv.className = 'flex flex-wrap max-md:flex-nowrap gap-2 items-center justify-end';

        const favBtn = document.createElement('button');
        favBtn.className = `border-0 cursor-pointer transition-all duration-300 active:opacity-70 rounded-full shrink-0 w-9 h-9 flex items-center justify-center bg-bg-tertiary hover:bg-bg-button-hover ${item.isFavorite ? 'text-favorite' : 'text-text-primary'}`;
        const favIconId = item.isFavorite ? 'heart_minus' : 'heart_plus';
        
        favBtn.innerHTML = `
            <svg class="w-5 h-5 fill-current">
                <use href="/icons.svg#${favIconId}"></use>
            </svg>
        `;
        
        favBtn.setAttribute('data-tooltip', item.isFavorite ? getText('tooltip_unfavorite') : getText('tooltip_favorite'));
        favBtn.addEventListener('click', () => {
            item.isFavorite = !item.isFavorite;
            updateItemInState(realIndex, item);
            renderItems();
        });

        const editBtn = document.createElement('button');
        editBtn.className = 'bg-bg-tertiary text-text-primary border-0 py-2 px-4 max-md:p-0 max-md:w-9 max-md:h-9 rounded-full cursor-pointer text-sm transition-all duration-300 hover:bg-bg-button-hover active:opacity-70 flex items-center justify-center md:gap-2 shrink-0';
        editBtn.innerHTML = `
            <svg class="w-5 h-5 fill-current shrink-0">
                <use href="/icons.svg#edit"></use>
            </svg>
            <span class="max-md:hidden">${getText('btn_edit')}</span>
        `;
        editBtn.addEventListener('click', () => {
            document.getElementById('editItemIndex').value = realIndex;
            document.getElementById('editItemInput').value = item.text;
            document.getElementById('editItemObservation').value = item.observation || '';
            document.getElementById('editTagInput').value = (item.tags || []).join(', ');
            document.getElementById('editItemIsCodeCheckbox').checked = item.isCode || false;
            switchView('viewEdit');
        });

        const copyBtn = document.createElement('button');
        copyBtn.className = 'bg-bg-tertiary text-text-primary border-0 py-2 px-4 max-md:p-0 max-md:w-9 max-md:h-9 rounded-full cursor-pointer text-sm transition-all duration-300 hover:bg-bg-button-hover active:opacity-70 flex items-center justify-center md:gap-2 shrink-0';
        copyBtn.innerHTML = `
            <svg class="w-5 h-5 fill-current shrink-0">
                <use href="/icons.svg#content_copy"></use>
            </svg>
            <span class="copy-text max-md:hidden">${getText('btn_copy')}</span>
        `;
        copyBtn.addEventListener('click', () => {
            item.copyCount = (item.copyCount || 0) + 1;
            updateItemInState(realIndex, item);
            
            navigator.clipboard.writeText(item.text).then(() => {
                const span = copyBtn.querySelector('.copy-text');
                const useElement = copyBtn.querySelector('use');
                
                span.textContent = getText('notify_copied');
                useElement.setAttribute('href', '/icons.svg#check');
                copyBtn.classList.add('text-accent');

                setTimeout(() => {
                    span.textContent = getText('btn_copy');
                    useElement.setAttribute('href', '/icons.svg#content_copy');
                    copyBtn.classList.remove('text-accent');
                }, 2000);
            });
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'bg-bg-tertiary text-text-primary border-0 py-2 px-4 max-md:p-0 max-md:w-9 max-md:h-9 rounded-full cursor-pointer text-sm transition-all duration-300 hover:bg-danger active:bg-[#8f2a1f] flex items-center justify-center md:gap-2 shrink-0';
        deleteBtn.innerHTML = `
            <svg class="w-5 h-5 fill-current shrink-0">
                <use href="/icons.svg#delete"></use>
            </svg>
            <span class="max-md:hidden">${getText('btn_delete')}</span>
        `;
        deleteBtn.addEventListener('click', () => {
            state.itemToDeleteIndex = realIndex;
            openModal('confirmationBalloon');
        });

        actionsDiv.appendChild(favBtn);
        
        rightActionsDiv.appendChild(editBtn);
        rightActionsDiv.appendChild(copyBtn);
        rightActionsDiv.appendChild(deleteBtn);
        
        actionsDiv.appendChild(rightActionsDiv);

        li.appendChild(itemInfoDiv);
        li.appendChild(actionsDiv);
        resultsList.appendChild(li);
    });

    hljs.highlightAll();
    renderPagination(state.filteredItems.length);
}

function renderPagination(totalItems) {
    const paginationContainer = document.getElementById('paginationContainer');
    paginationContainer.innerHTML = '';
    const totalPages = Math.ceil(totalItems / state.itemsPerPage);

    if (totalPages <= 1) return;

    const prevBtn = document.createElement('button');
    prevBtn.className = `border-0 py-2 px-3 rounded-full text-sm transition-colors duration-300 ${state.currentPage === 1 ? 'bg-bg-tertiary text-text-muted cursor-not-allowed' : 'bg-bg-tertiary text-text-primary hover:bg-bg-button-hover cursor-pointer'}`;
    prevBtn.textContent = getText('pagination_prev');
    prevBtn.disabled = state.currentPage === 1;
    prevBtn.addEventListener('click', () => {
        if (state.currentPage > 1) {
            state.currentPage--;
            renderItems();
            document.getElementById('content-area')?.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
    paginationContainer.appendChild(prevBtn);

    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `border-0 py-2 px-3 rounded-full text-sm transition-colors duration-300 cursor-pointer ${i === state.currentPage ? 'bg-accent text-text-dark font-bold' : 'bg-bg-tertiary text-text-primary hover:bg-bg-button-hover'}`;
        pageBtn.textContent = i;
        pageBtn.addEventListener('click', () => {
            state.currentPage = i;
            renderItems();
            document.getElementById('content-area')?.scrollTo({ top: 0, behavior: 'smooth' });
        });
        paginationContainer.appendChild(pageBtn);
    }

    const nextBtn = document.createElement('button');
    nextBtn.className = `border-0 py-2 px-3 rounded-full text-sm transition-colors duration-300 ${state.currentPage === totalPages ? 'bg-bg-tertiary text-text-muted cursor-not-allowed' : 'bg-bg-tertiary text-text-primary hover:bg-bg-button-hover cursor-pointer'}`;
    nextBtn.textContent = getText('pagination_next');
    nextBtn.disabled = state.currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
        if (state.currentPage < totalPages) {
            state.currentPage++;
            renderItems();
            document.getElementById('content-area')?.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
    paginationContainer.appendChild(nextBtn);
}