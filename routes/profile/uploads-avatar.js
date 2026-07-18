const path = require('path');
const multer = require('multer');
const { createProfileContext, createUploadStorage } = require('./shared');

function registerProfileAvatarUploadRoute(app, pool, helpers = {}) {
  const { isLogin } = createProfileContext(helpers);

  const avatarUpload = multer({
    storage: createUploadStorage('avatars', (req, file, cb) => {
      const ext = path.extname(file.originalname || '');
      cb(null, `avatar_${req.session.user.id}_${Date.now()}${ext}`);
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (file.mimetype.startsWith('image/')) return cb(null, true);
      return cb(new Error('Only image files are supported'));
    }
  });

  app.post('/api/upload/avatar', isLogin, avatarUpload.single('avatar'), async (req, res) => {
    try {
      if (!req.file) {
        return res.json({ success: false, message: '没有上传头像' });
      }

      const avatarUrl = `/uploads/avatars/${req.file.filename}`;
      await pool.query('UPDATE users SET avatar = ? WHERE id = ?', [avatarUrl, req.session.user.id]);
      req.session.user.avatar = avatarUrl;

      res.json({ success: true, message: '头像上传成功', avatarUrl });
    } catch (err) {
      console.error('头像上传失败:', err.message);
      res.status(500).json({ success: false, message: '头像上传失败: ' + err.message });
    }
  });
}

module.exports = registerProfileAvatarUploadRoute;
