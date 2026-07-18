const path = require('path');
const multer = require('multer');
const { createProfileContext, createUploadStorage } = require('./shared');
const { applyImageWatermark } = require('../../utils/image-watermark');

function registerProfileImageUploadRoute(app, pool, helpers = {}) {
  const { isLogin } = createProfileContext(helpers);

  const imageUpload = multer({
    storage: createUploadStorage('images', (req, file, cb) => {
      const ext = path.extname(file.originalname || '');
      cb(null, `img_${Date.now()}_${Math.floor(Math.random() * 1000)}${ext}`);
    }),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (file.mimetype && file.mimetype.startsWith('image/')) return cb(null, true);
      return cb(new Error('Only image files are supported'));
    }
  });

  app.post('/api/upload/image', isLogin, imageUpload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.json({ success: false, message: '未找到上传的图片文件' });
      }

      try {
        await applyImageWatermark(req.file.path, { text: '图片来自 sudocg.top' });
      } catch (watermarkErr) {
        console.warn('[UPLOAD IMAGE] watermark skipped:', watermarkErr.message);
      }

      const imageUrl = `/uploads/images/${req.file.filename}`;
      res.json({ success: true, imageUrl });
    } catch (err) {
      console.error('[UPLOAD IMAGE] failed:', err.message);
      res.status(500).json({ success: false, message: '图片上传失败：' + err.message });
    }
  });
}

module.exports = registerProfileImageUploadRoute;
