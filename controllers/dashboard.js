const { Provincia, Municipio, Comuna, View } = require('../services');
const UsuarioService = require('../services/usuario');
const LogService = require('../services/logs');       
const ViewService = require('../services/view');       

class AdminController {
    // ============================================
    // DASHBOARD
    // ============================================    
    async renderDashboard(req, res) {
        try {
            // Dados geográficos via serviço (método existente que retorna contagens)
            const statsData = await Provincia.getEstatisticas();

            const stats = {
                provincias: statsData.total_provincias || 0,
                municipios: statsData.total_municipios || 0,
                comunas: statsData.total_comunas || 0
            };

            // Dados de utilizadores
            const totalUsuarios = (await UsuarioService.findAll()).length;
            const usuariosAtivos = (await UsuarioService.findAll()).filter(u => u.estado === 1).length;

            // Dados de logs (últimos 5)
            const logsRecentes = await LogService.findRecent(5);

            // Logins hoje
            const loginsHoje = (await LogService.findByAction('LOGIN')).filter(l => {
                const hoje = new Date().toISOString().slice(0,10);
                return l.criado_em.toISOString().slice(0,10) === hoje;
            }).length;

            res.render('private/dashboard', {
                title: 'Dashboard - Angomap API',
                activePage: 'dashboard',
                stats: stats,
                totalUsuarios: totalUsuarios,
                usuariosAtivos: usuariosAtivos,
                loginsHoje: loginsHoje,
                logsRecentes: logsRecentes,
            });
        } catch (error) {
            console.error(error);
            res.status(500).send('Erro ao carregar dashboard');
        }
    }

    // ============================================
    // PROVÍNCIAS
    // ============================================
    async listProvincias(req, res) {
        try {
            const provincias = await Provincia.findAll();
            res.render('private/provincias/index', {
                title: 'Províncias - Angomap API',
                activePage: 'provincias',
                provincias
            });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Erro ao listar províncias');
            res.redirect('/admin/dashboard');
        }
    }

    async createProvinciaForm(req, res) {
        res.render('private/provincias/form', {
            title: 'Nova Província',
            activePage: 'provincias',
            provincia: null
        });
    }

    async storeProvincia(req, res) {
        try {
            const { nome } = req.body;
            if (!nome) throw new Error('Nome é obrigatório');
            const id = await Provincia.create({ nome });
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'CREATE',
                tabela_afetada: 'provincias',
                id_registro: id,
                descricao: `Província "${nome}" criada`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            req.flash('success', 'Província criada com sucesso');
            res.redirect('/admin/provincias');
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect('/admin/provincias/nova');
        }
    }

    async editProvinciaForm(req, res) {
        try {
            const { id } = req.params;
            const provincia = await Provincia.findById(id);
            if (!provincia) throw new Error('Província não encontrada');
            res.render('private/provincias/form', {
                title: 'Editar Província',
                activePage: 'provincias',
                provincia
            });
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect('/admin/provincias');
        }
    }

    async updateProvincia(req, res) {
        try {
            const { id } = req.params;
            const { nome } = req.body;
            await Provincia.update(id, { nome });
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'UPDATE',
                tabela_afetada: 'provincias',
                id_registro: id,
                descricao: `Província atualizada para "${nome}"`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            req.flash('success', 'Província atualizada');
            res.redirect('/admin/provincias');
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect(`/admin/provincias/${req.params.id}/editar`);
        }
    }

    async deleteProvincia(req, res) {
        try {
            const { id } = req.params;
            await Provincia.delete(id);
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'DELETE',
                tabela_afetada: 'provincias',
                id_registro: id,
                descricao: `Província ID ${id} eliminada`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            if (req.xhr) {
                return res.json({ success: true });
            }
            req.flash('success', 'Província eliminada');
            res.redirect('/admin/provincias');
        } catch (error) {
            console.error(error);
            if (req.xhr) {
                return res.status(500).json({ success: false, message: error.message });
            }
            req.flash('error', error.message);
            res.redirect('/admin/provincias');
        }
    }

    // ============================================
    // MUNICÍPIOS
    // ============================================
    async listMunicipios(req, res) {
        try {
            const municipios = await Municipio.findAll();
            const provincias = await Provincia.findAll();
            res.render('private/municipios/index', {
                title: 'Municípios - Angomap API',
                activePage: 'municipios',
                municipios,
                provincias
            });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Erro ao listar municípios');
            res.redirect('/admin/dashboard');
        }
    }

