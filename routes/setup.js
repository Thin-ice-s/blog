const mysql = require('mysql2/promise');
const { initDatabase, seedDatabase } = require('../db/init');
const { createPoolFromConfig, ensureDatabaseExistsFromConfig } = require('../config/db');
const {
  loadDatabaseConfig,
  saveDatabaseConfig,
  normalizeDatabaseConfig
} = require('../config/database');

function buildDbConfigFromBody(body = {}, fallback = process.env) {
  const source = body && typeof body === 'object'
    ? (body.config && typeof body.config === 'object' ? body.config : body)
    : {};

  return normalizeDatabaseConfig(source, fallback);
}

function createSetupHelpers(helpers = {}) {
  return {
    setDbReady: typeof helpers.setDbReady === 'function' ? helpers.setDbReady : () => {},
    getDbReady: typeof helpers.getDbReady === 'function' ? helpers.getDbReady : () => false
  };
}

async function testMysqlConnection(config) {
  const connection = await mysql.createConnection({
    host: config.host,
    user: config.user,
    password: config.password,
    port: config.port,
    multipleStatements: false
  });

  try {
    await connection.query('SELECT 1 AS ok');
    const [rows] = await connection.query('SHOW DATABASES LIKE ?', [config.database]);
    return {
      serverOk: true,
      databaseExists: Array.isArray(rows) && rows.length > 0
    };
  } finally {
    await connection.end();
  }
}

function registerSetupRoutes(app, pool, helpers = {}) {
  const setupHelpers = createSetupHelpers(helpers);

  app.get('/setup/database', (req, res) => {
    return res.render('database-setup', {
      title: '数据库初始化面板'
    });
  });

  app.get('/api/setup/database', (req, res) => {
    try {
      const config = loadDatabaseConfig(process.env);
      return res.json({
        success: true,
        ready: setupHelpers.getDbReady(),
        config
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: err.message || '读取数据库配置失败'
      });
    }
  });

  app.post('/api/setup/database/save', async (req, res) => {
    try {
      const config = buildDbConfigFromBody(req.body || {}, process.env);
      const saved = saveDatabaseConfig(config, process.env);
      process.env.DB_HOST = saved.host;
      process.env.DB_USER = saved.user;
      process.env.DB_PASSWORD = saved.password;
      process.env.DB_NAME = saved.database;
      process.env.DB_PORT = String(saved.port);
      return res.json({
        success: true,
        message: '数据库配置已保存',
        config: saved
      });
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: err.message || '保存数据库配置失败'
      });
    }
  });

  app.post('/api/setup/database/test', async (req, res) => {
    try {
      const config = buildDbConfigFromBody(req.body || {}, process.env);
      const result = await testMysqlConnection(config);
      return res.json({
        success: true,
        message: result.databaseExists
          ? 'MySQL 连接成功，数据库已存在'
          : 'MySQL 连接成功，但数据库尚未创建，可以直接初始化',
        config,
        ...result
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: err.message || '测试连接失败'
      });
    }
  });

  app.post('/api/setup/database/init', async (req, res) => {
    let connection;
    try {
      const config = buildDbConfigFromBody(req.body || {}, process.env);
      const saved = saveDatabaseConfig(config, process.env);
      process.env.DB_HOST = saved.host;
      process.env.DB_USER = saved.user;
      process.env.DB_PASSWORD = saved.password;
      process.env.DB_NAME = saved.database;
      process.env.DB_PORT = String(saved.port);

      await ensureDatabaseExistsFromConfig(saved);
      const tempPool = await createPoolFromConfig(saved);
      connection = await tempPool.getConnection();

      try {
        const initOk = await initDatabase(tempPool);
        if (!initOk) {
          throw new Error('数据库初始化返回失败');
        }
        await seedDatabase(tempPool);
      } finally {
        connection.release();
        await tempPool.end();
      }

      let runtimePoolReady = false;
      try {
        const [rows] = await pool.query('SELECT 1 AS ok');
        runtimePoolReady = Array.isArray(rows) || Boolean(rows);
      } catch (runtimeErr) {
        runtimePoolReady = false;
      }

      setupHelpers.setDbReady(runtimePoolReady);

      return res.json({
        success: true,
        message: runtimePoolReady
          ? '数据库已初始化完成，当前运行中的服务已经可用'
          : '数据库已初始化完成，但当前运行中的连接池尚未切换，请重启服务后生效',
        ready: runtimePoolReady,
        config: saved
      });
    } catch (err) {
      if (connection) {
        try {
          connection.release();
        } catch (_) {}
      }
      return res.status(500).json({
        success: false,
        message: err.message || '初始化数据库失败'
      });
    }
  });
}

module.exports = registerSetupRoutes;
