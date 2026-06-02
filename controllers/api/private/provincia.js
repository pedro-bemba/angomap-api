const Provincia = require('../../../services/provincia');
const LogService = require('../../../services/logs'); // se existir
const NodeCache = require('node-cache');

// Cache para listagens (TTL 1 hora)
const cache = new NodeCache({ stdTTL: 3600 });

// ============================================
// Classe de erro personalizada
// ============================================
class ApiError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

// ============================================
// Utilitários
// ============================================
function sanitizeString(str) {
    if (!str) return '';
    return str.trim().replace(/[<>]/g, '');
}

function isValidEstado(val) {
    return val === 0 || val === 1;
}

// ============================================
// PROVÍNCIAS – API privada
// ============================================
class ApiController {
    // GET /api/private/provincias
    async getAllProvincias(req, res, next) {
        try {
            let provincias = cache.get('allProvincias');
            if (!provincias) {
                provincias = await Provincia.findAll();
                cache.set('allProvincias', provincias);
            }
            res.json({ success: true, data: provincias, total: provincias.length });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    // GET /api/private/provincias/:id
    async getProvinciaById(req, res, next) {
        try {
            const { id } = req.params;
            const provincia = await Provincia.findById(id);
            if (!provincia) {
                throw new ApiError('Província não encontrada', 404);
            }
            res.json({ success: true, data: provincia });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    // POST /api/private/provincias
    async createProvincia(req, res, next) {
        try {
            let { nome, capital, estado = 1 } = req.body;

            // Sanitização
            nome = sanitizeString(nome);
            capital = sanitizeString(capital);

            // Validações
            if (!nome) throw new ApiError('Nome da província é obrigatório', 400);
            if (!capital) throw new ApiError('Capital é obrigatória', 400);
            if (!isValidEstado(estado)) throw new ApiError('Estado deve ser 0 ou 1', 400);

            // Verifica duplicado
            const existe = await Provincia.findByNome(nome);
            if (existe) {
                throw new ApiError(`Província "${nome}" já existe (pode estar inactiva)`, 409);
            }

            const newId = await Provincia.create({ nome, capital, estado });

            // Invalida cache
            cache.del('allProvincias');

            // Log (opcional)
            if (LogService) {
                await LogService.create({
                    id_usuario: req.session.user.id,
                    acao: 'CREATE_PROVINCIA',
                    tabela_afetada: 'provincias',
                    id_registro: newId,
                    descricao: `Criada: ${nome} / ${capital}`,
                    ip: req.ip,
                    user_agent: req.headers['user-agent']
                }).catch(console.error);
            }

            res.status(201).json({
                success: true,
                message: 'Província criada com sucesso',
                data: { id: newId, nome, capital, estado }
            });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            if (error.code === 'ER_DUP_ENTRY') {
                return next(new ApiError('Província com este nome já existe.', 409));
            }
            next(new ApiError(error.message, 500));
        }
    }

    // PUT /api/private/provincias/:id
    async updateProvincia(req, res, next) {
        try {
            const { id } = req.params;
            let { nome, capital, estado } = req.body;

            // Sanitização
            if (nome) nome = sanitizeString(nome);
            if (capital) capital = sanitizeString(capital);
            if (estado !== undefined && !isValidEstado(estado)) {
                throw new ApiError('Estado deve ser 0 ou 1', 400);
            }

            const provincia = await Provincia.findById(id);
            if (!provincia) {
                throw new ApiError('Província não encontrada', 404);
            }

            // Verifica duplicado de nome (excluindo este ID)
            if (nome && nome !== provincia.nome) {
                const existe = await Provincia.findByNome(nome);
                if (existe && existe.id != id) {
                    throw new ApiError('Já existe outra província com este nome', 409);
                }
            }

            const updates = {};
            if (nome !== undefined) updates.nome = nome;
            if (capital !== undefined) updates.capital = capital;
            if (estado !== undefined) updates.estado = estado;

            if (Object.keys(updates).length === 0) {
                throw new ApiError('Nenhum dado para atualizar', 400);
            }

            await Provincia.update(id, updates);
            cache.del('allProvincias'); // invalida cache

            // Log (opcional)
            if (LogService) {
                await LogService.create({
                    id_usuario: req.session.user.id,
                    acao: 'UPDATE_PROVINCIA',
                    tabela_afetada: 'provincias',
                    id_registro: id,
                    descricao: Object.keys(updates).join(', '),
                    ip: req.ip,
                    user_agent: req.headers['user-agent']
                }).catch(console.error);
            }

            res.json({ success: true, message: 'Província atualizada com sucesso' });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            if (error.code === 'ER_DUP_ENTRY') {
                return next(new ApiError('Já existe outra província com este nome', 409));
            }
            next(new ApiError(error.message, 500));
        }
    }

    // DELETE /api/private/provincias/:id (soft delete)
    async deleteProvincia(req, res, next) {
        try {
            const { id } = req.params;
            const provincia = await Provincia.findById(id);
            if (!provincia) {
                throw new ApiError('Província não encontrada', 404);
            }

            await Provincia.delete(id);
            cache.del('allProvincias');

            if (LogService) {
                await LogService.create({
                    id_usuario: req.session.user.id,
                    acao: 'DELETE_PROVINCIA',
                    tabela_afetada: 'provincias',
                    id_registro: id,
                    descricao: `Província ${provincia.nome} desativada`,
                    ip: req.ip,
                    user_agent: req.headers['user-agent']
                }).catch(console.error);
            }

            res.json({ success: true, message: 'Província desativada com sucesso' });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    // PATCH /api/private/provincias/:id/ativar
    async ativarProvincia(req, res, next) {
        try {
            const { id } = req.params;
            await Provincia.ativar(id);
            cache.del('allProvincias');

            if (LogService) {
                await LogService.create({
                    id_usuario: req.session.user.id,
                    acao: 'ATIVAR_PROVINCIA',
                    tabela_afetada: 'provincias',
                    id_registro: id,
                    ip: req.ip,
                    user_agent: req.headers['user-agent']
                }).catch(console.error);
            }

            res.json({ success: true, message: 'Província ativada com sucesso' });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }
}

module.exports = new ApiController();