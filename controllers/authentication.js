const bcrypt = require('bcrypt');
const { validationResult, body } = require('express-validator');
const UsuarioService = require('../services/usuario');
const LogService = require('../services/logs');

class PrivateController {
    // ============================================
    // 1. RENDER AUTH PAGE
    // ============================================
    async renderAuth(req, res) {
        try {
            res.render('private/auth', {
                title: 'Autenticação - Angomap API',
                activePage: 'authentication'
            });
        } catch (error) {
            console.error('[renderAuth]', error);
            res.status(500).render('error', { message: 'Erro ao carregar página de autenticação' });
        }
    }

    // ============================================
    // 2. REGISTO (sem verificação por e-mail)
    // ============================================
    async register(req, res) {
        await body('nome').notEmpty().withMessage('Nome é obrigatório').run(req);
        await body('email').isEmail().withMessage('Email inválido').run(req);
        await body('senha').isLength({ min: 6 }).withMessage('Senha deve ter no mínimo 6 caracteres').run(req);

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            const { nome, email, senha } = req.body;

            const exists = await UsuarioService.findByEmail(email);
            if (exists) {
                return res.status(409).json({ success: false, message: 'Email já registado' });
            }

            const hashedPassword = await bcrypt.hash(senha, 12);

            const userId = await UsuarioService.create({
                nome: nome.trim(),
                email: email.toLowerCase().trim(),
                senha: hashedPassword,
                role: 'admin',
                estado: 1
            });

            await LogService.create({
                id_usuario: userId,
                acao: 'REGISTER',
                descricao: `Novo utilizador registado com email ${email}`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });

            return res.status(201).json({
                success: true,
                message: 'Conta criada com sucesso. Já pode efetuar login.',
                userId
            });

        } catch (error) {
            console.error('[register]', error);
            return res.status(500).json({ success: false, message: 'Erro interno no registo' });
        }
    }

    // ============================================
    // 3. LOGIN
    // ============================================
    async login(req, res) {
        await body('email').isEmail().withMessage('Email inválido').run(req);
        await body('senha').notEmpty().withMessage('Senha obrigatória').run(req);

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            const { email, senha } = req.body;
            const normalizedEmail = email.toLowerCase().trim();

            const user = await UsuarioService.findByEmail(normalizedEmail);
            if (!user) {
                return res.status(401).json({ success: false, message: 'Credenciais inválidas' });
            }

            // Verifica se a conta está ativa (estado = 1)
            if (user.estado !== 1) {
                return res.status(403).json({ success: false, message: 'Conta desativada. Contacte o administrador.' });
            }

            const passwordMatch = await bcrypt.compare(senha, user.senha);
            if (!passwordMatch) {
                return res.status(401).json({ success: false, message: 'Credenciais inválidas' });
            }

            await UsuarioService.updateLastLogin(user.id);

            await LogService.create({
                id_usuario: user.id,
                acao: 'LOGIN',
                descricao: 'Login efetuado com sucesso',
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });

            req.session.regenerate((err) => {
                if (err) {
                    console.error('[session regenerate]', err);
                    return res.status(500).json({ success: false, message: 'Erro na sessão' });
                }
                req.session.user = {
                    id: user.id,
                    nome: user.nome,
                    email: user.email,
                    role: user.role
                };
                return res.json({ success: true, message: 'Login efetuado com sucesso', user: req.session.user });
            });

        } catch (error) {
            console.error('[login]', error);
            return res.status(500).json({ success: false, message: 'Erro interno no login' });
        }
    }

    // ============================================
    // 4. LOGOUT
    // ============================================
async logout(req, res) {
    if (!req.session) {
        // Se não há sessão, redireciona mesmo assim
        return res.redirect('/auth/authentication');
    }

    const userId = req.session.user?.id;
    req.session.destroy(async (err) => {
        if (err) {
            console.error('[logout]', err);
            // Em caso de erro, redireciona para login
            return res.redirect('/auth/authentication');
        }

        if (userId) {
            await LogService.create({
                id_usuario: userId,
                acao: 'LOGOUT',
                descricao: 'Utilizador fez logout',
                ip: req.ip,
                user_agent: req.headers['user-agent']
            }).catch(console.error);
        }

        res.clearCookie('connect.sid');
        // Redireciona para a página de autenticação
        res.redirect('/auth/authentication');
    });
}

    // ============================================
    // 5. REDEFINIR SENHA (esqueci a senha)
    // ============================================
    async resetPassword(req, res) {
        await body('email').isEmail().withMessage('Email inválido').run(req);
        await body('newPassword').isLength({ min: 6 }).withMessage('Nova senha deve ter no mínimo 6 caracteres').run(req);

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            const { email, newPassword } = req.body;
            const normalizedEmail = email.toLowerCase().trim();

            const user = await UsuarioService.findByEmail(normalizedEmail);
            if (!user) {
                return res.status(200).json({ success: true, message: 'Se o email existir, a senha foi redefinida.' });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 12);
            await UsuarioService.updatePassword(normalizedEmail, hashedPassword);

            await LogService.create({
                id_usuario: user.id,
                acao: 'RESET_PASSWORD',
                descricao: 'Senha redefinida via solicitação',
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });

            return res.json({ success: true, message: 'Senha atualizada com sucesso' });

        } catch (error) {
            console.error('[resetPassword]', error);
            return res.status(500).json({ success: false, message: 'Erro ao redefinir senha' });
        }
    }
}

module.exports = new PrivateController();