const fs = require('fs');

const path = 'app.js';
const lines = fs.readFileSync(path, 'utf8').split(/\r?\n/);

const start = 3801;
const end = 3889;

const newLines = [
  "app.post('/api/admin/test-email', isAdmin, async (req, res) => {",
  "  const { testEmail } = req.body;",
  "",
  "  if (!testEmail) {",
  "    return res.json({ success: false, message: '测试邮箱地址不能为空' });",
  "  }",
  "",
  "  const settings = loadSettings();",
  "  const transporter = createTransporter();",
  "",
  "  if (!transporter) {",
  "    return res.json({ success: false, message: '邮件服务未配置，请先在系统设置中配置 SMTP' });",
  "  }",
  "",
  "  try {",
  "    const code = generateVerifyCode();",
  "    const siteName = settings.site.name || '论坛社区';",
  "    const htmlContent = `",
  "      <div style=\"max-width:600px;margin:0 auto;padding:20px;font-family:sans-serif;\">",
  "        <h2 style=\"color:#667eea;\">${siteName}</h2>",
  "        <p>你好，这是一封测试邮件，用于验证 SMTP 配置是否正常。</p>",
  "        <div style=\"background:#f5f5f5;padding:20px;text-align:center;border-radius:8px;margin:20px 0;\">",
  "          <span style=\"font-size:36px;font-weight:bold;letter-spacing:8px;color:#667eea;\">${code}</span>",
  "        </div>",
  "        <p>验证码：${code}</p>",
  "        <p style=\"color:#999;font-size:12px;\">这是一封系统邮件，请勿直接回复。</p>",
  "      </div>`;",
  "",
  "    await transporter.sendMail({",
  "      from: `\"${siteName}\" <${settings.email.from}>`,",
  "      to: testEmail,",
  "      subject: `${siteName} - SMTP 测试邮件`,",
  "      html: htmlContent",
  "    });",
  "",
  "    res.json({ success: true, message: '测试邮件发送成功，请检查收件箱' });",
  "  } catch (err) {",
  "    console.error('发送测试邮件失败:', err.message);",
  "    console.error('发送测试邮件失败详情:', err.stack);",
  "    let userMessage = '发送测试邮件失败: ' + err.message;",
  "    if (err.code === 'EAUTH') {",
  "      userMessage = 'SMTP 授权失败，请检查邮箱账号或授权码';",
  "    } else if (err.code === 'ESOCKET') {",
  "      userMessage = 'SMTP 连接失败，请检查服务器配置';",
  "    } else if (err.responseCode === 550) {",
  "      userMessage = '邮件被拒收，请检查发件地址或收件地址';",
  "    }",
  "    res.status(500).json({ success: false, message: userMessage });",
  "  }",
  "});"
];

const updated = [...lines.slice(0, start), ...newLines, ...lines.slice(end + 1)];
fs.writeFileSync(path, updated.join('\n'), 'utf8');
console.log('test email route fixed');
