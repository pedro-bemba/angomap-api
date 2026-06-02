const Municipio = require('../../../services/municipio');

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
// MUNICÍPIOS – API pública
// ============================================
class ApiController {
    /**
     * @swagger
     * /api/public/municipios:
     *   get:
     *     summary: Lista todos os municípios ativos
     *     tags: [Municípios]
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
     *                     $ref: '#/components/schemas/Municipio'
     *                 total:
     *                   type: integer
     *       500:
     *         description: Erro interno do servidor
     */
    async getMunicipios(req, res, next) {
        try {
            const municipios = await Municipio.findAll();
            res.json({
                success: true,
                data: municipios,
                total: municipios.length
            });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/municipios/paginate:
     *   get:
     *     summary: Lista municípios com paginação
     *     tags: [Municípios]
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
     *           default: 10
     *           maximum: 100
     *         description: Itens por página (máx. 100)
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
     *                     $ref: '#/components/schemas/Municipio'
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
    async getMunicipiosPaginated(req, res, next) {
        try {
            let page = validatePositiveInteger(req.query.page, 1, null);
            let limit = validatePositiveInteger(req.query.limit, 10, 100);
            const result = await Municipio.findAllPaginated(page, limit);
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
     * /api/public/municipios/{id}:
     *   get:
     *     summary: Obtém um município pelo ID
     *     tags: [Municípios]
     *     parameters:
     *       - in: path
     *         name: id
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
     *                   $ref: '#/components/schemas/Municipio'
     *       404:
     *         description: Município não encontrado
     *       500:
     *         description: Erro interno do servidor
     */
    async getMunicipioById(req, res, next) {
        try {
            const { id } = req.params;
            const municipio = await Municipio.findById(id);
            if (!municipio) {
                throw new ApiError('Município não encontrado', 404);
            }
            res.json({ success: true, data: municipio });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/municipios/nome/{nome}:
     *   get:
     *     summary: Obtém um município pelo nome
     *     tags: [Municípios]
     *     parameters:
     *       - in: path
     *         name: nome
     *         required: true
     *         schema:
     *           type: string
     *         description: Nome do município (acentos e espaços são permitidos)
     *     responses:
     *       200:
     *         description: Sucesso
     *       400:
     *         description: Nome inválido
     *       404:
     *         description: Município não encontrado
     *       500:
     *         description: Erro interno do servidor
     */
    async getMunicipioByNome(req, res, next) {
        try {
            let { nome } = req.params;
            nome = decodeURIComponent(nome);
            nome = sanitizeString(nome);
            if (!nome) {
                throw new ApiError('Nome do município inválido', 400);
            }
            const municipio = await Municipio.findByNome(nome);
            if (!municipio) {
                throw new ApiError('Município não encontrado', 404);
            }
            res.json({ success: true, data: municipio });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/municipios/search/{termo}:
     *   get:
     *     summary: Pesquisa municípios por termo (nome)
     *     tags: [Municípios]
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
     *                     $ref: '#/components/schemas/Municipio'
     *                 total:
     *                   type: integer
     *       500:
     *         description: Erro interno do servidor
     */
    async searchMunicipios(req, res, next) {
        try {
            let { termo } = req.params;
            termo = decodeURIComponent(termo);
            termo = sanitizeString(termo);
            if (!termo) {
                return res.json({ success: true, data: [], total: 0 });
            }
            const municipios = await Municipio.search(termo);
            res.json({ success: true, data: municipios, total: municipios.length });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/municipios/provincia/{provinciaId}:
     *   get:
     *     summary: Lista municípios de uma província
     *     tags: [Municípios, Províncias]
     *     parameters:
     *       - in: path
     *         name: provinciaId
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
     *                 success:
     *                   type: boolean
     *                 data:
     *                   type: array
     *                   items:
     *                     $ref: '#/components/schemas/Municipio'
     *       500:
     *         description: Erro interno do servidor
     */
    async getMunicipiosByProvinciaId(req, res, next) {
        try {
            const { provinciaId } = req.params;
            const municipios = await Municipio.findByProvinciaId(provinciaId);
            res.json({ success: true, data: municipios });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/municipios/{id}/comunas:
     *   get:
     *     summary: Lista todas as comunas de um município
     *     tags: [Municípios, Comunas]
     *     parameters:
     *       - in: path
     *         name: id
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
     *       404:
     *         description: Município não encontrado (opcional - valida se existe)
     *       500:
     *         description: Erro interno do servidor
     */
    async getComunasByMunicipio(req, res, next) {
        try {
            const { id } = req.params;
            // Opcional: verificar se o município existe
            const municipio = await Municipio.findById(id);
            if (!municipio) {
                throw new ApiError('Município não encontrado', 404);
            }
            const comunas = await Municipio.getComunasByMunicipioId(id);
            res.json({ success: true, data: comunas });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }
}

module.exports = new ApiController();