// controllers/api/private/feedback.js
const FeedbackService = require('../../../services/feedback');

class ApiError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

class AdminFeedbackController {
    // GET /api/private/feedback
    async getAll(req, res, next) {
        try {
            const feedbacks = await FeedbackService.findAll();
            res.json({ success: true, data: feedbacks });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    // GET /api/private/feedback/:id
    async getById(req, res, next) {
        try {
            const { id } = req.params;
            const feedback = await FeedbackService.findById(id);
            if (!feedback) {
                throw new ApiError('Feedback não encontrado', 404);
            }
            res.json({ success: true, data: feedback });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    // PATCH /api/private/feedback/:id/lido
    async marcarLido(req, res, next) {
        try {
            const { id } = req.params;
            const feedback = await FeedbackService.findById(id);
            if (!feedback) {
                throw new ApiError('Feedback não encontrado', 404);
            }
            await FeedbackService.marcarLido(id);
            res.json({ success: true, message: 'Feedback marcado como lido' });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    // POST /api/private/feedback/:id/responder
    async responder(req, res, next) {
        try {
            const { id } = req.params;
            const { resposta } = req.body;
            if (!resposta || !resposta.trim()) {
                throw new ApiError('Resposta é obrigatória', 400);
            }
            const feedback = await FeedbackService.findById(id);
            if (!feedback) {
                throw new ApiError('Feedback não encontrado', 404);
            }
            await FeedbackService.responder(id, resposta.trim());
            res.json({ success: true, message: 'Resposta enviada com sucesso' });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    // DELETE /api/private/feedback/:id
    async delete(req, res, next) {
        try {
            const { id } = req.params;
            const feedback = await FeedbackService.findById(id);
            if (!feedback) {
                throw new ApiError('Feedback não encontrado', 404);
            }
            await FeedbackService.delete(id);
            res.json({ success: true, message: 'Feedback eliminado com sucesso' });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }

    async getUnreadCount(req, res, next) {
        try {
            const count = await FeedbackService.countNaoLidos();
            res.json({ success: true, unread: count });
        } catch (error) {
            next(new ApiError(error.message, 500));
        }
    }

    // PATCH /api/private/feedback/:id/unlido
    async desmarcarLido(req, res, next) {
        try {
            const { id } = req.params;
            const feedback = await FeedbackService.findById(id);
            if (!feedback) throw new ApiError('Feedback não encontrado', 404);
            await FeedbackService.setLido(id, false);
            res.json({ success: true, message: 'Feedback marcado como não lido' });
        } catch (error) {
            if (error instanceof ApiError) return next(error);
            next(new ApiError(error.message, 500));
        }
    }
}

module.exports = new AdminFeedbackController();