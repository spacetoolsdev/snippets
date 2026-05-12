export function initTooltips() {
    const globalTooltip = document.getElementById('global-tooltip');
    if (!globalTooltip) return;
    
    let tooltipHideTimer = null;
    
    document.body.addEventListener('mouseover', (event) => {
        const target = event.target.closest('[data-tooltip]');
        if (!target || window.innerWidth <= 768) return;

        if (tooltipHideTimer) {
            clearTimeout(tooltipHideTimer);
            tooltipHideTimer = null;
        }

        // Lemos a classe 'is-minimized' que o ui.js adiciona na sidebar
        const sidebar = document.getElementById('sidebar');
        const isMenuMinimized = sidebar ? sidebar.classList.contains('is-minimized') : false;
        
        const isMenuAction = target.closest('aside');
        const isFloatingSidebarBtn = target.id === 'sidebarToggle' || target.id === 'backToSiteBtn';
        
        // Bloqueia o tooltip apenas se estiver no menu lateral, o menu NÃO estiver minimizado e não for um botão flutuante
        if (isMenuAction && !isMenuMinimized && !isFloatingSidebarBtn) return;

        globalTooltip.textContent = target.getAttribute('data-tooltip');
        globalTooltip.classList.remove('hidden');
        
        const targetRect = target.getBoundingClientRect();
        const tooltipRect = globalTooltip.getBoundingClientRect();
        
        let top, left;

        if (isMenuAction || isFloatingSidebarBtn) {
            top = targetRect.top + (targetRect.height / 2) - (tooltipRect.height / 2);
            left = targetRect.right + 10;
            
            if (left + tooltipRect.width > window.innerWidth - 10) {
                left = targetRect.left - tooltipRect.width - 10;
            }
        } else {
            top = targetRect.top - tooltipRect.height - 10;
            left = targetRect.left + (targetRect.width / 2) - (tooltipRect.width / 2);
            
            if (top < 10) {
                top = targetRect.bottom + 10;
            }
            if (left < 10) {
                left = 10;
            }
            if (left + tooltipRect.width > window.innerWidth - 10) {
                left = window.innerWidth - tooltipRect.width - 10;
            }
        }

        globalTooltip.style.top = `${top}px`;
        globalTooltip.style.left = `${left}px`;
        globalTooltip.classList.remove('opacity-0');
    });

    document.body.addEventListener('mouseout', (event) => {
        const target = event.target.closest('[data-tooltip]');
        if (!target) return;

        globalTooltip.classList.add('opacity-0');
        tooltipHideTimer = setTimeout(() => {
            globalTooltip.classList.add('hidden');
        }, 300);
    });
}