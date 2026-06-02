// services/ViewService.js
const database = require('../configs/database');

class ViewService {
    constructor() {
        this.views = {
            dadosCompletos: 'Dados_Completos',
            dadosEstado: 'Dados_Estado',
            provinciaMunicipio: 'Provincia_Municipio',
            provinciaComuna: 'Provincia_Comuna',
            municipioComuna: 'Municipio_Comuna'
        };
    }

    // Dados completos de tudo
    async getDadosCompletos() {
        return await database.query(
            `SELECT * FROM ${this.views.dadosCompletos} ORDER BY ID, M_Nome`
        );
    }

    // Dados completos filtrados por província
    async getDadosCompletosByProvincia(provinciaId) {
        return await database.query(
            `SELECT * FROM ${this.views.dadosCompletos} WHERE ID = ? ORDER BY M_Nome`,
            [provinciaId]
        );
    }

    // Dados de estado (ativo/inativo)
    async getDadosEstado() {
        return await database.query(`SELECT * FROM ${this.views.dadosEstado}`);
    }

    // Relação província-município
    async getProvinciaMunicipio() {
        return await database.query(`SELECT * FROM ${this.views.provinciaMunicipio}`);
    }

    // Relação província-comuna
    async getProvinciaComuna() {
        return await database.query(`SELECT * FROM ${this.views.provinciaComuna}`);
    }

    // Relação município-comuna
    async getMunicipioComuna() {
        return await database.query(`SELECT * FROM ${this.views.municipioComuna}`);
    }

    // Hierarquia completa (província -> município -> comuna)
    async getHierarquiaCompleta() {
        const provincias = await database.query(
            `SELECT ProvID as id, Provincias as nome FROM ${this.views.provinciaMunicipio} GROUP BY ProvID`
        );
        
        for (const provincia of provincias) {
            provincia.municipios = await database.query(
                `SELECT MunID as id, Municipios as nome 
                 FROM ${this.views.provinciaMunicipio} 
                 WHERE ProvID = ?`,
                [provincia.id]
            );
            
            for (const municipio of provincia.municipios) {
                municipio.comunas = await database.query(
                    `SELECT ComID as id, Comunas as nome 
                     FROM ${this.views.municipioComuna} 
                     WHERE MunID = ?`,
                    [municipio.id]
                );
            }
        }
        
        return provincias;
    }
}

module.exports = new ViewService();