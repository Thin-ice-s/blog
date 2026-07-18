// 个人中心的文件上传接口：处理资料文件上传，并返回可直接渲染的访问地址。
const multer = require('multer');
const { createProfileContext, createUploadStorage } = require('./shared');

function registerProfileFileUploadRoute(app, pool, helpers = {}) {
  const { isLogin } = createProfileContext(helpers);

  const fileUpload = multer({
    storage: createUploadStorage('files', (req, file, cb) => {
      const ext = require('path').extname(file.originalname || '');
      cb(null, `file_${Date.now()}_${Math.floor(Math.random() * 1000)}${ext}`);
    }),
    limits: { fileSize: 10 * 1024 * 1024 }
  });

  app.post('/api/upload/file', isLogin, fileUpload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.json({ success: false, message: '没有上传文件' });
      }

      const fileUrl = `/uploads/files/${req.file.filename}`;
      res.json({
        success: true,
        message: '文件上传成功',
        fileUrl,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype
      });
    } catch (err) {
      console.error('文件上传失败:', err.message);
      res.status(500).json({ success: false, message: '文件上传失败: ' + err.message });
    }
  });
}

module.exports = registerProfileFileUploadRoute;
