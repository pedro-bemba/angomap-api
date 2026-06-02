// database.js - Gerenciamento otimizado do pool MySQL
const mysql = require('mysql2/promise'); // Usando versão promise para async/await
const config = require('./env');

class Database {
    constructor() {
        this.pool = null;
        this.connection = null;
    }

    // Criar pool de conexões (recomendado para produção)
    createPool() {
        if (!this.pool) {
            this.pool = mysql.createPool({
                host: config.db.host,
                port: config.db.port,
                user: config.db.user,
                password: config.db.password,
                database: config.db.database,
                waitForConnections: config.db.waitForConnections,
                connectionLimit: config.db.connectionLimit,
                queueLimit: config.db.queueLimit,
                enableKeepAlive: config.db.enableKeepAlive,
                keepAliveInitialDelay: config.db.keepAliveInitialDelay,
                connectTimeout: config.db.connectTimeout,
                acquireTimeout: config.db.acquireTimeout
            });

            // Eventos do pool para monitoramento
            if (config.isDevelopment) {
                this.pool.on('acquire', (connection) => {});
                this.pool.on('release', (connection) => {});
                this.pool.on('enqueue', () => {});
            }
        }
        return this.pool;
    }

    // Criar conexão simples (para scripts simples)
    async createConnection() {
        if (!this.connection) {
            this.connection = await mysql.createConnection({
                host: config.db.host,
                port: config.db.port,
                user: config.db.user,
                password: config.db.password,
                database: config.db.database,
                connectTimeout: config.db.connectTimeout
            });
            
            if (config.isDevelopment) {
                console.log('✅ Conexão direta estabelecida');
            }
        }
        return this.connection;
    }

    // Obter pool (método principal)
    getPool() {
        if (!this.pool) {
            return this.createPool();
        }
        return this.pool;
    }

    // Query com pool (recomendado)
    async query(sql, params = []) {
        const pool = this.getPool();
        try {
            const [rows] = await pool.execute(sql, params);
            return rows;
        } catch (error) {
            console.error('❌ Erro na query:', error.message);
            throw error;
        }
    }

    // Transaction (para operações que precisam de consistência)
    async transaction(callback) {
        const pool = this.getPool();
        const connection = await pool.getConnection();
        
        try {
            await connection.beginTransaction();
            const result = await callback(connection);
            await connection.commit();
            return result;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    // Testar conexão
    async testConnection() {
        try {
            const pool = this.getPool();
            const connection = await pool.getConnection();
            const [result] = await connection.query('SELECT 1 as test, DATABASE() as database, NOW() as time');
            connection.release();
            
            return true;
        } catch (error) {
            console.error('❌ Falha na conexão:', error.message);
            return false;
        }
    }

    // Fechar pool (usar ao desligar a aplicação)
    async closePool() {
        if (this.pool) {
            await this.pool.end();
            console.log('🔒 Pool de conexões fechado');
            this.pool = null;
        }
        
        if (this.connection) {
            await this.connection.end();
            console.log('🔒 Conexão direta fechada');
            this.connection = null;
        }
    }

    // Estatísticas do pool
    getPoolStats() {
        if (this.pool) {
            return {
                totalConnections: this.pool._allConnections?.length || 0,
                freeConnections: this.pool._freeConnections?.length || 0,
                queueLength: this.pool._connectionQueue?.length || 0
            };
        }
        return null;
    }
}

// Exportar instância única (Singleton)
const database = new Database();

module.exports = database;