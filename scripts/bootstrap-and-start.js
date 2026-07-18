#!/usr/bin/env node
/**
 * 一键启动：依赖 / .env / 端口 / MySQL / 建库 / 启动服务 / 打开浏览器
 * Windows: 启动脚本.cmd 会调用本文件
 * 也可直接: node scripts/bootstrap-and-start.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn, execSync, execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
process.chdir(ROOT);

const isWin = process.platform === 'win32';
const PORT = Number(process.env.PORT || 3000);
const LOG = [];

function log(msg) {
  const line = String(msg);
  LOG.push(line);
  console.log(line);
}
function ok(msg) { log('[OK] ' + msg); }
function info(msg) { log('[..] ' + msg); }
function warn(msg) { log('[!!] ' + msg); }
function fail(msg) { log('[XX] ' + msg); }

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd: ROOT,
      stdio: opts.silent ? 'ignore' : 'inherit',
      shell: opts.shell !== false && isWin,
      env: { ...process.env, ...(opts.env || {}) },
      windowsHide: true
    });
    child.on('error', (err) => resolve({ code: 1, error: err }));
    child.on('exit', (code) => resolve({ code: code == null ? 1 : code }));
  });
}

function runCapture(cmd, args = [], opts = {}) {
  try {
    const out = execFileSync(cmd, args, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
      env: { ...process.env, ...(opts.env || {}) },
      shell: !!opts.shell
    });
    return { ok: true, out: String(out || '') };
  } catch (err) {
    return {
      ok: false,
      out: String((err && err.stdout) || ''),
      err: String((err && err.stderr) || (err && err.message) || '')
    };
  }
}

function runShell(command) {
  try {
    const out = execSync(command, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true
    });
    return { ok: true, out: String(out || '') };
  } catch (err) {
    return {
      ok: false,
      out: String((err && err.stdout) || ''),
      err: String((err && err.stderr) || (err && err.message) || '')
    };
  }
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
  const keys = [...order.filter((k) => data[k] != null), ...Object.keys(data).filter((k) => !order.includes(k))];
  const lines = [
    '# 由一键启动脚本自动维护，可手动修改',
    ''
  ];
  for (const key of keys) {
    const val = data[key] == null ? '' : String(data[key]);
    lines.push(`${key}=${val}`);
  }
  fs.writeFileSync(filePath, lines.join('\n') + '\n', 'utf8');
}

function upsertEnv(filePath, patch) {
  const cur = parseEnvFile(filePath);
  const next = { ...cur, ...patch };
  writeEnvFile(filePath, next);
  return next;
}

function ensureEnv() {
  const envPath = path.join(ROOT, '.env');
  const examplePath = path.join(ROOT, '.env.example');
  if (!fs.existsSync(envPath)) {
    if (fs.existsSync(examplePath)) {
      fs.copyFileSync(examplePath, envPath);
      ok('已从 .env.example 生成 .env');
    } else {
      writeEnvFile(envPath, {
        DB_HOST: '127.0.0.1',
        DB_USER: 'root',
        DB_PASSWORD: '',
        DB_NAME: 'forum',
        DB_PORT: '3306',
        PORT: String(PORT),
        NODE_ENV: 'development',
        SESSION_SECRET: 'forum-secret-key-' + Date.now(),
        DEFAULT_ADMIN_PASSWORD: 'admin123',
        DEFAULT_ADMIN_SECURITY_ANSWER: 'admin123'
      });
      ok('已生成默认 .env');
    }
  } else {
    ok('已找到 .env');
  }

  let env = parseEnvFile(envPath);
  // 规范化占位密码
  const placeholders = new Set(['your_mysql_password', 'password', 'changeme', 'your_admin_password_here']);
  if (!env.DB_HOST) env.DB_HOST = '127.0.0.1';
  if (!env.DB_USER) env.DB_USER = 'root';
  if (!env.DB_NAME) env.DB_NAME = 'forum';
  if (!env.DB_PORT) env.DB_PORT = '3306';
  if (!env.PORT) env.PORT = String(PORT);
  if (!env.NODE_ENV) env.NODE_ENV = 'development';
  if (!env.SESSION_SECRET) env.SESSION_SECRET = 'forum-secret-key-' + Date.now();
  if (placeholders.has(String(env.DB_PASSWORD || '').trim())) {
    env.DB_PASSWORD = '';
  }
  writeEnvFile(envPath, env);

  // 同步到 process.env，供后续模块使用
  for (const [k, v] of Object.entries(env)) process.env[k] = v == null ? '' : String(v);
  return env;
}

async function ensureDependencies() {
  const marker = path.join(ROOT, 'node_modules', 'express');
  if (fs.existsSync(marker)) {
    ok('依赖已安装 (node_modules)');
    return true;
  }
  info('依赖未安装，正在 npm install ...');
  const r = await run(isWin ? 'npm.cmd' : 'npm', ['install', '--no-fund', '--no-audit'], { shell: true });
  if (r.code !== 0 || !fs.existsSync(marker)) {
    fail('npm install 失败，请检查网络后重试');
    return false;
  }
  ok('依赖安装完成');
  return true;
}

function listListeningPids(port) {
  const pids = new Set();
  if (isWin) {
    const r = runShell(`netstat -ano | findstr :${port}`);
    const text = (r.out || '') + '\n' + (r.err || '');
    for (const line of text.split(/\r?\n/)) {
      if (!/LISTENING/i.test(line)) continue;
      if (!line.includes(':' + port)) continue;
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (/^\d+$/.test(pid) && pid !== '0') pids.add(pid);
    }
  } else {
    const r = runShell(`ss -tlnp 2>/dev/null | grep ':${port} ' || netstat -tlnp 2>/dev/null | grep ':${port} ' || true`);
    const text = r.out || '';
    for (const m of text.matchAll(/pid=(\d+)/g)) pids.add(m[1]);
  }
  return [...pids];
}

async function freePort(port) {
  const pids = listListeningPids(port);
  if (!pids.length) {
    ok(`端口 ${port} 空闲`);
    return true;
  }
  warn(`端口 ${port} 被占用，PID: ${pids.join(', ')}，正在自动释放...`);
  for (const pid of pids) {
    try {
      if (isWin) {
        runShell(`taskkill /PID ${pid} /F`);
      } else {
        process.kill(Number(pid), 'SIGTERM');
      }
    } catch (_) {}
  }
  await sleep(800);
  // 二次清理
  const again = listListeningPids(port);
  for (const pid of again) {
    try {
      if (isWin) runShell(`taskkill /PID ${pid} /F`);
      else process.kill(Number(pid), 'SIGKILL');
    } catch (_) {}
  }
  await sleep(500);
  const left = listListeningPids(port);
  if (left.length) {
    fail(`无法释放端口 ${port}，仍被 PID ${left.join(', ')} 占用`);
    return false;
  }
  ok(`端口 ${port} 已释放`);
  return true;
}

function tryStartMysqlService() {
  if (!isWin) {
    runShell('sudo service mysql start 2>/dev/null || sudo service mariadb start 2>/dev/null || true');
    return false;
  }
  info('尝试启动本机 MySQL/MariaDB 服务...');
  const candidates = new Set([
    'MySQL', 'MySQL80', 'MySQL57', 'MySQL84', 'MySQL9',
    'MariaDB', 'MariaDB10', 'mariadb', 'mysql', 'MYSQL80'
  ]);
  const svc = runShell('sc query type= service state= all');
  const text = (svc.out || '') + '\n' + (svc.err || '');
  for (const m of text.matchAll(/SERVICE_NAME:\s*(\S+)/g)) {
    const name = m[1];
    if (/mysql|mariadb/i.test(name)) candidates.add(name);
  }
  for (const name of candidates) {
    const r = runShell('net start "' + name + '"');
    const msg = ((r.out || '') + (r.err || ''));
    if (r.ok || /already been started|已经启动|服务已经启动/i.test(msg)) {
      ok('Windows 服务已启动/运行中: ' + name);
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
    info('发现 ' + pth + '，尝试启动...');
    try {
      if (pth.endsWith('.exe')) {
        spawn(pth, [], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
      } else {
        spawn('cmd.exe', ['/c', pth], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
      }
      return true;
    } catch (_) {}
  }
  warn('未能自动启动 MySQL 服务（可能未安装或服务名不同）');
  return false;
}

function passwordCandidates(env) {
  const list = [];
  const push = (p) => {
    const v = p == null ? '' : String(p);
    if (!list.includes(v)) list.push(v);
  };
  push(env.DB_PASSWORD || '');
  // database.json
  try {
    const dbJson = path.join(ROOT, 'config', 'database.json');
    if (fs.existsSync(dbJson)) {
      const j = JSON.parse(fs.readFileSync(dbJson, 'utf8').replace(/^\uFEFF/, ''));
      if (j && j.password != null) push(j.password);
    }
  } catch (_) {}
  // 常见本地开发密码
  ['', '123456', 'root', 'root123', 'admin', 'admin123', 'mysql', '000000', '111111', 'password'].forEach(push);
  return list;
}

async function tryMysqlConnect({ host, user, password, port, database }) {
  const mysql = require('mysql2/promise');
  let conn;
  try {
    conn = await mysql.createConnection({
      host,
      user,
      password,
      port: Number(port) || 3306,
      connectTimeout: 4000,
      multipleStatements: false
    });
    if (database) {
      const safe = String(database).replace(/`/g, '``');
      await conn.query(
        `CREATE DATABASE IF NOT EXISTS \`${safe}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await conn.query(`USE \`${safe}\``);
      await conn.query('SELECT 1 AS ok');
    } else {
      await conn.query('SELECT 1 AS ok');
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, code: err && err.code, message: err && err.message };
  } finally {
    if (conn) {
      try { await conn.end(); } catch (_) {}
    }
  }
}

async function ensureDatabase(env) {
  info('检查 MySQL 连接...');
  tryStartMysqlService();
  await sleep(1200);

  const host = env.DB_HOST || '127.0.0.1';
  const user = env.DB_USER || 'root';
  const port = env.DB_PORT || '3306';
  const database = env.DB_NAME || 'forum';
  const candidates = passwordCandidates(env);

  let lastErr = null;
  for (const password of candidates) {
    const label = password ? `密码 "****"(len=${password.length})` : '空密码';
    info(`尝试连接 ${user}@${host}:${port} / ${database} （${label}）`);
    const r = await tryMysqlConnect({ host, user, password, port, database });
    if (r.ok) {
      ok(`MySQL 连接成功（${label}）`);
      // 写回 .env 与 database.json
      const envPath = path.join(ROOT, '.env');
      upsertEnv(envPath, {
        DB_HOST: host,
        DB_USER: user,
        DB_PASSWORD: password,
        DB_NAME: database,
        DB_PORT: String(port)
      });
      process.env.DB_PASSWORD = password;
      process.env.DB_HOST = host;
      process.env.DB_USER = user;
      process.env.DB_NAME = database;
      process.env.DB_PORT = String(port);

      try {
        const { saveDatabaseConfig } = require(path.join(ROOT, 'config', 'database.js'));
        saveDatabaseConfig({ host, user, password, database, port: Number(port) || 3306 });
        ok('已同步 config/database.json');
      } catch (e) {
        warn('写入 database.json 失败: ' + (e && e.message));
      }

      // 尝试完整 init/seed
      try {
        const { createPoolFromEnv } = require(path.join(ROOT, 'config', 'db.js'));
        const { initDatabase, seedDatabase } = require(path.join(ROOT, 'db', 'init.js'));
        const pool = createPoolFromEnv(process.env);
        info('执行数据库初始化 / 迁移...');
        const initOk = await initDatabase(pool);
        if (initOk) {
          await seedDatabase(pool);
          ok('数据库初始化完成');
        } else {
          warn('initDatabase 返回失败，启动后可访问 /setup/database');
        }
        await pool.end();
      } catch (e) {
        warn('数据库初始化阶段出错: ' + (e && e.message));
        warn('服务仍会启动，可打开 /setup/database 手动配置');
      }
      return true;
    }
    lastErr = r;
  }

  fail('无法连接 MySQL。最后错误: ' + ((lastErr && lastErr.message) || 'unknown'));
  warn('请确认：1) MySQL 已安装并启动  2) root 密码正确（可编辑 .env 的 DB_PASSWORD）');
  warn('仍将尝试启动 Node 服务；浏览器可打开 http://localhost:' + PORT + '/setup/database 配置数据库');
  return false;
}

function openBrowser(url) {
  try {
    if (isWin) {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
    ok('已尝试打开浏览器: ' + url);
  } catch (e) {
    warn('自动打开浏览器失败，请手动访问 ' + url);
  }
}

function waitForHttp(url, timeoutMs = 60000) {
  const start = Date.now();
  return new Promise((resolve) => {
    const attempt = () => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve(true);
      });
      req.on('error', async () => {
        if (Date.now() - start > timeoutMs) return resolve(false);
        await sleep(800);
        attempt();
      });
      req.setTimeout(2000, () => {
        req.destroy();
      });
    };
    attempt();
  });
}

async function startServer() {
  const port = Number(process.env.PORT || PORT);
  info(`启动论坛服务 (port ${port})...`);
  const child = spawn(process.execPath, ['app.js'], {
    cwd: ROOT,
    env: process.env,
    stdio: 'inherit',
    windowsHide: true
  });

  let settled = false;
  child.on('exit', (code) => {
    if (!settled) {
      fail('服务进程退出，代码: ' + code);
      if (isWin) {
        console.log('\n按回车键关闭窗口...');
        try { require('readline').createInterface({ input: process.stdin, output: process.stdout }).question('', () => process.exit(code || 1)); }
        catch (_) { process.exit(code || 1); }
      } else {
        process.exit(code || 1);
      }
    }
  });

  const ready = await waitForHttp(`http://127.0.0.1:${port}/`, 45000);
  settled = true;
  if (ready) {
    ok('服务已就绪');
    log('');
    log('=========================================');
    log(`  前台: http://localhost:${port}`);
    log(`  后台: http://localhost:${port}/admin/app`);
    log(`  数据库初始化: http://localhost:${port}/setup/database`);
    log('  按 Ctrl+C 停止服务');
    log('=========================================');
    openBrowser(`http://localhost:${port}/admin/app`);
  } else {
    warn('等待服务就绪超时。若控制台有报错请向上查看。');
    warn(`仍可尝试打开 http://localhost:${port}`);
    openBrowser(`http://localhost:${port}/`);
  }

  // 保持脚本存活，直到子进程结束
  await new Promise((resolve) => {
    child.on('exit', resolve);
    process.on('SIGINT', () => {
      try { child.kill('SIGTERM'); } catch (_) {}
    });
    process.on('SIGTERM', () => {
      try { child.kill('SIGTERM'); } catch (_) {}
    });
  });
}

async function main() {
  log('=========================================');
  log('  论坛一键启动（一体化处理）');
  log('=========================================');
  log('');

  // Node version
  ok('Node ' + process.version + ' / 平台 ' + process.platform);

  // app.js present
  if (!fs.existsSync(path.join(ROOT, 'app.js'))) {
    fail('未找到 app.js，请在项目根目录运行本脚本');
    process.exit(1);
  }

  const depsOk = await ensureDependencies();
  if (!depsOk) process.exit(1);

  const env = ensureEnv();
  const port = Number(env.PORT || PORT);
  process.env.PORT = String(port);

  const portOk = await freePort(port);
  if (!portOk) process.exit(1);

  await ensureDatabase(env);

  // admin bundle check (non-blocking)
  const bundle = path.join(ROOT, 'admin-react', 'dist', 'app.js');
  if (!fs.existsSync(bundle)) {
    warn('未找到 admin-react/dist/app.js，尝试构建一体化后台...');
    const r = await run(isWin ? 'npx.cmd' : 'npx', [
      'esbuild', 'admin-react/src/index.jsx',
      '--bundle', '--outfile=admin-react/dist/app.js',
      '--format=iife', '--jsx=automatic', '--loader:.jsx=jsx',
      '--charset=utf8', '--define:process.env.NODE_ENV="production"'
    ], { shell: true });
    if (r.code === 0 && fs.existsSync(bundle)) ok('一体化后台构建完成');
    else warn('后台构建失败（可稍后手动 npm run build:admin），先继续启动');
  } else {
    ok('一体化后台产物已存在');
  }

  await startServer();
}

main().catch((err) => {
  fail(err && err.stack ? err.stack : String(err));
  if (isWin) {
    console.log('\n按回车键关闭...');
    try {
      require('readline').createInterface({ input: process.stdin, output: process.stdout }).question('', () => process.exit(1));
    } catch (_) {
      process.exit(1);
    }
  } else {
    process.exit(1);
  }
});