    async createMunicipioForm(req, res) {
        const provincias = await Provincia.findAll();
        res.render('private/municipios/form', {
            title: 'Novo Município',
            activePage: 'municipios',
            municipio: null,
            provincias
        });
    }

    async storeMunicipio(req, res) {
        try {
            const { nome, provincia_id } = req.body;
            const id = await Municipio.create({ nome, provincia_id });
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'CREATE',
                tabela_afetada: 'municipios',
                id_registro: id,
                descricao: `Município "${nome}" criado na província ID ${provincia_id}`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            req.flash('success', 'Município criado');
            res.redirect('/admin/municipios');
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect('/admin/municipios/novo');
        }
    }

    async editMunicipioForm(req, res) {
        try {
            const { id } = req.params;
            const municipio = await Municipio.findById(id);
            const provincias = await Provincia.findAll();
            if (!municipio) throw new Error('Município não encontrado');
            res.render('private/municipios/form', {
                title: 'Editar Município',
                activePage: 'municipios',
                municipio,
                provincias
            });
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect('/admin/municipios');
        }
    }

    async updateMunicipio(req, res) {
        try {
            const { id } = req.params;
            const { nome, provincia_id } = req.body;
            await Municipio.update(id, { nome, provincia_id });
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'UPDATE',
                tabela_afetada: 'municipios',
                id_registro: id,
                descricao: `Município atualizado`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            req.flash('success', 'Município atualizado');
            res.redirect('/admin/municipios');
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect(`/admin/municipios/${req.params.id}/editar`);
        }
    }

    async deleteMunicipio(req, res) {
        try {
            const { id } = req.params;
            await Municipio.delete(id);
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'DELETE',
                tabela_afetada: 'municipios',
                id_registro: id,
                descricao: `Município ID ${id} eliminado`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            if (req.xhr) return res.json({ success: true });
            req.flash('success', 'Município eliminado');
            res.redirect('/admin/municipios');
        } catch (error) {
            if (req.xhr) return res.status(500).json({ success: false, message: error.message });
            req.flash('error', error.message);
            res.redirect('/admin/municipios');
        }
    }

    // ============================================
    // COMUNAS
    // ============================================
    async listComunas(req, res) {
        try {
            const comunas = await Comuna.findAll();
            const municipios = await Municipio.findAll();
            res.render('private/comunas/index', {
                title: 'Comunas - Angomap API',
                activePage: 'comunas',
                comunas,
                municipios
            });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Erro ao listar comunas');
            res.redirect('/admin/dashboard');
        }
    }

    async createComunaForm(req, res) {
        const municipios = await Municipio.findAll();
        res.render('private/comunas/form', {
            title: 'Nova Comuna',
            activePage: 'comunas',
            comuna: null,
            municipios
        });
    }

    async storeComuna(req, res) {
        try {
            const { nome, municipio_id } = req.body;
            const id = await Comuna.create({ nome, municipio_id });
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'CREATE',
                tabela_afetada: 'comunas',
                id_registro: id,
                descricao: `Comuna "${nome}" criada`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            req.flash('success', 'Comuna criada');
            res.redirect('/admin/comunas');
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect('/admin/comunas/nova');
        }
    }

    async editComunaForm(req, res) {
        try {
            const { id } = req.params;
            const comuna = await Comuna.findById(id);
            const municipios = await Municipio.findAll();
            if (!comuna) throw new Error('Comuna não encontrada');
            res.render('private/comunas/form', {
                title: 'Editar Comuna',
                activePage: 'comunas',
                comuna,
                municipios
            });
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect('/admin/comunas');
        }
    }

    async updateComuna(req, res) {
        try {
            const { id } = req.params;
            const { nome, municipio_id } = req.body;
            await Comuna.update(id, { nome, municipio_id });
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'UPDATE',
                tabela_afetada: 'comunas',
                id_registro: id,
                descricao: `Comuna atualizada`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            req.flash('success', 'Comuna atualizada');
            res.redirect('/admin/comunas');
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect(`/admin/comunas/${req.params.id}/editar`);
        }
    }

