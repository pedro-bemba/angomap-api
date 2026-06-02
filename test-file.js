const fs = require('fs');
const path = require('path');
const { PassThrough } = require('stream');

// ================= CONFIGURAÇÕES =================
const PROJECT_ROOT = __dirname;
const IGNORE_DIRS = ['node_modules', '.git', 'dist', 'build', 'coverage', '.nyc_output', 'logs', 'tmp'];
const IGNORE_FILES = ['test-files.js', 'test-db.js', 'test-file.js']; // scripts de teste
const EXTENSIONS = ['.js', '.mjs', '.cjs'];
const ENTRY_POINTS = ['main.js', 'server.js', 'app.js', 'index.js']; // nomes comuns de entrada

// ================= ESTRUTURAS =================
const stats = {
  total: 0,
  ok: 0,
  error: 0,
  orphan: 0,
  orphanAndError: 0,
  noExportsButUsed: 0
};

const fileMap = new Map(); // path abs -> info
const referenceMap = new Map(); // path abs -> array de quem referencia

// ================= FUNÇÕES AUXILIARES =================
function collectFiles(dir, baseDir = dir) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.includes(entry.name)) continue;
      results = results.concat(collectFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name);
      if (EXTENSIONS.includes(ext) && !IGNORE_FILES.includes(entry.name)) {
        results.push({
          absolute: fullPath,
          relative: path.relative(baseDir, fullPath),
          name: entry.name,
          dir: path.dirname(path.relative(baseDir, fullPath))
        });
      }
    }
  }
  return results;
}

