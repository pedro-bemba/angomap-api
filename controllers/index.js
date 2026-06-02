const path = require('path');

class PublicController {
    // Página inicial
    async renderHome(req, res) {
        try {
            res.render('public/index', {
                title: 'Pagina Inicial - Angomap API',
                activePage: 'home',
                year: new Date().getFullYear(),
                version: '1.0.0'
            });
        } catch (error) {
            console.error('Erro ao renderizar home:', error);
            res.status(500).send('Erro ao carregar a página');
        }
    }

    // Página de documentação
    async renderDocs(req, res) {
        try {
            res.render('public/docs', {
                title: 'Documentação - Angomap API',
                activePage: 'docs',
                year: new Date().getFullYear(),
                version: '1.0.0'
            });
        } catch (error) {
            console.error('Erro ao renderizar docs:', error);
            res.status(500).send('Erro ao carregar a página');
        }
    }

    // Página de Perguntas Frequentes (FAQ)
    async renderFAQ(req, res) {
        try {
            res.render('public/faq', {
                title: 'Perguntas Frequentes - Angomap API',
                activePage: 'faq',
                year: new Date().getFullYear(),
                version: '1.0.0'
            });
        } catch (error) {
            console.error('Erro ao renderizar FAQ:', error);
            res.status(500).send('Erro ao carregar a página');
        }
    }

    // Página de Política de Privacidade
    async renderPrivacy(req, res) {
        try {
            res.render('public/privacy', {
                title: 'Política de Privacidade - Angomap API',
                activePage: 'privacy',
                year: new Date().getFullYear(),
                version: '1.0.0'
            });
        } catch (error) {
            console.error('Erro ao renderizar privacidade:', error);
            res.status(500).send('Erro ao carregar a página');
        }
    }

    // Página de Termos de Uso
    async renderTerms(req, res) {
        try {
            res.render('public/terms', {
                title: 'Termos de Uso - Angomap API',
                activePage: 'terms',
                year: new Date().getFullYear(),
                version: '1.0.0'
            });
        } catch (error) {
            console.error('Erro ao renderizar termos:', error);
            res.status(500).send('Erro ao carregar a página');
        }
    }
}

module.exports = new PublicController();