const fs = require('fs/promises');
const sharp = require('sharp');

function buildWatermarkSvg(text = '图片来自 sudocg.top') {
  const safeText = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return Buffer.from(`
    <svg width="1200" height="180" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="wmBg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="#0f172a" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#1d4ed8" stop-opacity="0.35"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1200" height="180" rx="24" fill="url(#wmBg)" opacity="0.72"/>
      <text x="54" y="82" font-size="34" fill="#ffffff" fill-opacity="0.92" font-family="Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif" font-weight="700">${safeText}</text>
      <text x="54" y="128" font-size="22" fill="#e2e8f0" fill-opacity="0.82" font-family="Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif">sudocg社区</text>
    </svg>
  `);
}

async function applyImageWatermark(filePath, options = {}) {
  const sourceBuffer = await fs.readFile(filePath);
  const image = sharp(sourceBuffer, { failOnError: false });
  const metadata = await image.metadata();
  const text = options.text || '图片来自 sudocg.top';
  const watermark = buildWatermarkSvg(text);
  const format = metadata.format || 'png';

  let output = image.composite([
    {
      input: watermark,
      gravity: 'southeast'
    }
  ]);

  if (format === 'jpeg' || format === 'jpg') {
    output = output.jpeg({ quality: 88, mozjpeg: true });
  } else if (format === 'png') {
    output = output.png({ compressionLevel: 9 });
  } else if (format === 'webp') {
    output = output.webp({ quality: 88 });
  } else if (format === 'avif') {
    output = output.avif({ quality: 60 });
  } else {
    output = output.png({ compressionLevel: 9 });
  }

  const result = await output.toBuffer();
  await fs.writeFile(filePath, result);
  return {
    width: metadata.width || 0,
    height: metadata.height || 0,
    format
  };
}

module.exports = {
  applyImageWatermark
};
