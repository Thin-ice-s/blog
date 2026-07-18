require('dotenv').config();

const { createPoolFromEnv, ensureDatabaseExistsFromEnv } = require('../config/db');
const { loadDatabaseConfig } = require('../config/database');
const { initDatabase, seedDatabase } = require('../db/init');

async function main() {
  const dbConfig = loadDatabaseConfig(process.env);
  console.log('[DB] 开始检查数据库配置...');
  console.log('[DB] DB_HOST =', dbConfig.host);
  console.log('[DB] DB_USER =', dbConfig.user);
  console.log('[DB] DB_NAME =', dbConfig.database);

  await ensureDatabaseExistsFromEnv(process.env);
  console.log('[DB] 数据库已存在或已创建');

  const pool = await createPoolFromEnv(process.env);
  const conn = await pool.getConnection();

  try {
    console.log('[DB] 开始初始化表结构和索引...');
    const ok = await initDatabase(pool);
    if (!ok) {
      throw new Error('initDatabase 返回失败');
    }

    console.log('[DB] 开始写入默认数据...');
    await seedDatabase(pool);
    console.log('[DB] 初始化完成');
  } finally {
    conn.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[DB] 初始化失败:', err.message);
  console.error(err);
  process.exit(1);
});
