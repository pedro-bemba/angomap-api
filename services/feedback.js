// services/feedback.js
const Feedback = require('../models/feedback');
const database = require('../configs/database');

class FeedbackService {
    constructor() {
        this.model = Feedback;
        this.tableName = Feedback.tableName;
    }

    // Criar novo feedback (SEM nome)
    async create(data) {
        const { email, mensagem, id_usuario = null } = data;
        const result = await database.query(
            `INSERT INTO ${this.tableName} (email, mensagem, id_usuario) VALUES (?, ?, ?)`,
            [email, mensagem, id_usuario]
        );
        return result.insertId;
    }

    // Listar todos (admin)
    async findAll() {
        return await database.query(
            `SELECT f.*, u.nome as nome_usuario 
             FROM ${this.tableName} f
             LEFT JOIN usuarios u ON f.id_usuario = u.id
             ORDER BY f.criado_em DESC`
        );
    }

    // Buscar por ID
    async findById(id) {
        const rows = await database.query(
            `SELECT f.*, u.nome as nome_usuario 
             FROM ${this.tableName} f
             LEFT JOIN usuarios u ON f.id_usuario = u.id
             WHERE f.id = ?`,
            [id]
        );
        return rows[0] || null;
    }

    // Marcar como lido
    async marcarLido(id) {
        await database.query(`UPDATE ${this.tableName} SET lido = 1 WHERE id = ?`, [id]);
    }

    // Adicione este método à classe FeedbackService
    async setLido(id, lido) {
        await database.query(`UPDATE ${this.tableName} SET lido = ? WHERE id = ?`, [lido ? 1 : 0, id]);
    }

    // Adicionar resposta
    async responder(id, resposta) {
        await database.query(`UPDATE ${this.tableName} SET resposta = ?, respondido = 1 WHERE id = ?`, [resposta, id]);
    }

    // Eliminar feedback
    async delete(id) {
        await database.query(`DELETE FROM ${this.tableName} WHERE id = ?`, [id]);
    }

    // Contagem de não lidos
    async countNaoLidos() {
        const result = await database.query(`SELECT COUNT(*) as total FROM ${this.tableName} WHERE lido = 0`);
        return result[0].total;
    }
}

module.exports = new FeedbackService();