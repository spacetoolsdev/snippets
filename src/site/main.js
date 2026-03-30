// src/main.js

document.addEventListener('DOMContentLoaded', () => {
    // 1. Efeito de scroll no Header (muda a opacidade ao rolar)
    const header = document.querySelector('header nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('shadow-accent/10', 'border-accent/20');
        } else {
            header.classList.remove('shadow-accent/10', 'border-accent/20');
        }
    });

    // 2. Animação de entrada dos elementos (Reveal)
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('opacity-100', 'translate-y-0');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Aplica a classe inicial de animação em elementos específicos
    document.querySelectorAll('section, h1, p').forEach(el => {
        el.classList.add('transition-all', 'duration-1000', 'opacity-0', 'translate-y-10');
        observer.observe(el);
    });
});