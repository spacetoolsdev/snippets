export function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    const overlay = document.getElementById('overlay');

    modals.forEach(modal => {
        modal.classList.remove('opacity-100', 'scale-100', 'pointer-events-auto');
        modal.classList.add('opacity-0', 'scale-90', 'pointer-events-none');
    });

    if (overlay) {
        overlay.classList.remove('opacity-100', 'pointer-events-auto');
        overlay.classList.add('opacity-0', 'pointer-events-none');
    }
}

export function openModal(modalId) {
    closeAllModals();
    
    const modal = document.getElementById(modalId);
    const overlay = document.getElementById('overlay');

    if (modal && overlay) {
        modal.classList.remove('opacity-0', 'scale-90', 'pointer-events-none');
        modal.classList.add('opacity-100', 'scale-100', 'pointer-events-auto');
        
        overlay.classList.remove('opacity-0', 'pointer-events-none');
        overlay.classList.add('opacity-100', 'pointer-events-auto');
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

export function initModals() {
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    document.getElementById('addTextBtn')?.addEventListener('click', () => openModal('addItemBalloon'));
    document.getElementById('placeholderAddBtn')?.addEventListener('click', () => openModal('addItemBalloon'));
    document.getElementById('settingsBtn')?.addEventListener('click', () => openModal('settingsBalloon'));
    document.getElementById('guideBtn')?.addEventListener('click', () => openModal('guideBalloon'));
    document.getElementById('triggerClearAllBtn')?.addEventListener('click', () => openModal('clearAllBalloon'));

    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.addEventListener('click', (e) => {
            const isSidebarOpen = !document.getElementById('sidebar').classList.contains('max-md:-translate-x-full');
            if (!isSidebarOpen) {
                closeAllModals();
            }
        });
    }
}