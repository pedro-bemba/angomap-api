const express = require('express');
const path = require('path');
const flash = require('connect-flash');
const expressLayouts = require('express-ejs-layouts');
const fs = require('fs');
const session = require('./middlewares/session');
const { errorHandler, notFoundHandler } = require('./middlewares/error');

const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Angomap API',
            version: '1.0.0',
            description: `
API RESTful pública para dados territoriais de Angola.

## Funcionalidades
- Consulta de **províncias**, **municípios** e **comunas** (listagem, paginação, pesquisa, detalhes por ID/nome).
- Relações hierárquicas: municípios por província, comunas por município.
- **Views e relatórios**: dados agregados provenientes de múltiplas tabelas (junção de províncias, municípios e comunas, hierarquia completa, relações directas).

## Formato de resposta
Todas as respostas seguem o padrão:
\`\`\`json
{
  "success": true,
  "data": [ ... ],
  "total": 123,
  "pagination": { ... } // quando aplicável
}
\`\`\`

## Limites de taxa
- Máximo **100 requisições por minuto** por IP (aplicado a rotas de pesquisa e paginação).

## Autenticação
Todos os endpoints são **públicos** – não é necessária autenticação.

## Contacto
- Suporte: [suporte@angomap.com](mailto:suporte@angomap.com)
`,
            contact: { name: 'Suporte Angomap', email: 'suporte@angomap.com' }
            // license removido
        },
        servers: [
            { url: 'http://localhost:3000', description: 'Ambiente de desenvolvimento' },
            { url: 'https://api.angomap.com', description: 'Ambiente de produção' }
        ],
        tags: [
            { name: 'Províncias', description: 'Endpoints de províncias' },
            { name: 'Municípios', description: 'Endpoints de municípios' },
            { name: 'Comunas', description: 'Endpoints de comunas' },
            { name: 'Views e Relatórios', description: 'Endpoints com dados agregados e relações hierárquicas' }
        ],
        components: {
            schemas: {
                // Entidades base
                Provincia: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        nome: { type: 'string', example: 'Luanda' },
                        capital: { type: 'string', example: 'Luanda' },
                        total_municipios: { type: 'integer', example: 7 },
                        estado: { type: 'integer', enum: [0, 1], example: 1 },
                        criado_em: { type: 'string', format: 'date-time', example: '2025-01-01T10:00:00.000Z' }
                    }
                },
                Municipio: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 10 },
                        nome: { type: 'string', example: 'Belas' },
                        id_provincia: { type: 'integer', example: 1 },
                        total_comunas: { type: 'integer', example: 4 },
                        estado: { type: 'integer', enum: [0, 1], example: 1 }
                    }
                },
                Comuna: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 45 },
                        nome: { type: 'string', example: 'Ramiros' },
                        id_municipio: { type: 'integer', example: 10 },
                        estado: { type: 'integer', enum: [0, 1], example: 1 }
                    }
                },
                // ---------- Views e Relatórios ----------
                DadosCompletos: {
                    type: 'object',
                    description: 'Junção de província, município e comuna (apenas registos activos)',
                    properties: {
                        ID: { type: 'integer', description: 'ID da província' },
                        Nome: { type: 'string', description: 'Nome da província' },
                        Tot_Mun: { type: 'integer', description: 'Total de municípios da província' },
                        Capital: { type: 'string', description: 'Capital da província' },
                        M_Nome: { type: 'string', description: 'Nome do município' },
                        Tot_Com: { type: 'integer', description: 'Total de comunas do município' },
                        C_Nome: { type: 'string', description: 'Nome da comuna' }
                    }
                },
                Hierarquia: {
                    type: 'object',
                    description: 'Estrutura hierárquica completa: província → municípios → comunas',
                    properties: {
                        id: { type: 'integer', description: 'ID da província' },
                        nome: { type: 'string', description: 'Nome da província' },
                        municipios: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'integer', description: 'ID do município' },
                                    nome: { type: 'string', description: 'Nome do município' },
                                    comunas: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            properties: {
                                                id: { type: 'integer', description: 'ID da comuna' },
                                                nome: { type: 'string', description: 'Nome da comuna' }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
                Provincia_Municipio: {
                    type: 'object',
                    description: 'Relação directa província ↔ município',
                    properties: {
                        ProvID: { type: 'integer', description: 'ID da província' },
                        Provincias: { type: 'string', description: 'Nome da província' },
                        MunID: { type: 'integer', description: 'ID do município' },
                        Municipios: { type: 'string', description: 'Nome do município' }
                    }
                },
                Municipio_Comuna: {
                    type: 'object',
                    description: 'Relação directa município ↔ comuna',
                    properties: {
                        MunID: { type: 'integer', description: 'ID do município' },
                        Municipio: { type: 'string', description: 'Nome do município' },
                        ComID: { type: 'integer', description: 'ID da comuna' },
                        Comunas: { type: 'string', description: 'Nome da comuna' }
                    }
                }
            }
        }
    },
    apis: ['./controllers/api/public/*.js']
};


