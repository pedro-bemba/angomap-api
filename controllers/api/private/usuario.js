const bcrypt = require('bcrypt');
const UsuarioService = require('../../../services/usuario');
const LogService = require('../../../services/logs'); 

class UsuarioController {
    // GET /api/private/usuarios
    async getAllUsuarios(req, res) {
        try {
            const usuarios = await UsuarioService.findAll();
            res.json(usuarios);
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // GET /api/private/usuarios/:id
    async getUsuarioById(req, res) {
        try {
            const { id } = req.params;
            const usuario = await UsuarioService.findById(id);
            if (!usuario) {
                return res.status(404).json({ success: false, message: 'Utilizador não encontrado' });
            }
            // remove a senha antes de enviar
            delete usuario.senha;
            res.json(usuario);
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // POST /api/private/usuarios
    async createUsuario(req, res) {
        try {
            const { nome, email, senha, role = 'user', estado = 1 } = req.body;

            // Validações básicas
            if (!nome || !email || !senha) {
                return res.status(400).json({ success: false, message: 'Nome, email e senha são obrigatórios' });
            }
            if (senha.length < 6) {
                return res.status(400).json({ success: false, message: 'A senha deve ter pelo menos 6 caracteres' });
            }
            if (!['user', 'admin', 'super_admin'].includes(role)) {
                return res.status(400).json({ success: false, message: 'Role inválida' });
            }

            // Verificar duplicado
            const existente = await UsuarioService.findByEmail(email);
            if (existente) {
                return res.status(409).json({ success: false, message: 'Email já registado' });
            }

            const hashedPassword = await bcrypt.hash(senha, 12);

            const newId = await UsuarioService.create({
                nome: nome.trim(),
                email: email.toLowerCase().trim(),
                senha: hashedPassword,
                role,
                estado
            });

            // (opcional) registar log
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'CREATE',
                tabela_afetada: 'usuarios',
                id_registro: newId,
                descricao: `Utilizador ${email} criado por ${req.session.user.email}`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            }).catch(console.error);

            res.status(201).json({
                success: true,
                message: 'Utilizador criado com sucesso',
                data: { id: newId, nome, email, role, estado }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // PUT /api/private/usuarios/:id
    async updateUsuario(req, res) {
        try {
            const { id } = req.params;
            const { nome, email, senha, role, estado } = req.body;

            const usuario = await UsuarioService.findById(id);
            if (!usuario) {
                return res.status(404).json({ success: false, message: 'Utilizador não encontrado' });
            }

            // Validação de role se fornecida
            if (role && !['user', 'admin', 'super_admin'].includes(role)) {
                return res.status(400).json({ success: false, message: 'Role inválida' });
            }

            // Se email for alterado, verificar duplicado
            if (email && email !== usuario.email) {
                const existente = await UsuarioService.findByEmail(email);
                if (existente && existente.id != id) {
                    return res.status(409).json({ success: false, message: 'Email já está em uso por outro utilizador' });
                }
            }

            const updates = {};
            if (nome !== undefined) updates.nome = nome.trim();
            if (email !== undefined) updates.email = email.toLowerCase().trim();
            if (role !== undefined) updates.role = role;
            if (estado !== undefined) updates.estado = estado;
            if (senha && senha.trim().length > 0) {
                if (senha.length < 6) {
                    return res.status(400).json({ success: false, message: 'A nova senha deve ter pelo menos 6 caracteres' });
                }
                updates.senha = await bcrypt.hash(senha, 12);
            }

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({ success: false, message: 'Nenhum dado para atualizar' });
            }

            await UsuarioService.update(id, updates);

            // log
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'UPDATE',
                tabela_afetada: 'usuarios',
                id_registro: id,
                descricao: `Utilizador ID ${id} actualizado por ${req.session.user.email}`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            }).catch(console.error);

            res.json({ success: true, message: 'Utilizador actualizado com sucesso' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // DELETE /api/private/usuarios/:id (soft delete)
    async deleteUsuario(req, res) {
        try {
            const { id } = req.params;
            const usuario = await UsuarioService.findById(id);
            if (!usuario) {
                return res.status(404).json({ success: false, message: 'Utilizador não encontrado' });
            }

            // Impedir que o próprio super admin se elimine a si mesmo (opcional)
            if (req.session.user.id == id) {
                return res.status(403).json({ success: false, message: 'Não pode eliminar a sua própria conta' });
            }

            await UsuarioService.delete(id); // soft delete (estado = 0)

            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'DELETE',
                tabela_afetada: 'usuarios',
                id_registro: id,
                descricao: `Utilizador ID ${id} desactivado por ${req.session.user.email}`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            }).catch(console.error);

            res.json({ success: true, message: 'Utilizador desativado com sucesso' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // PATCH /api/private/usuarios/:id/ativar
    async ativarUsuario(req, res) {
        try {
            const { id } = req.params;
            const usuario = await UsuarioService.findById(id);
            if (!usuario) {
                return res.status(404).json({ success: false, message: 'Utilizador não encontrado' });
            }
            await UsuarioService.ativar(id);
            res.json({ success: true, message: 'Utilizador ativado com sucesso' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
}

module.exports = new UsuarioController();