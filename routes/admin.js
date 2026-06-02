const express = require('express');
const router = express.Router();
const { 
    isAuthenticated, 
    isAdmin 
} = require('../middlewares/auth');
const admin = require('../controllers/dashboard');
const feedback = require('../controllers/api/private/feedback');

// ============================================
// FEEDBACK
// ============================================
router.get('/feedback', isAuthenticated, isAdmin, admin.listFeedback);
router.get('/feedback/unread-count', isAuthenticated, isAdmin, feedback.getUnreadCount);
router.patch('/feedback/:id/unlido', isAuthenticated, isAdmin, feedback.desmarcarLido);

// ============================================
// DASHBOARD PRINCIPAL
// ============================================
router.get('/dashboard', isAuthenticated, isAdmin, admin.renderDashboard);

// ============================================
// PROVÍNCIAS
// ============================================
router.get('/provincias', isAuthenticated, isAdmin, admin.listProvincias);
router.get('/provincias/nova', isAuthenticated, isAdmin, admin.createProvinciaForm);
router.get('/provincias/:id/editar', isAuthenticated, isAdmin, admin.editProvinciaForm);

// ============================================
// MUNICÍPIOS
// ============================================
router.get('/municipios', isAuthenticated, isAdmin, admin.listMunicipios);
router.get('/municipios/novo', isAuthenticated, isAdmin, admin.createMunicipioForm);
router.get('/municipios/:id/editar', isAuthenticated, isAdmin, admin.editMunicipioForm);

// ============================================
// COMUNAS
// ============================================
router.get('/comunas', isAuthenticated, isAdmin, admin.listComunas);
router.get('/comunas/nova', isAuthenticated, isAdmin, admin.createComunaForm);
router.get('/comunas/:id/editar', isAuthenticated, isAdmin, admin.editComunaForm);

// ============================================
// UTILIZADORES
// ============================================
router.get('/usuarios', isAuthenticated, isAdmin, admin.listUsuarios);
router.get('/usuarios/novo', isAuthenticated, isAdmin, admin.createUsuarioForm);
router.get('/usuarios/:id/editar', isAuthenticated, isAdmin, admin.editUsuarioForm);

// ============================================
// LOGS
// ============================================
router.get('/logs', isAuthenticated, isAdmin, admin.listLogs);

module.exports = router;