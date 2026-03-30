import { state, updateAllItems } from './state.js';
import { getText } from '../i18n/index.js';
import { openModal } from './modals.js';

export function showNotice(message, titleKey = 'modal_notice_title') {
    const noticeTitle = document.getElementById('noticeTitle');
    const noticeMessage = document.getElementById('noticeMessage');
    
    if (noticeTitle) noticeTitle.textContent = getText(titleKey);
    if (noticeMessage) noticeMessage.textContent = message;
    
    openModal('noticeBalloon');
}

export function initBackup() {
    const exportBtn = document.getElementById('exportBtn');
    const importBtn = document.getElementById('importBtn');
    
    const importInput = document.createElement('input');
    importInput.type = 'file';
    importInput.accept = '.json';
    importInput.style.display = 'none';
    document.body.appendChild(importInput);

    exportBtn?.addEventListener('click', () => {
        const data = JSON.stringify(state.allItems);
        
        if (!data || data === '[]') {
            showNotice(getText('error_no_export_data'));
            return;
        }

        const now = new Date();
        const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Snippets-Backup-${formattedDate}.json`;
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    importBtn?.addEventListener('click', () => importInput.click());
    document.getElementById('placeholderImportBtn')?.addEventListener('click', () => importInput.click());

    importInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                
                if (Array.isArray(importedData)) {
                    importedData.forEach(item => {
                        if (typeof item.copyCount === 'undefined') {
                            item.copyCount = 0;
                        }
                    });
                    
                    updateAllItems(importedData);
                    showNotice(getText('import_success'));
                    
                    setTimeout(() => {
                        window.location.reload();
                    }, 1500);
                } else {
                    showNotice(getText('import_error_format'), 'import_error_title');
                }
            } catch (error) {
                showNotice(getText('import_error_process'), 'import_error_title');
            }
        };
        reader.readAsText(file);
    });
}