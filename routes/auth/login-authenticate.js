const { createAuthContext } = require('./shared');
// Admin env lock disabled for DB user compatibility
const { getAdminEnvUserInfo, verifyAdminEnvPassword } = require('../../utils/app-core');
const isAdminEnvLocked = () => false;

async function authenticateLoginAccount(pool, helpers = {}, account, password) {
  const {
    hashSecretValue,
    verifySecretValue,
    isBcryptHash,
    addExp
  } = createAuthContext(helpers);

  // 检查 .env 管理员锁定凭据
  if (isAdminEnvLocked()) {
    const adminInfo = getAdminEnvUserInfo();
    if (account === adminInfo.username || account === adminInfo.email) {
      const passwordOk = await verifyAdminEnvPassword(password);
      if (!passwordOk) {
        return { ok: false, message: '密码错误' };
      }

      const user = {
        id: 0,
        username: adminInfo.username,
        email: adminInfo.email,
        nickname: adminInfo.nickname,
        avatar: null,
        role: 'admin',
        status: 'active',
        is_vip: false,
        vip_expires_at: null,
        level: 10,
        exp: 1000,
        balance_points: 0,
        adminFromEnv: true
      };

      return { ok: true, user, addExp };
    }
  }

  const [users] = await pool.query(
    'SELECT id, username, email, nickname, avatar, role, status, password, is_vip, vip_expires_at, level, exp, balance_points FROM users WHERE username = ? OR email = ? LIMIT 1',
    [account, account]
  );

  if (!users || users.length === 0) {
    return { ok: false, message: '用户ID或邮箱不存在' };
  }

  const user = users[0];
  const passwordMatched = await verifySecretValue(password, user.password);
  if (!passwordMatched) {
    return { ok: false, message: '密码错误' };
  }

  if (user.status !== 'active') {
    return { ok: false, message: '账号当前不可登录' };
  }

  if (!isBcryptHash(user.password)) {
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [await hashSecretValue(password), user.id]);
  }

  return { ok: true, user, addExp };
}

module.exports = { authenticateLoginAccount };
