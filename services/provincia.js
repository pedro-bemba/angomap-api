// services/ProvinciaService.js
const Provincia = require('../models/provincia');
const database = require('../configs/database');

class ProvinciaService {
    constructor() {
        this.model = Provincia;
        this.tableName = Provincia.tableName;
    }

    // Buscar todas as províncias ativas
    async findAll() {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             ORDER BY nome`
        );
    }

    // Buscar província por ID
    async findById(id) {
        const rows = await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             WHERE id = ?`,
            [id]
        );
        return rows[0] || null;
    }

    // Buscar província por nome
    async findByNome(nome) {
        const rows = await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             WHERE nome = ?`,
            [nome]
        );
        return rows[0] || null;
    }

    // Buscar províncias com filtro
    async search(termo) {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')} 
             FROM ${this.tableName} 
             WHERE estado = 1 AND nome LIKE ? 
             ORDER BY nome`,
            [`%${termo}%`]
        );
    }

    // Buscar com paginação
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

    // Buscar municípios de uma província (usando view Provincia_Municipio)
    async getMunicipiosByProvinciaId(provinciaId) {
        return await database.query(
            `SELECT MunID as id, Municipios as nome
             FROM Provincia_Municipio
             WHERE ProvID = ?`,
            [provinciaId]
        );
    }

    // Buscar comunas de uma província (usando view Provincia_Comuna)
    async getComunasByProvinciaId(provinciaId) {
        return await database.query(
            `SELECT ComID as id, Comunas as nome
             FROM Provincia_Comuna
             WHERE ProvID = ?`,
            [provinciaId]
        );
    }

    // Dados completos da província (usando view Dados_Completos)
    async getDadosCompletosByProvinciaId(provinciaId) {
        return await database.query(
            `SELECT ID, Nome, Tot_Mun, Capital, M_Nome, Tot_Com, C_Nome
             FROM Dados_Completos
             WHERE ID = ?`,
            [provinciaId]
        );
    }

async getEstatisticas() {
    const result = await database.query(`
        SELECT
            (SELECT COUNT(*) FROM provincias WHERE estado = 1) AS total_provincias,
            (SELECT COUNT(*) FROM municipios WHERE estado = 1) AS total_municipios,
            (SELECT COUNT(*) FROM comunas WHERE estado = 1) AS total_comunas
    `);

    return result[0];
}

    // Criar nova província
async create(data) {
    const { nome, capital } = data;  // estado é definido pelo procedimento
    // Chama o procedimento com 2 argumentos
    const results = await database.query('CALL cadastrar_provincia(?, ?)', [nome, capital]);
    // O procedimento termina com SELECT que retorna o id
    const { id } = results[0][0];  // primeiro result set, primeira linha
    return id;
}

    // Actualizar província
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
}

module.exports = new ProvinciaService();