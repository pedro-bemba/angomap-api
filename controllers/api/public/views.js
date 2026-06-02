// controllers/api/public/view.js
const ViewService = require('../../../services/view');
const Provincia = require('../../../services/provincia');   // para estatísticas

class ApiError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

class ApiController {
    /**
     * @swagger
     * /api/public/dados-completos:
     *   get:
     *     summary: Obtém todos os dados completos (províncias, municípios, comunas)
     *     tags: [Views, Relatórios]
     *     responses:
     *       200:
     *         description: Sucesso
     *       500:
     *         description: Erro interno do servidor
     */
    async getDadosCompletos(req, res, next) {
        try {
            const dados = await ViewService.getDadosCompletos();
            res.json({ success: true, data: dados, total: dados.length });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/hierarquia-completa:
     *   get:
     *     summary: Obtém a hierarquia completa (províncias -> municípios -> comunas)
     *     tags: [Views, Relatórios]
     *     responses:
     *       200:
     *         description: Sucesso
     *       500:
     *         description: Erro interno
     */
    async getHierarquiaCompleta(req, res, next) {
        try {
            const hierarquia = await ViewService.getHierarquiaCompleta();
            res.json({ success: true, data: hierarquia });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/estatisticas:
     *   get:
     *     summary: Obtém estatísticas gerais (totais de províncias, municípios, comunas activos)
     *     tags: [Views, Relatórios]
     *     responses:
     *       200:
     *         description: Sucesso
     *       500:
     *         description: Erro interno
     */
    async getEstatisticas(req, res, next) {
        try {
            const estatisticas = await Provincia.getEstatisticas();
            res.json({ success: true, data: estatisticas });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/provincia-municipio:
     *   get:
     *     summary: Relação província – município (view)
     *     tags: [Views, Relatórios]
     *     responses:
     *       200:
     *         description: Sucesso
     *       500:
     *         description: Erro interno
     */
    async getRelacaoProvinciaMunicipio(req, res, next) {
        try {
            const relacao = await ViewService.getProvinciaMunicipio();
            res.json({ success: true, data: relacao });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    /**
     * @swagger
     * /api/public/municipio-comuna:
     *   get:
     *     summary: Relação município – comuna (view)
     *     tags: [Views, Relatórios]
     *     responses:
     *       200:
     *         description: Sucesso
     *       500:
     *         description: Erro interno
     */
    async getRelacaoMunicipioComuna(req, res, next) {
        try {
            const relacao = await ViewService.getMunicipioComuna();
            res.json({ success: true, data: relacao });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }
}

module.exports = new ApiController();