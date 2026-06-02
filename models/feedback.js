// models/feedback.js
const database = require('../configs/database');

class Feedback {
    constructor() {
        this.tableName = 'feedback';
        this.db = database;
    }

    get fields() {
        return [
            'id', 'email', 'mensagem', 'lido', 'respondido', 
            'resposta', 'criado_em', 'atualizado_em', 'id_usuario'
        ];
    }
}

module.exports = new Feedback();