    async deleteComuna(req, res) {
        try {
            const { id } = req.params;
            await Comuna.delete(id);
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'DELETE',
                tabela_afetada: 'comunas',
                id_registro: id,
                descricao: `Comuna ID ${id} eliminada`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            if (req.xhr) return res.json({ success: true });
            req.flash('success', 'Comuna eliminada');
            res.redirect('/admin/comunas');
        } catch (error) {
            if (req.xhr) return res.status(500).json({ success: false, message: error.message });
            req.flash('error', error.message);
            res.redirect('/admin/comunas');
        }
    }

    // ============================================
    // UTILIZADORES
    // ============================================
    async listUsuarios(req, res) {
        try {
            const usuarios = await UsuarioService.findAll();
            res.render('private/usuarios/index', {
                title: 'Utilizadores - Angomap Admin',
                activePage: 'usuarios',
                usuarios
            });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Erro ao listar utilizadores');
            res.redirect('/admin/dashboard');
        }
    }

    async createUsuarioForm(req, res) {
        res.render('private/usuarios/form', {
            title: 'Novo Utilizador',
            activePage: 'usuarios',
            usuario: null
        });
    }

    async storeUsuario(req, res) {
        try {
            const { nome, email, senha, role = 'user', estado = 1 } = req.body;
            const hashedPassword = await bcrypt.hash(senha, 12);
            const userId = await UsuarioService.create({
                nome, email, senha: hashedPassword, role, estado
            });
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'CREATE',
                tabela_afetada: 'usuarios',
                id_registro: userId,
                descricao: `Utilizador ${email} criado`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            req.flash('success', 'Utilizador criado');
            res.redirect('/admin/usuarios');
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect('/admin/usuarios/novo');
        }
    }

    async editUsuarioForm(req, res) {
        try {
            const { id } = req.params;
            const usuario = await UsuarioService.findById(id);
            if (!usuario) throw new Error('Utilizador não encontrado');
            res.render('private/usuarios/form', {
                title: 'Editar Utilizador',
                activePage: 'usuarios',
                usuario
            });
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect('/admin/usuarios');
        }
    }

    async updateUsuario(req, res) {
        try {
            const { id } = req.params;
            const { nome, email, role, estado, senha } = req.body;
            const updateData = { nome, email, role, estado };
            if (senha && senha.trim().length > 0) {
                updateData.senha = await bcrypt.hash(senha, 12);
            }
            await UsuarioService.update(id, updateData);
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'UPDATE',
                tabela_afetada: 'usuarios',
                id_registro: id,
                descricao: `Utilizador ${email} atualizado`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            req.flash('success', 'Utilizador atualizado');
            res.redirect('/admin/usuarios');
        } catch (error) {
            console.error(error);
            req.flash('error', error.message);
            res.redirect(`/admin/usuarios/${req.params.id}/editar`);
        }
    }

    async deleteUsuario(req, res) {
        try {
            const { id } = req.params;
            // evitar que o admin se elimine a si mesmo
            if (parseInt(id) === req.session.user.id) {
                throw new Error('Não pode eliminar o seu próprio utilizador');
            }
            await UsuarioService.delete(id);
            await LogService.create({
                id_usuario: req.session.user.id,
                acao: 'DELETE',
                tabela_afetada: 'usuarios',
                id_registro: id,
                descricao: `Utilizador ID ${id} eliminado`,
                ip: req.ip,
                user_agent: req.headers['user-agent']
            });
            if (req.xhr) return res.json({ success: true });
            req.flash('success', 'Utilizador eliminado');
            res.redirect('/admin/usuarios');
        } catch (error) {
            if (req.xhr) return res.status(500).json({ success: false, message: error.message });
            req.flash('error', error.message);
            res.redirect('/admin/usuarios');
        }
    }

    // ============================================
    // LOGS
    // ============================================
    async listLogs(req, res) {
        try {
            const logs = await LogService.findAll();
            res.render('private/logs/index', {
                title: 'Logs do Sistema',
                activePage: 'logs',
                logs
            });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Erro ao carregar logs');
            res.redirect('/admin/dashboard');
        }
    }

    async listFeedback(req, res) {
        try {
            const FeedbackService = require('../services/feedback');
            const feedbacks = await FeedbackService.findAll();
            res.render('private/feedback/index', {
                title: 'Feedback - Angomap Admin',
                activePage: 'feedback',
                feedbacks
            });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Erro ao carregar feedback');
            res.redirect('/admin/dashboard');
        }
    }
}

module.exports = new AdminController();