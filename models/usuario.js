const database = require('../configs/database');

class User {
    constructor() {
        this.tableName = 'usuarios';
        this.db = database;
    }

    // Campos da tabela usuarios
    get fields() {
        return [
            'id',
            'nome',
            'email',
            'senha',
            'role',
            'estado',
            'ultimo_login',
            'criado_em',
            'atualizado_em'
        ];
    }
}

module.exports = new User();