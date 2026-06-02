const FeedbackService = require('../../../services/feedback');

class FeedbackController {
    async createFeedback(req, res, next) {
        try {
            const { email, mensagem } = req.body; // sem nome
            if (!email || !mensagem) {
                return res.status(400).json({ success: false, message: 'Email e mensagem são obrigatórios' });
            }
            const id = await FeedbackService.create({
                email,
                mensagem,
                id_usuario: req.session?.user?.id || null
            });
            res.status(201).json({ success: true, message: 'Feedback enviado com sucesso', id });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new FeedbackController();