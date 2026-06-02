const Provincia = require('../../../services/provincia');

// ============================================
// Classe de erro personalizada para respostas consistentes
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
// PROVÍNCIAS – API pública
// ============================================
class ApiController {
    /**
     * @swagger
     * /api/public/provincias:
     *   get:
     *     summary: Lista todas as províncias ativas
     *     tags: [Províncias]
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
     *                   example: true
     *                 data:
     *                   type: array
     *                   items:
     *                     $ref: '#/components/schemas/Provincia'
     *                 total:
     *                   type: integer
     *       500:
     *         description: Erro interno do servidor
     */
    async getProvincias(req, res, next) {
        try {
            const provincias = await Provincia.findAll();
            res.json({
                success: true,
                data: provincias,
                total: provincias.length
            });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/provincias/paginate:
     *   get:
     *     summary: Lista províncias com paginação
     *     tags: [Províncias]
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
     *           default: 21
     *           maximum: 21
     *         description: Itens por página (máximo 21)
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
     *                     $ref: '#/components/schemas/Provincia'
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
    async getProvinciasPaginated(req, res, next) {
        try {
            let page = validatePositiveInteger(req.query.page, 1, null);
            let limit = validatePositiveInteger(req.query.limit, 21, 21);
            const result = await Provincia.findAllPaginated(page, limit);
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
     * /api/public/provincias/{id}:
     *   get:
     *     summary: Obtém uma província pelo seu ID
     *     tags: [Províncias]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID da província
     *     responses:
     *       200:
     *         description: Sucesso
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success: { type: boolean }
     *                 data: { $ref: '#/components/schemas/Provincia' }
     *       404:
     *         description: Província não encontrada
     *       500:
     *         description: Erro interno do servidor
     */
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

    /**
     * @swagger
     * /api/public/provincias/nome/{nome}:
     *   get:
     *     summary: Obtém uma província pelo nome
     *     tags: [Províncias]
     *     parameters:
     *       - in: path
     *         name: nome
     *         required: true
     *         schema:
     *           type: string
     *         description: Nome da província (pode conter acentos e espaços)
     *     responses:
     *       200:
     *         description: Sucesso
     *       400:
     *         description: Nome inválido
     *       404:
     *         description: Província não encontrada
     *       500:
     *         description: Erro interno do servidor
     */
    async getProvinciaByNome(req, res, next) {
        try {
            let { nome } = req.params;
            nome = decodeURIComponent(nome);
            nome = sanitizeString(nome);
            if (!nome) {
                throw new ApiError('Nome da província inválido', 400);
            }
            const provincia = await Provincia.findByNome(nome);
            if (!provincia) {
                throw new ApiError('Província não encontrada', 404);
            }
            res.json({ success: true, data: provincia });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/provincias/search/{termo}:
     *   get:
     *     summary: Pesquisa províncias por termo (nome)
     *     tags: [Províncias]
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
     *                 success: { type: boolean }
     *                 data:
     *                   type: array
     *                   items: { $ref: '#/components/schemas/Provincia' }
     *                 total: { type: integer }
     *       500:
     *         description: Erro interno do servidor
     */
    async searchProvincias(req, res, next) {
        try {
            let { termo } = req.params;
            termo = decodeURIComponent(termo);
            termo = sanitizeString(termo);
            if (!termo) {
                return res.json({ success: true, data: [], total: 0 });
            }
            const provincias = await Provincia.search(termo);
            res.json({ success: true, data: provincias, total: provincias.length });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/provincias/{id}/municipios:
     *   get:
     *     summary: Lista todos os municípios de uma província
     *     tags: [Províncias, Municípios]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID da província
     *     responses:
     *       200:
     *         description: Sucesso
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success: { type: boolean }
     *                 data:
     *                   type: array
     *                   items:
     *                     type: object
     *                     properties:
     *                       id: { type: integer }
     *                       nome: { type: string }
     *                 total: { type: integer }
     *                 provincia:
     *                   type: object
     *                   properties:
     *                     id: { type: integer }
     *                     nome: { type: string }
     *       404:
     *         description: Província não encontrada
     *       500:
     *         description: Erro interno do servidor
     */
    async getMunicipiosByProvincia(req, res, next) {
        try {
            const { id } = req.params;
            const provincia = await Provincia.findById(id);
            if (!provincia) {
                throw new ApiError('Província não encontrada', 404);
            }
            const municipios = await Provincia.getMunicipiosByProvinciaId(id);
            res.json({
                success: true,
                data: municipios,
                total: municipios.length,
                provincia: { id: provincia.id, nome: provincia.nome }
            });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }
}

module.exports = new ApiController();