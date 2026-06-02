const express = require('express');
const router = express.Router();

const feedbackAdmin = require('../controllers/api/private/feedback');
const provincia = require('../controllers/api/private/provincia');
const municipio = require('../controllers/api/private/municipio');
const comuna = require('../controllers/api/private/comuna');
const usuario = require('../controllers/api/private/usuario');

const { 
    isAuthenticated, 
    isAdmin,           // <-- verifica se é admin ou super_admin
    isSuperAdmin 
} = require('../middlewares/auth');

// ============================================
// PROVÍNCIAS - CRUD completo 
// ============================================
router.get('/provincias', isAuthenticated, isAdmin, provincia.getAllProvincias);
router.get('/provincias/:id', isAuthenticated, isAdmin, provincia.getProvinciaById);
router.post('/provincias', isAuthenticated, isAdmin, provincia.createProvincia);
router.put('/provincias/:id', isAuthenticated, isAdmin, provincia.updateProvincia);
router.delete('/provincias/:id', isAuthenticated, isAdmin, provincia.deleteProvincia);
router.patch('/provincias/:id/ativar', isAuthenticated, isAdmin, provincia.ativarProvincia);

// ============================================
// MUNICÍPIOS - CRUD completo 
// ============================================
router.get('/municipios', isAuthenticated, isAdmin, municipio.getAllMunicipios);
router.get('/municipios/:id', isAuthenticated, isAdmin, municipio.getMunicipioById);
router.post('/municipios', isAuthenticated, isAdmin, municipio.createMunicipio);
router.put('/municipios/:id', isAuthenticated, isAdmin, municipio.updateMunicipio);
router.delete('/municipios/:id', isAuthenticated, isAdmin, municipio.deleteMunicipio);
router.patch('/municipios/:id/ativar', isAuthenticated, isAdmin, municipio.ativarMunicipio);

// ============================================
// COMUNAS - CRUD completo 
// ============================================
router.get('/comunas', isAuthenticated, isAdmin, comuna.getAllComunas);
router.get('/comunas/:id', isAuthenticated, isAdmin, comuna.getComunaById);
router.post('/comunas', isAuthenticated, isAdmin, comuna.createComuna);
router.put('/comunas/:id', isAuthenticated, isAdmin, comuna.updateComuna);
router.delete('/comunas/:id', isAuthenticated, isAdmin, comuna.deleteComuna);
router.patch('/comunas/:id/ativar', isAuthenticated, isAdmin, comuna.ativarComuna);

// ============================================
// UTILIZADORES - 
// ============================================
router.get('/usuarios', isAuthenticated, isSuperAdmin, usuario.getAllUsuarios);
router.get('/usuarios/:id', isAuthenticated, isSuperAdmin, usuario.getUsuarioById);
router.post('/usuarios', isAuthenticated, isSuperAdmin, usuario.createUsuario);
router.put('/usuarios/:id', isAuthenticated, isSuperAdmin, usuario.updateUsuario);
router.delete('/usuarios/:id', isAuthenticated, isSuperAdmin, usuario.deleteUsuario);
router.patch('/usuarios/:id/ativar', isAuthenticated, isSuperAdmin, usuario.ativarUsuario);

// ============================================
// FEEDBACK
// ============================================
router.get('/feedback', isAuthenticated, isAdmin, feedbackAdmin.getAll);
router.get('/feedback/:id', isAuthenticated, isAdmin, feedbackAdmin.getById);
router.patch('/feedback/:id/lido', isAuthenticated, isAdmin, feedbackAdmin.marcarLido);
router.post('/feedback/:id/responder', isAuthenticated, isAdmin, feedbackAdmin.responder);
router.delete('/feedback/:id', isAuthenticated, isAdmin, feedbackAdmin.delete);

module.exports = router;