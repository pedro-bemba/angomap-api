const Comuna = require('../../../services/comuna');

class ApiController {
    // ============================================
    // COMUNAS
    // ============================================

    // GET /api/private/comunas
    async getAllComunas(req, res) {
        try {
            const comunas = await Comuna.findAll(); // retorna todas as comunas ativas
            res.json(comunas);
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // GET /api/private/comunas/:id
    async getComunaById(req, res) {
        try {
            const { id } = req.params;
            const comuna = await Comuna.findById(id);
            if (!comuna) {
                return res.status(404).json({ success: false, message: 'Comuna não encontrada' });
            }
            res.json(comuna);
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // POST /api/private/comunas
    async createComuna(req, res) {
        try {
            const { nome, id_municipio, estado = 1 } = req.body;
            
            if (!nome || !id_municipio) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Nome e ID do município são obrigatórios' 
                });
            }
            
            // Verificar se já existe no mesmo município
            const existe = await Comuna.findByNome(nome, id_municipio);
            if (existe) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Comuna já cadastrada neste município' 
                });
            }
            
            const result = await Comuna.create({
                nome,
                id_municipio,
                estado
            });
            
            res.status(201).json({
                success: true,
                message: 'Comuna criada com sucesso',
                data: { id: result, nome, id_municipio }
            });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // PUT /api/private/comunas/:id
     async updateComuna(req, res) {
        try {
            const { id } = req.params;
            const { nome, estado } = req.body;

            const comuna = await Comuna.findById(id);
            if (!comuna) {
                return res.status(404).json({ success: false, message: 'Comuna não encontrada' });
            }

            // Se o nome foi alterado, verificar duplicado (mesmo município)
            if (nome && nome !== comuna.nome) {
                const existe = await Comuna.findByNome(nome, comuna.id_municipio);
                if (existe && existe.id != id) {
                    return res.status(409).json({
                        success: false,
                        message: 'Já existe uma comuna com este nome neste município.'
                    });
                }
            }

            const updates = {};
            if (nome !== undefined) updates.nome = nome;
            if (estado !== undefined) updates.estado = estado;

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({ success: false, message: 'Nenhum dado para atualizar' });
            }

            await Comuna.update(id, updates);

            res.json({ success: true, message: 'Comuna atualizada com sucesso' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // DELETE /api/private/comunas/:id (soft delete)
async deleteComuna(req, res) {
    try {
        const { id } = req.params;
        const comuna = await Comuna.findById(id);
        if (!comuna) {
            return res.status(404).json({ success: false, message: 'Comuna não encontrada' });
        }
        await Comuna.delete(id);
        res.json({ success: true, message: 'Comuna desativada com sucesso' });
    } catch (error) {
        console.error('[DELETE COMUNA]', error);
        // Retorna detalhe do erro em desenvolvimento, mas em produção evite stack trace
        res.status(500).json({ success: false, error: error.message });
    }
}

    // PATCH /api/private/comunas/:id/ativar
    async ativarComuna(req, res) {
        try {
            const { id } = req.params;
            await Comuna.ativar(id);
            res.json({ success: true, message: 'Comuna ativada com sucesso' });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }
}

module.exports = new ApiController();