// services/index.js
const ProvinciaService = require('./provincia');
const MunicipioService = require('./municipio');
const ComunaService = require('./comuna');
const ViewService = require('./view');
const UserService = require('./usuario')
const LogService = require('./logs')

module.exports = {
    Provincia: ProvinciaService,
    Municipio: MunicipioService,
    Comuna: ComunaService,
    View: ViewService,
    Usuario: UserService,
    Log: LogService
};