const Municipio = require('../../../services/municipio');

class ApiController {
    // ============================================
    // MUNICÍPIOS
    // ============================================

    // GET /api/private/municipios
    async getAllMunicipios(req, res) {
        try {
            const municipios = await Municipio.findAll();
            res.json(municipios);
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // GET /api/private/municipios/:id
    async getMunicipioById(req, res) {
        try {
            const { id } = req.params;
            const municipio = await Municipio.findById(id);
            if (!municipio) {
                return res.status(404).json({ success: false, message: 'Município não encontrado' });
            }
            res.json(municipio);
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // POST /api/private/municipios
async createMunicipio(req, res) {
    try {
        const { nome, id_provincia } = req.body;

        if (!nome) {
            return res.status(400).json({ success: false, message: 'Nome do município é obrigatório' });
        }
        if (!id_provincia) {
            return res.status(400).json({ success: false, message: 'ID da província é obrigatório' });
        }

        // Verificação duplicado (opcional)
        const existe = await Municipio.findByNome(nome, id_provincia);
        if (existe) {
            return res.status(409).json({
                success: false,
                message: 'Já existe um município com este nome nesta província'
            });
        }

        const newId = await Municipio.create({ nome, id_provincia });

        res.status(201).json({
            success: true,
            message: 'Município criado com sucesso',
            data: { id: newId, nome, id_provincia }
        });
    } catch (error) {
        if (error.message && error.message.includes('Província não encontrada')) {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.message && error.message.includes('Município já está cadastrado')) {
            return res.status(409).json({ success: false, message: error.message });
        }
        res.status(500).json({ success: false, error: error.message });
    }
}
    // PUT /api/private/municipios/:id
    async updateMunicipio(req, res) {
        try {
            const { id } = req.params;
            const { nome, estado } = req.body;

            const municipio = await Municipio.findById(id);
            if (!municipio) {
                return res.status(404).json({ success: false, message: 'Município não encontrado' });
            }

            // Se o nome foi alterado, verificar duplicado (excluindo este ID)
            if (nome && nome !== municipio.nome) {
                const existe = await Municipio.findByNome(nome, municipio.id_provincia);
                if (existe && existe.id != id) {
                    return res.status(409).json({
                        success: false,
                        message: 'Já existe outro município com este nome nesta província.'
                    });
                }
            }

            const updates = {};
            if (nome !== undefined) updates.nome = nome;
            if (estado !== undefined) updates.estado = estado;

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({ success: false, message: 'Nenhum dado para atualizar' });
            }

            await Municipio.update(id, updates);

            res.json({ success: true, message: 'Município atualizado com sucesso' });
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ success: false, message: 'Já existe outro município com este nome nesta província.' });
            }
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // DELETE /api/private/municipios/:id (soft delete)
    async deleteMunicipio(req, res) {
        try {
            const { id } = req.params;
            const municipio = await Municipio.findById(id);
            if (!municipio) {
                return res.status(404).json({ success: false, message: 'Município não encontrado' });
            }

            await Municipio.delete(id); // soft delete (estado = 0)

            res.json({ success: true, message: 'Município desativado com sucesso' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // PATCH /api/private/municipios/:id/ativar
    async ativarMunicipio(req, res) {
        try {
            const { id } = req.params;
            await Municipio.ativar(id);
            res.json({ success: true, message: 'Município ativado com sucesso' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
}

module.exports = new ApiController();