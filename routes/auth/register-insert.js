const crypto = require('crypto');

async function generateUniqueUserId(pool) {
  for (let i = 0; i < 8; i += 1) {
    const candidate = String(crypto.randomInt(100000000, 1000000000));
    const [rows] = await pool.query('SELECT id FROM users WHERE username = ? LIMIT 1', [candidate]);
    if (!rows || rows.length === 0) {
      return candidate;
    }
  }

  throw new Error('无法生成可用的用户ID');
}

async function insertRegisterAccount(pool, hashSecretValue, request) {
  const passwordHash = await hashSecretValue(request.password);
  const securityAnswerHash = await hashSecretValue(request.securityAnswer);

  for (let i = 0; i < 5; i += 1) {
    const username = await generateUniqueUserId(pool);
    try {
      await pool.query(
        'INSERT INTO users (username, email, phone, password, nickname, bio, location, security_question, security_answer, status, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          username,
          request.email,
          request.phone,
          passwordHash,
          request.nickname,
          request.bio || null,
          request.location || null,
          request.securityQuestion,
          securityAnswerHash,
          'active',
          'user'
        ]
      );

      return {
        success: true,
        userId: username,
        message: `注册成功，你的用户ID是 ${username}`
      };
    } catch (err) {
      if (err && err.code === 'ER_DUP_ENTRY') {
        continue;
      }
      throw err;
    }
  }

  throw new Error('注册失败，请重试');
}

module.exports = {
  insertRegisterAccount
};
