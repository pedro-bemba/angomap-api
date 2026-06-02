// services/ComunaService.js
const Comuna = require('../models/comuna');
const database = require('../configs/database');

class ComunaService {
    constructor() {
        this.model = Comuna;
        this.tableName = Comuna.tableName;
    }

    // Criar nova comuna usando a stored procedure (2 argumentos)
    async create(data) {
        const { nome, id_municipio } = data;  // estado é definido internamente como 1
        const results = await database.query('CALL sp_cadastrar_comuna(?, ?)', [nome, id_municipio]);
        // O procedimento retorna um SELECT com o id na primeira linha do primeiro result set
        const { id } = results[0][0];
        return id;
    }

    // Buscar todas as comunas ativas
    async findAll() {
        const fields = this.model.fields.map(f => `c.${f}`).join(', ');
        return await database.query(
            `SELECT ${fields}, m.nome as nome_municipio 
             FROM ${this.tableName} c
             LEFT JOIN municipios m ON c.id_municipio = m.id 
              
             ORDER BY c.nome`
        );
    }
    // Buscar comuna por ID
    async findById(id) {
        const rows = await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             WHERE id = ?`,
            [id]
        );
        return rows[0] || null;
    }

    // Buscar comuna por nome (e opcionalmente por município)
    async findByNome(nome, id_municipio = null) {
        let query = `SELECT ${this.model.fields.join(', ')} FROM ${this.tableName} WHERE nome = ? AND estado = 1`;
        const params = [nome];
        if (id_municipio) {
            query += ` AND id_municipio = ?`;
            params.push(id_municipio);
        }
        const rows = await database.query(query, params);
        return rows[0] || null;
    }

    // Buscar comunas por município
    async findByMunicipioId(municipioId) {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             WHERE id_municipio = ? AND estado = 1 
             ORDER BY nome`,
            [municipioId]
        );
    }

    // Buscar comunas com filtro
    async search(termo) {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             WHERE estado = 1 AND nome LIKE ? 
             ORDER BY nome`,
            [`%${termo}%`]
        );
    }

    // Buscar comunas com paginação
    async findAllPaginated(page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        const rows = await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             WHERE estado = 1 
             ORDER BY nome 
             LIMIT ? OFFSET ?`,
            [limit, offset]
        );
        
        const total = await database.query(
            `SELECT COUNT(*) as total FROM ${this.tableName} WHERE estado = 1`
        );
        
        return {
            data: rows,
            pagination: {
                total: total[0].total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total[0].total / limit)
            }
        };
    }

    async update(id, data) {
    const fields = [];
    const values = [];
    if (data.nome !== undefined) {
        fields.push('nome = ?');
        values.push(data.nome);
    }
    if (data.estado !== undefined) {
        fields.push('estado = ?');
        values.push(data.estado);
    }
    if (fields.length === 0) return false;
    values.push(id);
    await database.query(
        `UPDATE ${this.tableName} SET ${fields.join(', ')} WHERE id = ?`,
        values
    );
    return true;
}

    // Dados completos da comuna (usando view Dados_Completos)
    async getDadosCompletosByComunaId(comunaId) {
        const comuna = await this.findById(comunaId);
        if (!comuna) return null;
        
        return await database.query(
            `SELECT ID, Nome, Tot_Mun, Capital, M_Nome, Tot_Com, C_Nome
             FROM Dados_Completos
             WHERE C_Nome = ?`,
            [comuna.nome]
        );
    }

    // Estatísticas por município
    async getEstatisticasByMunicipioId(municipioId) {
        const result = await database.query(
            `SELECT COUNT(*) as total_comunas
             FROM ${this.tableName} 
             WHERE id_municipio = ? AND estado = 1`,
            [municipioId]
        );
        return result[0];
    }

    // services/comuna.js (apenas o método delete)

async delete(id) {
    try {
        const result = await database.query(
            `UPDATE ${this.tableName} SET estado = 0 WHERE id = ?`,
            [id]
        );
        if (result.affectedRows === 0) {
            throw new Error('Nenhuma comuna encontrada com esse ID (já inativa?)');
        }
        return true;
    } catch (error) {
        console.error('[ComunaService.delete]', error);
        throw error;
    }
}
}

module.exports = new ComunaService();