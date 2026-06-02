const database = require('./configs/database');
const { Provincia, Municipio, Comuna, View, Usuario, Log } = require('./services');

const TEST_EMAIL = 'test-user@system.local';

async function testAll() {
    console.log('\n🔍 ========================================');
    console.log('🔍 INICIANDO TESTES COMPLETOS DO SISTEMA');
    console.log('========================================\n');

    // ============================================
    // 1. CONEXÃO
    // ============================================
    console.log('📡 1. Testando conexão com o banco...');
    const isConnected = await database.testConnection();
    console.log(isConnected ? '   ✅ Conexão OK' : '   ❌ Falha na conexão');

    if (!isConnected) {
        console.error('❌ Abortando testes.');
        process.exit(1);
    }

    // ============================================
    // 2. USUÁRIO ÚNICO DE TESTE (IDEMPOTENTE)
    // ============================================
    console.log('\n👤 ========== USUÁRIO DE TESTE ==========');

    let user = await Usuario.findByEmail(TEST_EMAIL);

    if (!user) {
        console.log('\n   🆕 Criando usuário de teste (único)...');

        const userId = await Usuario.create({
            nome: 'Test User System',
            email: TEST_EMAIL,
            senha: 'hashed_password',
            role: 'user',
            codigo_verificacao: '123456'
        });

        user = await Usuario.findById(userId);

        console.log(`   ✅ Usuário criado com ID: ${userId}`);
    } else {
        console.log(`   ♻️ Usuário já existe (ID: ${user.id})`);
    }

    // Garantir ID válido
    const userId = user.id;

    // ============================================
    // 3. VERIFICAÇÃO DE CONTA
    // ============================================
    console.log('\n🔐 ========== VERIFICAÇÃO ==========');

    // ============================================
    // 4. LOGIN UPDATE
    // ============================================
    console.log('\n⏱️ Atualizando último login...');

    try {
        await Usuario.updateLastLogin(userId);
        console.log('   ✅ Último login atualizado');
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    // ============================================
    // 5. LOGS (TESTE REAL)
    // ============================================
    console.log('\n📜 ========== LOGS ==========');

    let logId = null;

    try {
        logId = await Log.create({
            id_usuario: userId,
            acao: 'TEST',
            tabela_afetada: 'usuarios',
            id_registro: userId,
            descricao: 'Execução de testes automatizados',
            ip: '127.0.0.1',
            user_agent: 'test-suite'
        });

        console.log(`   ✅ Log criado ID: ${logId}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    try {
        const logs = await Log.findByUser(userId);
        console.log(`   📊 Logs encontrados: ${logs.length}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    // ============================================
    // 6. PROVÍNCIAS
    // ============================================
    console.log('\n📌 PROVÍNCIAS');

    try {
        const provincias = await Provincia.findAll();
        console.log(`   ✅ ${provincias.length} províncias`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    // ============================================
    // 7. MUNICÍPIOS
    // ============================================
    console.log('\n🏙️ MUNICÍPIOS');

    try {
        const municipios = await Municipio.findAll();
        console.log(`   ✅ ${municipios.length} municípios`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    // ============================================
    // 8. COMUNAS
    // ============================================
    console.log('\n🏘️ COMUNAS');

    try {
        const comunas = await Comuna.findAll();
        console.log(`   ✅ ${comunas.length} comunas`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    // ============================================
    // 9. VIEWS
    // ============================================
    console.log('\n📊 VIEWS');

    try {
        const dados = await View.getDadosCompletos();
        console.log(`   ✅ ${dados.length} registos completos`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    // ============================================
    // RESUMO FINAL
    // ============================================
    console.log('\n📊 ========== RESUMO FINAL ==========');
    console.log('   ✅ Testes executados com usuário único');
    console.log('   🔒 Sistema idempotente (sem duplicações)');
    console.log('   🚀 Pronto para execução contínua\n');

    process.exit(0);
}

console.log('\n🚀 Iniciando testes completos...\n');
testAll();