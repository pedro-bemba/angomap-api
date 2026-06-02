// Scroll suave e active link para todas as páginas
    document.addEventListener('DOMContentLoaded', function () {
        const aboutLink = document.querySelector('.about-link');
        const targetSection = document.getElementById('sobre');
        const navLinks = document.querySelectorAll('.nav-link');
        const currentPath = window.location.pathname;
        
        // Função para remover active de todos os links
        function removeActiveClass() {
            navLinks.forEach(link => {
                link.classList.remove('active');
            });
        }
        
        // Função para atualizar active baseado na URL atual
        function updateActiveByUrl() {
            removeActiveClass();
            
            if (currentPath === '/' || currentPath === '') {
                document.querySelector('.nav-link[href="/"]')?.classList.add('active');
            } else if (currentPath === '/docs') {
                document.querySelector('.nav-link[href="/docs"]')?.classList.add('active');
            }
        }
        
        // Função para atualizar active baseado na posição do scroll (apenas na home)
        function updateActiveByScroll() {
            // Só executa na página inicial
            if (currentPath !== '/' && currentPath !== '') return;
            
            const scrollPosition = window.scrollY + 100;
            const homeSection = document.querySelector('.hero-section');
            const sobreSection = document.getElementById('sobre');
            
            if (!homeSection || !sobreSection) return;
            
            removeActiveClass();
            
            if (scrollPosition < sobreSection.offsetTop - 100) {
                document.querySelector('.nav-link[href="/"]')?.classList.add('active');
            } else if (scrollPosition >= sobreSection.offsetTop - 100) {
                document.querySelector('.about-link')?.classList.add('active');
            }
        }
        
        // Configurar scroll suave para link "sobre"
        if (aboutLink && targetSection && currentPath === '/') {
            aboutLink.addEventListener('click', function (e) {
                e.preventDefault();
                const offset = 80;
                const elementPosition = targetSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - offset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
                
                setTimeout(() => {
                    removeActiveClass();
                    aboutLink.classList.add('active');
                }, 100);
            });
        }
        
        // Se estiver na página de documentação, ativar o link docs
        if (currentPath === '/docs') {
            removeActiveClass();
            document.querySelector('.nav-link[href="/docs"]')?.classList.add('active');
        }
        
        // Se estiver na página inicial, ativar scroll listener
        if (currentPath === '/' || currentPath === '') {
            window.addEventListener('scroll', updateActiveByScroll);
            updateActiveByScroll();
        } else {
            updateActiveByUrl();
        }
    });