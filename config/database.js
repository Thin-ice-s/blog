const fs = require('fs');
const path = require('path');

const DATABASE_CONFIG_FILE = path.join(__dirname, 'database.json');

function createPartialDatabaseConfig(input = {}, env = process.env) {
  const source = input && typeof input === 'object' ? input : {};
  const fallback = env && typeof env === 'object' ? env : {};
  const host = String(source.host || source.DB_HOST || fallback.DB_HOST || 'localhost').trim() || 'localhost';
  const user = String(source.user || source.DB_USER || fallback.DB_USER || 'root').trim() || 'root';
  const password = String(source.password || source.DB_PASSWORD || fallback.DB_PASSWORD || '').trim();
  const database = String(source.database || source.DB_NAME || fallback.DB_NAME || '').trim();
  const port = Number.parseInt(String(source.port || source.DB_PORT || fallback.DB_PORT || '3306'), 10);

  return {
    host,
    user,
    password,
    database,
    port: Number.isFinite(port) && port > 0 ? port : 3306
  };
}

function normalizeDatabaseConfig(input = {}, env = process.env) {
  const normalized = createPartialDatabaseConfig(input, env);

  if (!normalized.database) {
    throw new Error('缺少数据库名：请先填写 DB_NAME 或 database');
  }

  return normalized;
}

function loadDatabaseConfig(env = process.env) {
  let parsedConfig = null;
  try {
    if (fs.existsSync(DATABASE_CONFIG_FILE)) {
      const raw = fs.readFileSync(DATABASE_CONFIG_FILE, 'utf8');
      parsedConfig = JSON.parse(raw);
      return normalizeDatabaseConfig(parsedConfig, env);
    }
  } catch (err) {
    // 读取失败时回退到环境变量，不阻塞启动和面板访问
  }

  return createPartialDatabaseConfig(parsedConfig || {}, env);
}

function saveDatabaseConfig(config, env = process.env) {
  const normalized = normalizeDatabaseConfig(config, env);
  fs.writeFileSync(
    DATABASE_CONFIG_FILE,
    JSON.stringify(normalized, null, 2),
    'utf8'
  );
  return normalized;
}

module.exports = {
  DATABASE_CONFIG_FILE,
  normalizeDatabaseConfig,
  loadDatabaseConfig,
  saveDatabaseConfig
};
