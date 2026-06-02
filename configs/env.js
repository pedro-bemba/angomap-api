// env.js - Configuração centralizada e validação de variáveis
const dotenv = require('dotenv');

// Carregar variáveis de ambiente
dotenv.config();

// Validar variáveis obrigatórias
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
    throw new Error(`❌ Variáveis de ambiente obrigatórias faltando: ${missingEnvVars.join(', ')}`);
}

// Configuração otimizada com valores padrão
const config = {
    // Servidor
    port: parseInt(process.env.PORT, 10),
    nodeEnv: process.env.NODE_ENV,
    isProduction: process.env.NODE_ENV,
    isDevelopment: process.env.NODE_ENV,
    
    // Banco de Dados
    db: {
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT, 10),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        
        // Pool de conexões (otimizado)
        connectionLimit: parseInt(process.env.DB_POOL_MAX, 10),
        waitForConnections: true,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 0,
        
        // Timeouts
        connectTimeout: parseInt(process.env.DB_CONNECT_TIMEOUT, 10),
        acquireTimeout: parseInt(process.env.DB_ACQUIRE_TIMEOUT, 10),
        
        // Strings de conexão (formatos diferentes para diferentes situações)
        getConnectionString() {
            return `mysql://${this.user}:${this.password}@${this.host}:${this.port}/${this.database}`;
        },
        
        getConnectionStringWithPool() {
            return `${this.getConnectionString()}?connectionLimit=${this.connectionLimit}&connectTimeout=${this.connectTimeout}`;
        }
    }
};

module.exports = config;
