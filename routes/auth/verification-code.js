const { createTransporter, generateVerifyCode } = require('../../utils/app-core');
const { loadSettings } = require('../../utils/site-settings');

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

function normalizeVerificationType(value) {
  const type = String(value || 'register').trim().toLowerCase();
  return type || 'register';
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderVerificationEmailHtml(template, data) {
  const values = {
    site_name: escapeHtml(data.siteName),
    code: escapeHtml(data.code),
    email: escapeHtml(data.email),
    expire_minutes: escapeHtml(String(data.expireMinutes))
  };

  const rawTemplate = String(template || '').trim();
  if (rawTemplate) {
    return rawTemplate.replace(/\{(site_name|code|email|expire_minutes)\}/g, (_, key) => values[key] || '');
  }

  return `<!DOCTYPE html>
<html lang="zh-CN">
<body style="font-family:Arial,Helvetica,sans-serif;background:#f6f8fc;padding:24px;color:#111827;">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:28px;">
    <h2 style="margin:0 0 16px;font-size:22px;color:#4f46e5;">${values.site_name}</h2>
    <p style="margin:0 0 12px;line-height:1.7;">你的邮箱验证码如下：</p>
    <div style="font-size:34px;font-weight:800;letter-spacing:6px;color:#111827;margin:12px 0 16px;">${values.code}</div>
    <p style="margin:0 0 8px;line-height:1.7;">验证码发送到：${values.email}</p>
    <p style="margin:0 0 8px;line-height:1.7;">有效期：${values.expire_minutes} 分钟</p>
    <p style="margin:16px 0 0;color:#64748b;font-size:13px;line-height:1.7;">如果不是你本人操作，请忽略这封邮件。</p>
  </div>
</body>
</html>`;
}

async function persistVerificationCode(pool, { email, type, code, expiresAt }) {
  await pool.query('DELETE FROM verification_codes WHERE email = ? AND type = ? AND used = 0', [email, type]);
  const [result] = await pool.query(
    'INSERT INTO verification_codes (email, code, type, used, expires_at) VALUES (?, ?, ?, 0, ?)',
    [email, code, type, expiresAt]
  );
  return Number(result && result.insertId) || 0;
}

async function sendVerificationEmail(pool, settings, transporter, payload) {
  const siteName = String(settings.site && settings.site.name ? settings.site.name : '论坛社区').trim() || '论坛社区';
  const expireMinutes = Math.max(1, Math.ceil(Number(payload.expireSeconds) / 60));
  const subject = `【${siteName}】${payload.label}验证码`;
  const html = renderVerificationEmailHtml(settings.emailTemplate && settings.emailTemplate.content, {
    siteName,
    code: payload.code,
    email: payload.email,
    expireMinutes
  });
  const text = `${siteName} 验证码：${payload.code}。${expireMinutes} 分钟内有效。`;

  const codeId = await persistVerificationCode(pool, {
    email: payload.email,
    type: payload.type,
    code: payload.code,
    expiresAt: new Date(Date.now() + Number(payload.expireSeconds) * 1000)
  });

  if (!transporter) {
    if (!payload.debug) {
      if (codeId > 0) {
        try {
          await pool.query('DELETE FROM verification_codes WHERE id = ? LIMIT 1', [codeId]);
        } catch (_) {}
      }
      throw new Error('邮箱服务尚未配置，请先在系统设置中填写发件邮箱和授权码。');
    }

    return {
      success: true,
      codeId,
      debugCode: payload.debug ? payload.code : undefined,
      message: '邮件服务未配置，已生成调试验证码。'
    };
  }

  try {
    await transporter.sendMail({
      from: settings.email && settings.email.from,
      to: payload.email,
      subject,
      text,
      html
    });

    return {
      success: true,
      codeId,
      debugCode: payload.debug ? payload.code : undefined,
      message: '验证码已发送到你的邮箱。'
    };
  } catch (err) {
    if (codeId > 0) {
      try {
        await pool.query('DELETE FROM verification_codes WHERE id = ? LIMIT 1', [codeId]);
      } catch (_) {}
    }
    throw err;
  }
}

async function handleSendVerifyCode(pool, req, res) {
  const settings = loadSettings();
  const transporter = createTransporter();
  const email = String(req.body && req.body.email || '').trim().toLowerCase();
  const type = normalizeVerificationType(req.body && req.body.type);
  const codeLength = Math.max(4, Math.min(8, Number(settings.code && settings.code.length) || 6));
  const expireSeconds = Math.max(60, Number(settings.code && settings.code.expire) || 300);

  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: '请输入正确的邮箱地址。' });
  }

  try {
    const code = generateVerifyCode(codeLength);
    const result = await sendVerificationEmail(pool, settings, transporter, {
      email,
      type,
      code,
      expireSeconds,
      debug: process.env.NODE_ENV !== 'production',
      label: type === 'register' ? '注册' : '验证码'
    });

    return res.json({
      success: true,
      message: result.message,
      debugCode: result.debugCode,
      expiresIn: expireSeconds
    });
  } catch (err) {
    console.error('发送验证码失败:', err.message);
    return res.status(500).json({
      success: false,
      message: '验证码发送失败，请检查邮箱配置后重试。'
    });
  }
}

async function handleVerifyCode(pool, req, res) {
  const email = String(req.body && req.body.email || '').trim().toLowerCase();
  const code = String(req.body && req.body.code || '').trim();
  const type = normalizeVerificationType(req.body && req.body.type);

  if (!isValidEmail(email) || !code) {
    return res.status(400).json({ success: false, message: '请输入有效的邮箱验证码。' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT id, used, expires_at
       FROM verification_codes
       WHERE email = ? AND type = ? AND code = ?
       ORDER BY id DESC
       LIMIT 1`,
      [email, type, code]
    );

    const record = rows && rows[0] ? rows[0] : null;
    if (!record) {
      return res.status(400).json({ success: false, message: '验证码无效或已过期。' });
    }

    if (Number(record.used) === 1) {
      return res.status(400).json({ success: false, message: '验证码已使用，请重新获取。' });
    }

    if (record.expires_at && new Date(record.expires_at).getTime() <= Date.now()) {
      await pool.query('UPDATE verification_codes SET used = 1 WHERE id = ?', [record.id]);
      return res.status(400).json({ success: false, message: '验证码已过期，请重新获取。' });
    }

    await pool.query('UPDATE verification_codes SET used = 1 WHERE id = ?', [record.id]);

    return res.json({
      success: true,
      message: '验证码验证通过。'
    });
  } catch (err) {
    console.error('校验验证码失败:', err.message);
    return res.status(500).json({
      success: false,
      message: '验证码校验失败，请稍后再试。'
    });
  }
}

function registerAuthVerificationCodeRoutes(app, pool) {
  app.post('/api/send-verify-code', async (req, res) => {
    return handleSendVerifyCode(pool, req, res);
  });

  app.post('/api/verify-code', async (req, res) => {
    return handleVerifyCode(pool, req, res);
  });
}

module.exports = registerAuthVerificationCodeRoutes;
