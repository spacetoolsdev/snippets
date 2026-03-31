document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('header nav');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header?.classList.add('shadow-accent/5', 'border-accent/20');
        } else {
            header?.classList.remove('shadow-accent/10', 'border-accent/20');
        }
    });

    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.remove('opacity-0', 'translate-y-10');
                entry.target.classList.add('opacity-100', 'translate-y-0');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const elementsToAnimate = document.querySelectorAll('h1, h2, h3, p, a.inline-block, .group');
    
    elementsToAnimate.forEach(el => {
        el.classList.add('transition-all', 'duration-1000', 'opacity-0', 'translate-y-10');
        observer.observe(el);
    });
});

const langSwitcher = document.getElementById('languageSwitcher');
    const langToggleBtn = document.getElementById('langToggleBtn');
    const langPopover = document.getElementById('langPopover');
    const langChevron = document.getElementById('langChevron');

    if (langToggleBtn && langPopover) {
        langToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !langPopover.classList.contains('opacity-0');
            
            if (isOpen) {
                langPopover.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
                langChevron.classList.remove('rotate-180');
            } else {
                langPopover.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
                langChevron.classList.add('rotate-180');
            }
        });

        document.addEventListener('click', (e) => {
            if (langSwitcher && !langSwitcher.contains(e.target)) {
                langPopover.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
                langChevron?.classList.remove('rotate-180');
            }
        });
    }