const Comuna = require('../../../services/comuna');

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
function validatePositiveInteger(value, defaultValue, max = null) {
    let parsed = parseInt(value, 10);
    if (isNaN(parsed) || parsed < 1) parsed = defaultValue;
    if (max !== null && parsed > max) parsed = max;
    return parsed;
}

function sanitizeString(str) {
    if (!str) return '';
    return str.trim().replace(/[<>]/g, '');
}

// ============================================
// COMUNAS – API pública
// ============================================
class ApiController {
    /**
     * @swagger
     * /api/public/comunas:
     *   get:
     *     summary: Lista todas as comunas ativas
     *     tags: [Comunas]
     *     responses:
     *       200:
     *         description: Sucesso
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                 data:
     *                   type: array
     *                   items:
     *                     $ref: '#/components/schemas/Comuna'
     *                 total:
     *                   type: integer
     *       500:
     *         description: Erro interno do servidor
     */
    async getComunas(req, res, next) {
        try {
            const comunas = await Comuna.findAll();
            res.json({
                success: true,
                data: comunas,
                total: comunas.length
            });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/comunas/paginate:
     *   get:
     *     summary: Lista comunas com paginação
     *     tags: [Comunas]
     *     parameters:
     *       - in: query
     *         name: page
     *         schema:
     *           type: integer
     *           default: 1
     *         description: Número da página
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *           default: 20
     *           maximum: 200
     *         description: Itens por página (máx. 200)
     *     responses:
     *       200:
     *         description: Sucesso
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                 data:
     *                   type: array
     *                   items:
     *                     $ref: '#/components/schemas/Comuna'
     *                 pagination:
     *                   type: object
     *                   properties:
     *                     page: { type: integer }
     *                     limit: { type: integer }
     *                     total: { type: integer }
     *                     totalPages: { type: integer }
     *                     hasPrev: { type: boolean }
     *                     hasNext: { type: boolean }
     *       500:
     *         description: Erro interno do servidor
     */
    async getComunasPaginated(req, res, next) {
        try {
            let page = validatePositiveInteger(req.query.page, 1, null);
            let limit = validatePositiveInteger(req.query.limit, 20, 200); // limite máximo 200
            const result = await Comuna.findAllPaginated(page, limit);
            const total = result.pagination.total;
            const totalPages = result.pagination.pages;

            res.json({
                success: true,
                data: result.data,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages,
                    hasPrev: page > 1,
                    hasNext: page < totalPages
                }
            });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/comunas/{id}:
     *   get:
     *     summary: Obtém uma comuna pelo ID
     *     tags: [Comunas]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID da comuna
     *     responses:
     *       200:
     *         description: Sucesso
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                 data:
     *                   $ref: '#/components/schemas/Comuna'
     *       404:
     *         description: Comuna não encontrada
     *       500:
     *         description: Erro interno do servidor
     */
    async getComunaById(req, res, next) {
        try {
            const { id } = req.params;
            const comuna = await Comuna.findById(id);
            if (!comuna) {
                throw new ApiError('Comuna não encontrada', 404);
            }
            res.json({ success: true, data: comuna });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/comunas/nome/{nome}:
     *   get:
     *     summary: Obtém uma comuna pelo nome
     *     tags: [Comunas]
     *     parameters:
     *       - in: path
     *         name: nome
     *         required: true
     *         schema:
     *           type: string
     *         description: Nome da comuna (pode conter acentos e espaços)
     *     responses:
     *       200:
     *         description: Sucesso
     *       400:
     *         description: Nome inválido
     *       404:
     *         description: Comuna não encontrada
     *       500:
     *         description: Erro interno do servidor
     */
    async getComunaByNome(req, res, next) {
        try {
            let { nome } = req.params;
            nome = decodeURIComponent(nome);
            nome = sanitizeString(nome);
            if (!nome) {
                throw new ApiError('Nome da comuna inválido', 400);
            }
            const comuna = await Comuna.findByNome(nome);
            if (!comuna) {
                throw new ApiError('Comuna não encontrada', 404);
            }
            res.json({ success: true, data: comuna });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/comunas/search/{termo}:
     *   get:
     *     summary: Pesquisa comunas por termo (nome)
     *     tags: [Comunas]
     *     parameters:
     *       - in: path
     *         name: termo
     *         required: true
     *         schema:
     *           type: string
     *         description: Termo de pesquisa (parcial, case‑insensitive)
     *     responses:
     *       200:
     *         description: Sucesso
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                 data:
     *                   type: array
     *                   items:
     *                     $ref: '#/components/schemas/Comuna'
     *                 total:
     *                   type: integer
     *       500:
     *         description: Erro interno do servidor
     */
    async searchComunas(req, res, next) {
        try {
            let { termo } = req.params;
            termo = decodeURIComponent(termo);
            termo = sanitizeString(termo);
            if (!termo) {
                return res.json({ success: true, data: [], total: 0 });
            }
            const comunas = await Comuna.search(termo);
            res.json({ success: true, data: comunas, total: comunas.length });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/comunas/municipio/{municipioId}:
     *   get:
     *     summary: Lista comunas de um município
     *     tags: [Comunas, Municípios]
     *     parameters:
     *       - in: path
     *         name: municipioId
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID do município
     *     responses:
     *       200:
     *         description: Sucesso
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                 data:
     *                   type: array
     *                   items:
     *                     $ref: '#/components/schemas/Comuna'
     *       500:
     *         description: Erro interno do servidor
     */
    async getComunasByMunicipioId(req, res, next) {
        try {
            const { municipioId } = req.params;
            // Opcional: verificar se o município existe (pode adicionar um serviço de busca)
            const comunas = await Comuna.findByMunicipioId(municipioId);
            res.json({ success: true, data: comunas });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }
}

module.exports = new ApiController();