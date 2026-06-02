const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // limite de 100 requisições por IP
    message: { success: false, message: 'Muitas requisições, tente novamente mais tarde.' }
});

const feedback = require('../controllers/api/public/feedback');
const provincia = require('../controllers/api/public/provincia');
const municipio = require('../controllers/api/public/municipio');
const comuna = require('../controllers/api/public/comuna');
const view = require('../controllers/api/public/views');

router.post('/feedback', limiter, feedback.createFeedback);

// ============================================
// PROVINCIAS
// ============================================

router.get('/provincias', limiter, provincia.getProvincias);
router.get('/provincias/paginate', limiter, provincia.getProvinciasPaginated);
router.get('/provincias/:id', limiter, provincia.getProvinciaById);
router.get('/provincias/nome/:nome', limiter, provincia.getProvinciaByNome);
router.get('/provincias/search/:termo', limiter, provincia.searchProvincias);
router.get('/provincias/:id/municipios', limiter, provincia.getMunicipiosByProvincia);

// ============================================
// MUNICÍPIOS
// ============================================

router.get('/municipios', limiter, municipio.getMunicipios);
router.get('/municipios/paginate', limiter, municipio.getMunicipiosPaginated);
router.get('/municipios/:id', limiter, municipio.getMunicipioById);
router.get('/municipios/nome/:nome', limiter, municipio.getMunicipioByNome);
router.get('/municipios/search/:termo', limiter, municipio.searchMunicipios);
router.get('/municipios/provincia/:provinciaId', limiter, municipio.getMunicipiosByProvinciaId);
router.get('/municipios/:id/comunas', limiter, municipio.getComunasByMunicipio);

// ============================================
// COMUNAS
// ============================================

router.get('/comunas', limiter, comuna.getComunas);
router.get('/comunas/paginate', limiter, comuna.getComunasPaginated);
router.get('/comunas/:id', limiter, comuna.getComunaById);
router.get('/comunas/nome/:nome', limiter, comuna.getComunaByNome);
router.get('/comunas/search/:termo', limiter, comuna.searchComunas);
router.get('/comunas/municipio/:municipioId', limiter, comuna.getComunasByMunicipioId);

// ============================================
// VIEWS E RELATÓRIOS
// ============================================

router.get('/dados-completos', limiter, view.getDadosCompletos);
router.get('/hierarquia-completa', limiter, view.getHierarquiaCompleta);
router.get('/estatisticas', limiter, view.getEstatisticas);
router.get('/provincia-municipio', limiter, view.getRelacaoProvinciaMunicipio);
router.get('/municipio-comuna', limiter, view.getRelacaoMunicipioComuna);

module.exports = router;