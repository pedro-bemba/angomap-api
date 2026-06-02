// middlewares/auth.js
function isAuthenticated(req, res, next) {
    if (req.session && req.session.user) return next();
    const err = new Error('Não autenticado');
    err.status = 401;
    next(err);
}

function isAdmin(req, res, next) {
    if (req.session?.user?.role === 'admin' || req.session?.user?.role === 'super_admin') {
        return next();
    }
    const err = new Error('Acesso negado');
    err.status = 403;
    next(err);
}

function redirectIfAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
        return res.redirect('/admin/dashboard');
    }
    next();
}

function isSuperAdmin(req, res, next) {
    if (req.session?.user?.role === 'super_admin') {
        return next();
    }
    const err = new Error('Acesso negado: apenas super administradores');
    err.status = 403;
    next(err);
}

module.exports = { isAuthenticated, isAdmin, isSuperAdmin };