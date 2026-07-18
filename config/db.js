const mysql = require('mysql2/promise');
const { loadDatabaseConfig, normalizeDatabaseConfig } = require('./database');

function normalizeDatabaseName(source = process.env) {
  return normalizeDatabaseConfig(source).database;
}

function getBaseConnectionOptions(source = process.env) {
  const normalized = normalizeDatabaseConfig(source);
  return {
    host: normalized.host,
    user: normalized.user,
    password: normalized.password,
    port: normalized.port
  };
}

async function ensureDatabaseExistsFromConfig(source = process.env) {
  const { host, user, password, port } = getBaseConnectionOptions(source);
  const database = normalizeDatabaseName(source);
  const connection = await mysql.createConnection({
    host,
    user,
    password,
    port,
    multipleStatements: false
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database.replace(/`/g, '``')}\`
       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await connection.end();
  }
}

async function ensureDatabaseExistsFromEnv(env = process.env) {
  return ensureDatabaseExistsFromConfig(loadDatabaseConfig(env));
}

function createPoolFromConfig(source = process.env) {
  const { host, user, password, port } = getBaseConnectionOptions(source);
  const database = normalizeDatabaseName(source);
  return mysql.createPool({
    host,
    user,
    password,
    port,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
}

function createPoolFromEnv(env = process.env) {
  return createPoolFromConfig(loadDatabaseConfig(env));
}

module.exports = {
  createPoolFromEnv,
  createPoolFromConfig,
  ensureDatabaseExistsFromConfig,
  ensureDatabaseExistsFromEnv,
  normalizeDatabaseName,
  getBaseConnectionOptions
};
