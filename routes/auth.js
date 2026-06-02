const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authentication');

function redirectIfAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
        return res.redirect('/admin/dashboard');
    }
    next();
}

// ============================================
// RENDER AUTH PAGE
// ============================================
router.get('/authentication', redirectIfAuthenticated, AuthController.renderAuth);

// ============================================
// AUTH FLOW
// ============================================

// REGISTO
router.post('/register', AuthController.register);

// LOGIN
router.post('/login', AuthController.login);

// LOGOUT
router.post('/logout', AuthController.logout);

// ============================================
// RECUPERAÇÃO DE SENHA
// ============================================
router.post('/reset-password', AuthController.resetPassword);


module.exports = router;