const specs = swaggerJsdoc(options);
const auth = require('./routes/auth');
const index = require('./routes/index');
const admin = require('./routes/admin');
const public_api = require('./routes/public_api');
const private_api = require('./routes/private_api');

const database = require('./configs/database');
const config = require('./configs/env');

const app = express();
const PORT = config.port;

// Logger de rotas
app.use((req, res, next) => {
    const start = Date.now();
    const method = req.method;
    const url = req.url;

    res.on('finish', () => {
        const duration = Date.now() - start;
        const status = res.statusCode;
        const coloredStatus = status >= 400 ? `\x1b[31m${status}\x1b[0m` : `\x1b[32m${status}\x1b[0m`;
        console.log(`[${new Date().toLocaleTimeString()}] ${method} ${url} - ${coloredStatus} - ${duration}ms`);
    });

    next();
});

// Configuração do EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);

// Sessão (antes das rotas)
app.use(session);
app.use(flash());   

// Middleware para disponibilizar o usuário em todas as views
app.use((req, res, next) => {
    res.locals.user = req.session?.user || null;
    next();
});

// Middlewares de parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Arquivos estáticos
app.use('/static', express.static(path.join(__dirname, 'public')));
app.use('/css', express.static(path.join(__dirname, 'public/css')));
app.use('/js', express.static(path.join(__dirname, 'public/js')));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Dados locais globais
app.use((req, res, next) => {
    res.locals.year = new Date().getFullYear();
    res.locals.version = '1.0.0';
    res.locals.appName = 'Angomap';
    next();
});

// Injetar banco de dados
app.use((req, res, next) => {
    req.db = database;
    next();
});

// Middleware de layout dinâmico
app.use((req, res, next) => {
    // Se a view já desativou o layout (erros, etc.)
    if (res.locals.noLayout) {
        return next();
    }

    let layout = 'public/layouts/main';

    if (req.path.startsWith('/admin')) {
        layout = 'private/layouts/index';
    } else if (req.path.startsWith('/auth')) {
        layout = 'private/layouts/auth';
    } else if (req.path.startsWith('/api')) {
        res.locals.noLayout = true;
        return next();
    }

    const layoutPath = path.join(__dirname, 'views', `${layout}.ejs`);
    if (fs.existsSync(layoutPath)) {
        app.set('layout', layout);
    } else if (!res.locals.noLayout) {
        app.set('layout', 'public/layouts/main');
    }

    res.locals.currentPath = req.path;
    res.locals.isAdmin = req.path.startsWith('/admin');
    res.locals.isAuth = req.path.startsWith('/auth');

    next();
});

// Rotas
app.use('/', index);
app.use('/auth', auth);
app.use('/admin', admin);
app.use('/api/public/', public_api);
app.use('/api/private/', private_api);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Handlers de erro (sempre por último)
app.use(notFoundHandler);
app.use(errorHandler);

// Iniciar servidor
async function startServer() {
    try {
        if (database.pool && database.pool.config) {
            delete database.pool.config.acquireTimeout;
        }

        const isConnected = await database.testConnection();

        if (!isConnected) {
            console.error('\x1b[31m❌ Erro fatal: Não foi possível conectar ao banco de dados\x1b[0m');
            process.exit(1);
        }

        console.log('\x1b[32m✅ Banco de dados conectado com sucesso\x1b[0m');
        console.log(`\x1b[36m🚀 Servidor: http://localhost:${PORT}\x1b[0m`);
        console.log(`\x1b[33m📋 Logs de rotas ativos - ${new Date().toLocaleTimeString()}\x1b[0m\n`);

        app.listen(PORT, () => {});
    } catch (error) {
        console.error('\x1b[31m❌ Erro:', error.message, '\x1b[0m');
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n\x1b[33m📴 Desligando...\x1b[0m');
    await database.closePool();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n\x1b[33m📴 Desligando...\x1b[0m');
    await database.closePool();
    process.exit(0);
});

startServer();

module.exports = app;