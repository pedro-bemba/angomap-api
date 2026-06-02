// services/MunicipioService.js
const Municipio = require('../models/municipio');
const database = require('../configs/database');

class MunicipioService {
    constructor() {
        this.model = Municipio;
        this.tableName = Municipio.tableName;
    }

    // Buscar todos os municípios ativos
async findAll() {
    return await database.query(
        `SELECT m.*, p.nome as nome_provincia 
         FROM ${this.tableName} m
         LEFT JOIN provincias p ON m.id_provincia = p.id
         ORDER BY m.nome`
    );
}

    // Buscar município por ID
async findById(id) {
    const rows = await database.query(
        `SELECT m.*, p.nome as nome_provincia 
         FROM ${this.tableName} m
         LEFT JOIN provincias p ON m.id_provincia = p.id
         WHERE m.id = ?`,
        [id]
    );
    return rows[0] || null;
}

    // Buscar município por nome
    async findByNome(nome) {
        const rows = await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             WHERE nome = ? AND estado = 1`,
            [nome]
        );
        return rows[0] || null;
    }

    // Buscar municípios por província
    async findByProvinciaId(provinciaId) {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             WHERE id_provincia = ? AND estado = 1 
             ORDER BY nome`,
            [provinciaId]
        );
    }

    // Buscar municípios com filtro
    async search(termo) {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             WHERE estado = 1 AND nome LIKE ? 
             ORDER BY nome`,
            [`%${termo}%`]
        );
    }

    // Buscar municípios com paginação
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

    // Buscar comunas de um município (usando view Municipio_Comuna)
    async getComunasByMunicipioId(municipioId) {
        return await database.query(
            `SELECT ComID as id, Comunas as nome
             FROM Municipio_Comuna
             WHERE MunID = ?`,
            [municipioId]
        );
    }

    // Dados completos do município (usando view Dados_Completos)
    async getDadosCompletosByMunicipioId(municipioId) {
        return await database.query(
            `SELECT ID, Nome, Tot_Mun, Capital, M_Nome, Tot_Com, C_Nome
             FROM Dados_Completos
             WHERE M_Nome = (SELECT nome FROM ${this.tableName} WHERE id = ?)`,
            [municipioId]
        );
    }

    // Estatísticas por província
    async getEstatisticasByProvinciaId(provinciaId) {
        const result = await database.query(
            `SELECT 
                COUNT(*) as total_municipios,
                SUM(total_comunas) as total_comunas
             FROM ${this.tableName} 
             WHERE id_provincia = ? AND estado = 1`,
            [provinciaId]
        );
        return result[0];
    }


// Criar novo município
async create(data) {
    const { nome, id_provincia } = data;  // sem capital
    const results = await database.query('CALL cadastrar_municipio(?, ?)', [nome, id_provincia]);
    // O procedimento retorna um SELECT com várias colunas; capturamos o id
    const { id } = results[0][0];
    return id;
}

// Actualizar município
async update(id, data) {
    const fields = [];
    const values = [];
    if (data.nome !== undefined) {
        fields.push('nome = ?');
        values.push(data.nome);
    }
    if (data.capital !== undefined) {
        fields.push('capital = ?');
        values.push(data.capital);
    }
    if (data.estado !== undefined) {
        fields.push('estado = ?');
        values.push(data.estado);
    }
    if (data.id_provincia !== undefined) {
        fields.push('id_provincia = ?');
        values.push(data.id_provincia);
    }
    if (fields.length === 0) return false;
    values.push(id);
    await database.query(
        `UPDATE ${this.tableName} SET ${fields.join(', ')} WHERE id = ?`,
        values
    );
    return true;
}

// Soft delete (estado = 0)
async delete(id) {
    await database.query(
        `UPDATE ${this.tableName} SET estado = 0 WHERE id = ?`,
        [id]
    );
}

// Activar (estado = 1)
async ativar(id) {
    await database.query(
        `UPDATE ${this.tableName} SET estado = 1 WHERE id = ?`,
        [id]
    );
}

// Verificar existência por nome e província (para evitar duplicados)
async findByNome(nome, id_provincia = null) {
    let query = `SELECT * FROM ${this.tableName} WHERE nome = ?`;
    const params = [nome];
    if (id_provincia !== null) {
        query += ` AND id_provincia = ?`;
        params.push(id_provincia);
    }
    const rows = await database.query(query, params);
    return rows[0] || null;
}
}

module.exports = new MunicipioService();