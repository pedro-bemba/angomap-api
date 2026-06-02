// models/ComunaModel.js
const database = require('../configs/database');

class Comuna {
    constructor() {
        this.tableName = 'comunas';
        this.db = database;
    }

    // Campos da tabela
    get fields() {
        return [
            'id',
            'nome',
            'id_municipio',
            'criado_em',
            'atualizado_em',
            'estado'
        ];
    }
}

module.exports = new Comuna();