#!/usr/bin/env node
'use strict';

/**
 * One-click starter for Windows/macOS/Linux.
 * Avoids Windows Node20+ spawn EINVAL on .cmd by using cmd.exe /c or execSync.
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn, execSync, execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
process.chdir(ROOT);

const isWin = process.platform === 'win32';
const DEFAULT_PORT = 3000;

function log(msg) { console.log(String(msg)); }
function ok(msg) { log('[OK] ' + msg); }
function info(msg) { log('[..] ' + msg); }
function warn(msg) { log('[!!] ' + msg); }
function fail(msg) { log('[XX] ' + msg); }
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function runShell(command, opts = {}) {
  try {
    const out = execSync(command, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: opts.inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
      env: process.env,
      shell: true
    });
    return { ok: true, out: out == null ? '' : String(out) };
  } catch (err) {
    return {
      ok: false,
      out: String((err && err.stdout) || ''),
      err: String((err && err.stderr) || (err && err.message) || ''),
      code: err && err.status
    };
  }
}

function hasExpress() {
  try {
    return fs.existsSync(path.join(ROOT, 'node_modules', 'express', 'package.json'));
  } catch (_) {
    return false;
  }
}

function runNpmInstall() {
  // Windows Node 20+/22+/26: spawn('npm.cmd', {shell:false}) => EINVAL
  // Use shell exec which is reliable for npm.cmd on Windows.
  info('Running: npm install --no-fund --no-audit');
  if (isWin) {
    const r = runShell('npm.cmd install --no-fund --no-audit', { inherit: true });
    if (r.ok || hasExpress()) return 0;
    const r2 = runShell('npm install --no-fund --no-audit', { inherit: true });
    return (r2.ok || hasExpress()) ? 0 : (r2.code || 1);
  }
  const r = runShell('npm install --no-fund --no-audit', { inherit: true });
  return (r.ok || hasExpress()) ? 0 : (r.code || 1);
}

function parseEnvFile(filePath) {
  const result = {};
  if (!fs.existsSync(filePath)) return result;
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

function writeEnvFile(filePath, data) {
  const order = [
    'DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'DB_PORT',
    'PORT', 'NODE_ENV', 'SESSION_SECRET',
    'DEFAULT_ADMIN_PASSWORD', 'DEFAULT_ADMIN_SECURITY_ANSWER',
    'ADMIN_USERNAME', 'ADMIN_EMAIL', 'ADMIN_NICKNAME',
    'ADMIN_PASSWORD', 'ADMIN_SECURITY_QUESTION', 'ADMIN_SECURITY_ANSWER'
  ];
  const keys = [
    ...order.filter((k) => data[k] != null),
    ...Object.keys(data).filter((k) => !order.includes(k))
  ];
  const lines = ['# auto-managed by one-click starter', ''];
  for (const key of keys) {
    lines.push(key + '=' + (data[key] == null ? '' : String(data[key])));
  }
  fs.writeFileSync(filePath, lines.join('\n') + '\n', 'utf8');
}

function ensureEnv() {
  const envPath = path.join(ROOT, '.env');
  const examplePath = path.join(ROOT, '.env.example');
  if (!fs.existsSync(envPath)) {
    if (fs.existsSync(examplePath)) {
      fs.copyFileSync(examplePath, envPath);
      ok('Created .env from .env.example');
    } else {
      writeEnvFile(envPath, {
        DB_HOST: '127.0.0.1',
        DB_USER: 'root',
        DB_PASSWORD: '',
        DB_NAME: 'forum',
        DB_PORT: '3306',
        PORT: String(DEFAULT_PORT),
        NODE_ENV: 'development',
        SESSION_SECRET: 'forum-secret-key-' + Date.now(),
        DEFAULT_ADMIN_PASSWORD: 'admin123',
        DEFAULT_ADMIN_SECURITY_ANSWER: 'admin123'
      });
      ok('Created default .env');
    }
  } else {
    ok('Found .env');
  }

  const env = parseEnvFile(envPath);
  const placeholders = new Set(['your_mysql_password', 'password', 'changeme', 'your_admin_password_here']);
  if (!env.DB_HOST) env.DB_HOST = '127.0.0.1';
  if (!env.DB_USER) env.DB_USER = 'root';
  if (!env.DB_NAME) env.DB_NAME = 'forum';
  if (!env.DB_PORT) env.DB_PORT = '3306';
  if (!env.PORT) env.PORT = String(DEFAULT_PORT);
  if (!env.NODE_ENV) env.NODE_ENV = 'development';
  if (!env.SESSION_SECRET) env.SESSION_SECRET = 'forum-secret-key-' + Date.now();
  if (placeholders.has(String(env.DB_PASSWORD || '').trim())) env.DB_PASSWORD = '';
  writeEnvFile(envPath, env);

  for (const [k, v] of Object.entries(env)) process.env[k] = v == null ? '' : String(v);
  try { require('dotenv').config({ path: envPath, override: true }); } catch (_) {}
  for (const [k, v] of Object.entries(env)) process.env[k] = v == null ? '' : String(v);
  return env;
}

async function ensureDependencies() {
  if (hasExpress()) {
    ok('Dependencies installed');
    return true;
  }
  info('Installing dependencies (npm install)...');
  try {
    const code = runNpmInstall();
    if (!hasExpress()) {
      fail('npm install finished but express is still missing (code=' + code + ')');
      return false;
    }
    ok('Dependencies installed');
    return true;
  } catch (err) {
    fail('npm install error: ' + (err && err.message ? err.message : err));
    // Last resort: tell user to run npm install manually, but continue if somehow present
    if (hasExpress()) {
      warn('Continuing because node_modules/express exists');
      return true;
    }
    return false;
  }
}

function listListeningPids(port) {
  const pids = new Set();
  if (isWin) {
    const r = runShell('netstat -ano');
    const text = (r.out || '') + '\n' + (r.err || '');
    for (const line of text.split(/\r?\n/)) {
      if (!/LISTENING/i.test(line)) continue;
      if (!line.includes(':' + port)) continue;
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (/^\d+$/.test(pid) && pid !== '0') pids.add(pid);
    }
  } else {
    const r = runShell('ss -tlnp 2>/dev/null; netstat -tlnp 2>/dev/null');
    for (const m of String(r.out || '').matchAll(/pid=(\d+)/g)) pids.add(m[1]);
  }
  return [...pids];
}

async function freePort(port) {
  let pids = listListeningPids(port);
  if (!pids.length) {
    ok('Port ' + port + ' is free');
    return true;
  }
  warn('Port ' + port + ' in use by PID ' + pids.join(', ') + ', killing...');
  for (let round = 0; round < 3 && pids.length; round++) {
    for (const pid of pids) {
      try {
        if (isWin) runShell('taskkill /PID ' + pid + ' /F');
        else process.kill(Number(pid), round === 0 ? 'SIGTERM' : 'SIGKILL');
      } catch (_) {}
    }
    await sleep(700);
    pids = listListeningPids(port);
  }
  if (pids.length) {
    fail('Cannot free port ' + port);
    return false;
  }
  ok('Port ' + port + ' freed');
  return true;
}

function tryStartMysqlService() {
  if (!isWin) {
    runShell('sudo service mysql start 2>/dev/null || sudo service mariadb start 2>/dev/null || true');
    return false;
  }
  info('Trying to start MySQL/MariaDB Windows service...');
  const candidates = new Set([
    'MySQL', 'MySQL80', 'MySQL57', 'MySQL84', 'MySQL9',
    'MariaDB', 'MariaDB10', 'mariadb', 'mysql', 'MYSQL80'
  ]);
  const svc = runShell('sc query type= service state= all');
  const text = (svc.out || '') + '\n' + (svc.err || '');
  for (const m of text.matchAll(/SERVICE_NAME:\s*(\S+)/g)) {
    if (/mysql|mariadb/i.test(m[1])) candidates.add(m[1]);
  }
  for (const name of candidates) {
    const r = runShell('net start "' + name + '"');
    const msg = (r.out || '') + (r.err || '');
    if (r.ok || /already been started|already running|已经启动|服务已经启动/i.test(msg)) {
      ok('Service running: ' + name);
      return true;
    }
  }
  const winPaths = [
    'C:\\xampp\\mysql_start.bat',
    'D:\\xampp\\mysql_start.bat',
    'C:\\xampp\\mysql\\bin\\mysqld.exe',
    'C:\\phpstudy_pro\\COM\\startmysql.bat'
  ];
  for (const pth of winPaths) {
    if (!fs.existsSync(pth)) continue;
    info('Found ' + pth + ', launching...');
    try {
      if (pth.endsWith('.exe')) {
        spawn(pth, [], { detached: true, stdio: 'ignore', windowsHide: true, shell: false }).unref();
      } else {
        spawn('cmd.exe', ['/c', pth], { detached: true, stdio: 'ignore', windowsHide: true, shell: false }).unref();
      }
      return true;
    } catch (_) {}
  }
  warn('Could not auto-start MySQL service');
  return false;
}

function passwordCandidates(env) {
  const list = [];
  const push = (p) => {
    const v = p == null ? '' : String(p);
    if (!list.includes(v)) list.push(v);
  };
  push(env.DB_PASSWORD || '');
  try {
    const dbJson = path.join(ROOT, 'config', 'database.json');
    if (fs.existsSync(dbJson)) {
      const j = JSON.parse(fs.readFileSync(dbJson, 'utf8').replace(/^\uFEFF/, ''));
      if (j && j.password != null) push(j.password);
    }
  } catch (_) {}
  ['', '123456', 'root', 'root123', 'admin', 'admin123', 'mysql', '000000', '111111', 'password'].forEach(push);
  return list;
}

async function tryMysqlConnect(opts) {
  const mysql = require('mysql2/promise');
  let conn;
  try {
    conn = await mysql.createConnection({
      host: opts.host,
      user: opts.user,
      password: opts.password,
      port: Number(opts.port) || 3306,
      connectTimeout: 4000
    });
    if (opts.database) {
      const safe = String(opts.database).replace(/`/g, '``');
      await conn.query('CREATE DATABASE IF NOT EXISTS `' + safe + '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
      await conn.query('USE `' + safe + '`');
    }
    await conn.query('SELECT 1 AS ok');
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err && err.message, code: err && err.code };
  } finally {
    if (conn) {
      try { await conn.end(); } catch (_) {}
    }
  }
}

async function ensureDatabase(env) {
  info('Checking MySQL...');
  tryStartMysqlService();
  await sleep(1200);

  const host = env.DB_HOST || '127.0.0.1';
  const user = env.DB_USER || 'root';
  const port = env.DB_PORT || '3306';
  const database = env.DB_NAME || 'forum';
  const candidates = passwordCandidates(env);
  let lastErr = null;

  for (const password of candidates) {
    const label = password ? ('password len=' + password.length) : 'empty password';
    info('Connect ' + user + '@' + host + ':' + port + '/' + database + ' (' + label + ')');
    const r = await tryMysqlConnect({
      host: host, user: user, password: password, port: port, database: database
    });
    if (!r.ok) {
      lastErr = r;
      continue;
    }

    ok('MySQL connected (' + label + ')');
    const envPath = path.join(ROOT, '.env');
    const next = parseEnvFile(envPath);
    next.DB_HOST = host;
    next.DB_USER = user;
    next.DB_PASSWORD = password;
    next.DB_NAME = database;
    next.DB_PORT = String(port);
    writeEnvFile(envPath, next);
    process.env.DB_HOST = host;
    process.env.DB_USER = user;
    process.env.DB_PASSWORD = password;
    process.env.DB_NAME = database;
    process.env.DB_PORT = String(port);

    try {
      const { saveDatabaseConfig } = require(path.join(ROOT, 'config', 'database.js'));
      saveDatabaseConfig({
        host: host, user: user, password: password,
        database: database, port: Number(port) || 3306
      });
      ok('Synced config/database.json');
    } catch (e) {
      warn('database.json sync failed: ' + (e && e.message));
    }

    try {
      const { createPoolFromEnv } = require(path.join(ROOT, 'config', 'db.js'));
      const { initDatabase, seedDatabase } = require(path.join(ROOT, 'db', 'init.js'));
      const pool = createPoolFromEnv(process.env);
      info('Running DB init/migrate/seed...');
      const initOk = await initDatabase(pool);
      if (initOk) {
        await seedDatabase(pool);
        ok('Database initialized');
      } else {
        warn('initDatabase returned false');
      }
      await pool.end();
    } catch (e) {
      warn('DB init error: ' + (e && e.message));
    }
    return true;
  }

  fail('MySQL connect failed: ' + ((lastErr && lastErr.message) || 'unknown'));
  warn('Edit .env DB_PASSWORD if needed. Server will still start; open /setup/database');
  return false;
}

function openBrowser(url) {
  try {
    if (isWin) {
      // `start` is a cmd builtin; empty title arg required when URL is quoted
      runShell('start "" "' + url + '"');
    } else if (process.platform === 'darwin') {
      runShell('open "' + url + '"');
    } else {
      runShell('xdg-open "' + url + '"');
    }
    ok('Opening browser: ' + url);
  } catch (_) {
    warn('Open browser failed, visit ' + url + ' manually');
  }
}

function waitForHttp(url, timeoutMs) {
  const start = Date.now();
  return new Promise((resolve) => {
    const attempt = () => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve(true);
      });
      req.on('error', async () => {
        if (Date.now() - start > timeoutMs) return resolve(false);
        await sleep(600);
        attempt();
      });
      req.setTimeout(2000, () => req.destroy());
    };
    attempt();
  });
}

async function startServerInProcess() {
  const port = Number(process.env.PORT || DEFAULT_PORT);
  process.env.PORT = String(port);
  info('Starting forum server in-process (port ' + port + ')...');

  try {
    require(path.join(ROOT, 'app.js'));
  } catch (err) {
    fail('Failed to load app.js: ' + (err && err.stack ? err.stack : err));
    throw err;
  }

  const ready = await waitForHttp('http://127.0.0.1:' + port + '/', 60000);
  if (ready) {
    ok('Server is ready');
    log('');
    log('=========================================');
    log('  Frontend : http://localhost:' + port);
    log('  Admin    : http://localhost:' + port + '/admin/app');
    log('  DB setup : http://localhost:' + port + '/setup/database');
    log('  Press Ctrl+C to stop');
    log('=========================================');
    openBrowser('http://localhost:' + port + '/admin/app');
  } else {
    warn('Server ready check timed out. See logs above.');
    openBrowser('http://localhost:' + port + '/');
  }

  // Keep process alive
  await new Promise(function () {});
}

async function pauseIfWin(code) {
  if (!isWin) process.exit(code);
  log('');
  log('Press Enter to close...');
  await new Promise((resolve) => {
    try {
      const rl = require('readline').createInterface({ input: process.stdin, output: process.stdout });
      rl.question('', () => { rl.close(); resolve(); });
    } catch (_) {
      resolve();
    }
  });
  process.exit(code);
}

async function main() {
  log('=========================================');
  log('  Forum one-click starter');
  log('=========================================');
  log('');
  ok('Node ' + process.version + ' / ' + process.platform);
  ok('Project: ' + ROOT);

  if (!fs.existsSync(path.join(ROOT, 'app.js'))) {
    fail('app.js not found');
    return pauseIfWin(1);
  }

  if (!(await ensureDependencies())) {
    fail('Please run manually in this folder: npm install');
    return pauseIfWin(1);
  }

  // Verify critical modules load
  try {
    require.resolve('express');
    require.resolve('mysql2');
    require.resolve('dotenv');
    ok('Core modules resolvable');
  } catch (e) {
    fail('Module resolve failed: ' + e.message);
    fail('Delete node_modules and run: npm install');
    return pauseIfWin(1);
  }

  const env = ensureEnv();
  const port = Number(env.PORT || DEFAULT_PORT);
  process.env.PORT = String(port);

  if (!(await freePort(port))) return pauseIfWin(1);
  await ensureDatabase(env);

  const bundle = path.join(ROOT, 'admin-react', 'dist', 'app.js');
  if (!fs.existsSync(bundle)) {
    warn('admin bundle missing, try build...');
    try {
      const esbuildBin = path.join(ROOT, 'node_modules', 'esbuild', 'bin', 'esbuild');
      if (fs.existsSync(esbuildBin)) {
        execFileSync(process.execPath, [
          esbuildBin,
          'admin-react/src/index.jsx',
          '--bundle',
          '--outfile=admin-react/dist/app.js',
          '--format=iife',
          '--jsx=automatic',
          '--loader:.jsx=jsx',
          '--charset=utf8',
          '--define:process.env.NODE_ENV="production"'
        ], { cwd: ROOT, stdio: 'inherit' });
        if (fs.existsSync(bundle)) ok('Admin bundle built');
      }
    } catch (e) {
      warn('Admin build skipped: ' + (e && e.message));
    }
  } else {
    ok('Admin bundle exists');
  }

  try {
    await startServerInProcess();
  } catch (err) {
    fail(err && err.stack ? err.stack : String(err));
    return pauseIfWin(1);
  }
}

main().catch((err) => {
  fail(err && err.stack ? err.stack : String(err));
  pauseIfWin(1);
});
