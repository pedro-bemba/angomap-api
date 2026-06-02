const Log = require('../models/logs');
const database = require('../configs/database');

class LogService {
    constructor() {
        this.model = Log;
        this.tableName = Log.tableName;
    }

    // Criar log
    async create(data) {
        const result = await database.query(
            `INSERT INTO ${this.tableName}
            (id_usuario, acao, tabela_afetada, id_registro, descricao, ip, user_agent)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                data.id_usuario,
                data.acao,
                data.tabela_afetada || null,
                data.id_registro || null,
                data.descricao || null,
                data.ip || null,
                data.user_agent || null
            ]
        );

        return result.insertId;
    }

    // Buscar todos os logs
async findAll() {
    return await database.query(
        `SELECT l.*, u.nome AS nome_usuario
         FROM ${this.tableName} l
         LEFT JOIN usuarios u ON l.id_usuario = u.id
         ORDER BY l.criado_em DESC`
    );
}

    // Logs por utilizador
    async findByUser(id_usuario) {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')}
             FROM ${this.tableName}
             WHERE id_usuario = ?
             ORDER BY criado_em DESC`,
            [id_usuario]
        );
    }

    // Logs por tabela
    async findByTable(tabela) {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')}
             FROM ${this.tableName}
             WHERE tabela_afetada = ?
             ORDER BY criado_em DESC`,
            [tabela]
        );
    }

    // Logs por ação (CREATE, UPDATE, DELETE...)
    async findByAction(acao) {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')}
             FROM ${this.tableName}
             WHERE acao = ?
             ORDER BY criado_em DESC`,
            [acao]
        );
    }

    // Logs recentes
async findRecent(limit = 10) {
    return await database.query(
        `SELECT l.*, u.nome AS nome_usuario
         FROM ${this.tableName} l
         LEFT JOIN usuarios u ON l.id_usuario = u.id
         ORDER BY l.criado_em DESC
         LIMIT ?`,
        [limit]
    );
}
}

module.exports = new LogService();