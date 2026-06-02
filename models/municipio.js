// models/MunicipioModel.js
const database = require('../configs/database');

class Municipio {
    constructor() {
        this.tableName = 'municipios';
        this.db = database;
    }

    // Campos da tabela
    get fields() {
        return [
            'id',
            'nome',
            'id_provincia',
            'criado_em',
            'atualizado_em',
            'estado',
            'total_comunas'
        ];
    }
}

module.exports = new Municipio();