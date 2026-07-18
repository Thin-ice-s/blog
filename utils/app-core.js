const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const { loadSettings } = require('./site-settings');
// 管理员 .env 锁定凭据
const ADMIN_ENV_USERNAME = String(process.env.ADMIN_USERNAME || '').trim() || 'admin';
const ADMIN_ENV_EMAIL = String(process.env.ADMIN_EMAIL || '').trim() || 'admin@example.com';
const ADMIN_ENV_NICKNAME = String(process.env.ADMIN_NICKNAME || '').trim() || '管理员';
const ADMIN_ENV_PASSWORD_HASH = String(process.env.ADMIN_PASSWORD_HASH || '').trim();
const ADMIN_ENV_PASSWORD = String(process.env.ADMIN_PASSWORD || '').trim();
const ADMIN_ENV_SECURITY_QUESTION = String(process.env.ADMIN_SECURITY_QUESTION || '').trim() || '默认管理员密码是什么？';
const ADMIN_ENV_SECURITY_ANSWER = String(process.env.ADMIN_SECURITY_ANSWER || '').trim();

/**
 * 判断 .env 是否配置了管理员锁定凭据（有密码 hash 或明文密码即视为启用）
 */
function isAdminEnvLocked() {
  return Boolean(ADMIN_ENV_PASSWORD_HASH || ADMIN_ENV_PASSWORD);
}

/**
 * 获取 .env 配置的管理员用户信息对象
 */
function getAdminEnvUserInfo() {
  return {
    username: ADMIN_ENV_USERNAME,
    email: ADMIN_ENV_EMAIL,
    nickname: ADMIN_ENV_NICKNAME,
    securityQuestion: ADMIN_ENV_SECURITY_QUESTION,
    adminFromEnv: true
  };
}

/**
 * 验证管理员密码：先查 hash 再查明文
 */
async function verifyAdminEnvPassword(input) {
  if (!input) return false;
  if (ADMIN_ENV_PASSWORD_HASH && isBcryptHash(ADMIN_ENV_PASSWORD_HASH)) {
    return bcrypt.compare(String(input), ADMIN_ENV_PASSWORD_HASH);
  }
  if (ADMIN_ENV_PASSWORD) {
    return String(input) === ADMIN_ENV_PASSWORD;
  }
  return false;
}

/**
 * 验证管理员的密保答案
 */
async function verifyAdminEnvSecurityAnswer(input) {
  if (!ADMIN_ENV_SECURITY_ANSWER) return false;
  return String(input || '').trim() === ADMIN_ENV_SECURITY_ANSWER;
}


function isBcryptHash(value) {
  return typeof value === 'string' && /^\$2[aby]\$\d{2}\$/.test(value);
}

async function hashSecretValue(value) {
  return bcrypt.hash(String(value), 10);
}

async function verifySecretValue(input, storedValue) {
  if (typeof storedValue !== 'string') return false;
  if (isBcryptHash(storedValue)) {
    return bcrypt.compare(String(input), storedValue);
  }
  return String(input) === storedValue;
}

function normalizePhoneNumber(value) {
  return String(value || '').replace(/[^\d+]/g, '').trim();
}

function isValidPhoneNumber(value) {
  return /^1[3-9]\d{9}$/.test(normalizePhoneNumber(value));
}

function parseUserIdList(value) {
  const raw = Array.isArray(value) ? value : String(value || '').split(/[\s,;|]+/);
  return Array.from(new Set(
    raw
      .map(item => parseInt(item, 10))
      .filter(id => Number.isInteger(id) && id > 0)
  ));
}

function generateRedeemCode(length = 12) {
  const safeLength = Math.max(6, Math.min(24, Number(length) || 12));
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(safeLength);
  let code = '';
  for (let i = 0; i < safeLength; i += 1) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return code;
}

function generateNumericUserId(length = 9) {
  const safeLength = Math.max(6, Math.min(12, Number(length) || 9));
  const min = 10 ** (safeLength - 1);
  const max = (10 ** safeLength) - 1;
  return String(crypto.randomInt(min, max + 1));
}

function createTransporter() {
  const settings = loadSettings();
  const emailConfig = settings.email;

  if (!emailConfig.from || !emailConfig.password) {
    return null;
  }

  const smtpPort = Number(emailConfig.smtpPort) || 465;

  return nodemailer.createTransport({
    host: emailConfig.smtpHost || 'smtp.qq.com',
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: emailConfig.from,
      pass: emailConfig.password
    }
  });
}

function generateVerifyCode(length) {
  const settings = loadSettings();
  const codeLen = length || settings.code.length || 6;
  let code = '';
  for (let i = 0; i < codeLen; i++) {
    code += Math.floor(Math.random() * 10);
  }
  return code;
}

function calculateLevel(exp) {
  return Math.floor(exp / 100) + 1;
}

module.exports = {
  isBcryptHash,
  hashSecretValue,
  verifySecretValue,
  normalizePhoneNumber,
  isValidPhoneNumber,
  parseUserIdList,
  generateRedeemCode,
  generateNumericUserId,
  isAdminEnvLocked,
  getAdminEnvUserInfo,
  verifyAdminEnvPassword,
  verifyAdminEnvSecurityAnswer,
  createTransporter,
  generateVerifyCode,
  calculateLevel,
};
