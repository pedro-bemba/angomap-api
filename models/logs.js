const database = require('../configs/database');

class Log {
    constructor() {
        this.tableName = 'logs';
        this.db = database;
    }

    // Campos da tabela
    get fields() {
        return [
            'id',
            'id_usuario',
            'acao',
            'tabela_afetada',
            'id_registro',
            'descricao',
            'ip',
            'user_agent',
            'criado_em'
        ];
    }
}

module.exports = new Log();