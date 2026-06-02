    document.addEventListener('DOMContentLoaded', function() {
        // Se o Bootstrap não estiver carregado, o accordion não funcionará.
        if (typeof bootstrap === 'undefined') {
            console.warn('Bootstrap JS não carregado. Accordion pode não funcionar.');
        }
    });