// models/ProvinciaModel.js
const database = require('../configs/database');

class Provincia {
    constructor() {
        this.tableName = 'provincias';
        this.db = database;
    }

    // Campos da tabela
    get fields() {
        return [
            'id',
            'nome',
            'capital',
            'criado_em',
            'atualizado_em',
            'estado',
            'total_municipios'
        ];
    }
}

module.exports = new Provincia();