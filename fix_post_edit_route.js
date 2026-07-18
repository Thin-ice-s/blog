const fs = require('fs');

const path = 'app.js';
const lines = fs.readFileSync(path, 'utf8').split(/\r?\n/);

const start = 3850;
const end = 3985;

const newLines = [
  "app.get('/api/posts/:id/edit', isLogin, async (req, res) => {",
  "  try {",
  "    const [posts] = await pool.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);",
  "    if (posts.length === 0) {",
  "      return res.status(404).json({ success: false, message: '帖子不存在' });",
  "    }",
  "",
  "    const post = posts[0];",
  "    if (req.session.user.role !== 'admin' && Number(req.session.user.id) !== Number(post.user_id)) {",
  "      return res.status(403).json({ success: false, message: '没有编辑权限' });",
  "    }",
  "",
  "    res.json({ success: true, post });",
  "  } catch (err) {",
  "    console.error('获取帖子编辑数据失败:', err.message);",
  "    res.status(500).json({ success: false, message: '获取失败' });",
  "  }",
  "});"
];

const updated = [...lines.slice(0, start), ...newLines, ...lines.slice(end + 1)];
fs.writeFileSync(path, updated.join('\n'), 'utf8');
console.log('post edit route fixed');