function extractImports(content) {
  const imports = new Set();
  // require(...)
  const requireRegex = /require\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g;
  let match;
  while ((match = requireRegex.exec(content)) !== null) imports.add(match[1]);
  // import ... from '...'
  const importFromRegex = /import\s+.*\s+from\s+['"`]([^'"`]+)['"`]/g;
  while ((match = importFromRegex.exec(content)) !== null) imports.add(match[1]);
  // import('...')
  const dynamicImportRegex = /import\(\s*['"`]([^'"`]+)['"`]\s*\)/g;
  while ((match = dynamicImportRegex.exec(content)) !== null) imports.add(match[1]);
  // export ... from '...'
  const exportFromRegex = /export\s+.*\s+from\s+['"`]([^'"`]+)['"`]/g;
  while ((match = exportFromRegex.exec(content)) !== null) imports.add(match[1]);
  return Array.from(imports);
}

function resolveModulePath(importPath, referencingFileAbs) {
  if (importPath.startsWith('.') || importPath.startsWith('/')) {
    const baseDir = path.dirname(referencingFileAbs);
    let resolved = path.resolve(baseDir, importPath);
    // testar com extensões
    for (const ext of EXTENSIONS) {
      const withExt = resolved + ext;
      if (fs.existsSync(withExt)) return withExt;
    }
    // testar se é diretório com index
    if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
      for (const ext of EXTENSIONS) {
        const indexFile = path.join(resolved, 'index' + ext);
        if (fs.existsSync(indexFile)) return indexFile;
      }
    }
    // fallback: retorna o resolved sem extensão (pode ser um módulo interno do node)
    if (fs.existsSync(resolved)) return resolved;
    return null;
  }
  // módulo de node_modules – ignoramos porque está fora do escopo
  return null;
}

function hasExports(fileAbs) {
  try {
    const mod = require(fileAbs);
    return Object.keys(mod).length > 0;
  } catch {
    return false;
  }
}

function isLikelyEntryPoint(fileInfo) {
  // Verifica se o nome do arquivo está na lista de entry points
  if (ENTRY_POINTS.includes(fileInfo.name)) return true;
  // Verifica se o arquivo está na raiz do projeto e é executável diretamente
  const relativeDir = path.dirname(fileInfo.relative);
  if (relativeDir === '.' && (fileInfo.name === 'main.js' || fileInfo.name === 'server.js' || fileInfo.name === 'app.js')) return true;
  // Verifica se o arquivo contém uma chamada a app.listen() ou server.listen()
  try {
    const content = fs.readFileSync(fileInfo.absolute, 'utf8');
    if (/\.listen\s*\(/.test(content)) return true;
  } catch {}
  return false;
}

function tryLoadModule(fileAbs) {
  try {
    // Limpa o cache para evitar efeitos colaterais
    delete require.cache[require.resolve(fileAbs)];
    const moduleExports = require(fileAbs);
    return { success: true, exports: moduleExports };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ================= FUNÇÃO PRINCIPAL =================
async function main() {
  console.log('\n🔍 ========================================');
  console.log('🔍 VERIFICAÇÃO COMPLETA DOS ARQUIVOS DO SISTEMA');
  console.log('========================================\n');

  // 1. Coletar arquivos
  console.log('📂 Coletando arquivos...');
  const files = collectFiles(PROJECT_ROOT);
  stats.total = files.length;
  console.log(`   ✅ ${stats.total} arquivos encontrados.\n`);

  // 2. Inicializar mapa de arquivos
  for (const file of files) {
    fileMap.set(file.absolute, {
      ...file,
      imports: [],
      referencedBy: [],
      loadSuccess: null,
      loadError: null,
      hasExports: false,
      isEntryPoint: false
    });
  }

  // 3. Extrair imports e construir referências
  console.log('🔎 Analisando referências entre arquivos...');
  for (const file of files) {
    const content = fs.readFileSync(file.absolute, 'utf8');
    const imports = extractImports(content);
    const fileInfo = fileMap.get(file.absolute);
    fileInfo.imports = imports;

    for (const imp of imports) {
      const resolved = resolveModulePath(imp, file.absolute);
      if (resolved && fileMap.has(resolved)) {
        if (!referenceMap.has(resolved)) referenceMap.set(resolved, []);
        referenceMap.get(resolved).push(file.relative);
      }
    }
  }

  // Transferir referências para fileMap
  for (const [absPath, refs] of referenceMap.entries()) {
    const info = fileMap.get(absPath);
    if (info) info.referencedBy = refs;
  }

  // 4. Detectar pontos de entrada
  console.log('🚪 Identificando pontos de entrada...');
  for (const file of files) {
    const info = fileMap.get(file.absolute);
    info.isEntryPoint = isLikelyEntryPoint(info);
    if (info.isEntryPoint) {
      console.log(`   🚪 ${info.relative} (ponto de entrada)`);
    }
  }
  console.log('');

  // 5. Testar carregamento
  console.log('⚙️  Testando carregamento de módulos...\n');
  for (const file of files) {
    const result = tryLoadModule(file.absolute);
    const info = fileMap.get(file.absolute);
    info.loadSuccess = result.success;
    info.loadError = result.error;

    if (result.success) {
      stats.ok++;
      // Verificar exports (ignorar entry points, pois podem não exportar nada)
      if (!info.isEntryPoint) {
        info.hasExports = hasExports(file.absolute);
        if (!info.hasExports) stats.noExportsButUsed++;
      } else {
        info.hasExports = false; // entry points normalmente não exportam
      }
    } else {
      stats.error++;
    }

    // Verificar órfão
    const referencedCount = info.referencedBy.length;
    if (referencedCount === 0 && !info.isEntryPoint) {
      stats.orphan++;
      if (!result.success) stats.orphanAndError++;
    }
  }

  // 6. Relatórios
  console.log('\n📊 ========== RELATÓRIO FINAL ==========\n');

  // ❌ Arquivos com erro
  console.log('❌ ARQUIVOS COM ERRO DE CARREGAMENTO:');
  const errorFiles = files.filter(f => !fileMap.get(f.absolute).loadSuccess);
  if (errorFiles.length === 0) {
    console.log('   ✅ Nenhum arquivo com erro.');
  } else {
    for (const file of errorFiles) {
      const info = fileMap.get(file.absolute);
      console.log(`   - ${file.relative}`);
      console.log(`     ⚠️  Erro: ${info.loadError}`);
    }
  }

  // 👻 Arquivos órfãos (não referenciados e não são entry points)
  console.log('\n👻 ARQUIVOS ÓRFÃOS (não referenciados por nenhum outro):');
  const orphanFiles = files.filter(f => {
    const info = fileMap.get(f.absolute);
    return info.referencedBy.length === 0 && !info.isEntryPoint;
  });
  if (orphanFiles.length === 0) {
    console.log('   ✅ Nenhum arquivo órfão.');
  } else {
    for (const file of orphanFiles) {
      console.log(`   - ${file.relative}`);
    }
  }

  // 💀 Órfãos com erro
  console.log('\n💀 ARQUIVOS ÓRFÃOS COM ERRO (possivelmente inúteis):');
  const deadFiles = orphanFiles.filter(f => !fileMap.get(f.absolute).loadSuccess);
  if (deadFiles.length === 0) {
    console.log('   ✅ Nenhum arquivo nessa categoria.');
  } else {
    for (const file of deadFiles) {
      console.log(`   - ${file.relative}`);
    }
  }

  // 📦 Arquivos que não exportam nada (exceto entry points)
  console.log('\n📦 ARQUIVOS QUE NÃO EXPORTAM NADA (scripts de execução ou vazios):');
  const noExportFiles = files.filter(f => {
    const info = fileMap.get(f.absolute);
    return info.loadSuccess && !info.hasExports && !info.isEntryPoint;
  });
  if (noExportFiles.length === 0) {
    console.log('   ✅ Todos os arquivos exportam conteúdo (ou são pontos de entrada).');
  } else {
    for (const file of noExportFiles) {
      console.log(`   - ${file.relative}`);
    }
  }

  // 📊 Estatísticas
  console.log('\n📈 ========== ESTATÍSTICAS ==========');
  console.log(`   Total de arquivos:            ${stats.total}`);
  console.log(`   Carregados com sucesso:       ${stats.ok}`);
  console.log(`   Com erro de carregamento:     ${stats.error}`);
  console.log(`   Arquivos órfãos:              ${stats.orphan}`);
  console.log(`   Órfãos com erro:              ${stats.orphanAndError}`);
  console.log(`   Sem exports mas usados:       ${stats.noExportsButUsed}`);

  console.log('\n✅ Verificação concluída.\n');
  process.exit(0);
}

// Executar com tratamento de exceções
main().catch(err => {
  console.error('❌ Erro fatal durante a verificação:', err);
  process.exit(1);
});