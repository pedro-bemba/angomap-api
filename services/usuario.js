// services/usuario.js
const User = require('../models/usuario');
const database = require('../configs/database');

class UserService {
    constructor() {
        this.model = User;
        this.tableName = User.tableName;
    }

    // Criar um novo usuário
    async create(data) {
        // Nota: Em produção, a senha deve ser hasheada antes de salvar
        // Exemplo com bcrypt: const hashedPassword = await bcrypt.hash(data.senha, 10);
        const result = await database.query(
            `INSERT INTO ${this.tableName}
            (nome, email, senha, role, estado, ultimo_login, criado_em, atualizado_em)
            VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
            [
                data.nome,
                data.email,
                data.senha,
                data.role,
                data.estado !== undefined ? data.estado : 1,
                data.ultimo_login || null
            ]
        );

        return result.insertId;
    }

    // Buscar todos os usuários
    async findAll() {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')}
             FROM ${this.tableName}
             ORDER BY criado_em DESC`
        );
    }

    // Buscar usuário por ID
    async findById(id) {
        const rows = await database.query(
            `SELECT ${this.model.fields.join(', ')}
             FROM ${this.tableName}
             WHERE id = ?`,
            [id]
        );
        return rows[0] || null;
    }

    // Buscar usuário por email
    async findByEmail(email) {
        const rows = await database.query(
            `SELECT ${this.model.fields.join(', ')}
             FROM ${this.tableName}
             WHERE email = ?`,
            [email]
        );
        return rows[0] || null;
    }

    // Atualizar um usuário
    async update(id, data) {
        // Construir dinamicamente a query de atualização
        const allowedFields = ['nome', 'email', 'senha', 'role', 'estado', 'ultimo_login'];
        const updates = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updates.push(`${field} = ?`);
                values.push(data[field]);
            }
        }

        if (updates.length === 0) return false;

        // Sempre atualizar o campo atualizado_em
        updates.push(`atualizado_em = NOW()`);
        values.push(id);

        const query = `UPDATE ${this.tableName}
                       SET ${updates.join(', ')}
                       WHERE id = ?`;
        const result = await database.query(query, values);
        return result.affectedRows > 0;
    }

    // Remoção lógica (estado = 0)
    async delete(id) {
        const result = await database.query(
            `UPDATE ${this.tableName}
             SET estado = 0, atualizado_em = NOW()
             WHERE id = ?`,
            [id]
        );
        return result.affectedRows > 0;
    }

    // Remoção física (caso necessário)
    async hardDelete(id) {
        const result = await database.query(
            `DELETE FROM ${this.tableName} WHERE id = ?`,
            [id]
        );
        return result.affectedRows > 0;
    }

    // Buscar apenas usuários ativos (estado = 1)
    async findActive() {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')}
             FROM ${this.tableName}
             WHERE estado = 1
             ORDER BY criado_em DESC`
        );
    }

    // Atualizar o último login
    async updateLastLogin(id) {
        const result = await database.query(
            `UPDATE ${this.tableName}
             SET ultimo_login = NOW(), atualizado_em = NOW()
             WHERE id = ?`,
            [id]
        );
        return result.affectedRows > 0;
    }

    // Buscar usuários recentes (limit)
    async findRecent(limit = 10) {
        return await database.query(
            `SELECT ${this.model.fields.join(', ')}
             FROM ${this.tableName}
             ORDER BY criado_em DESC
             LIMIT ?`,
            [limit]
        );
    }
}

module.exports = new UserService();