const fs = require('fs');
const path = require('path');

function formatFileSize(bytes) {
  const size = Number(bytes);
  if (!Number.isFinite(size) || size < 0) return '';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  return `${(size / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|\/|data:image\/)/i.test(raw)) return raw;
  return '';
}

function isRenderableMediaUrl(url) {
  const raw = sanitizeUrl(url);
  if (!raw) return false;
  if (/^(https?:\/\/|data:image\/)/i.test(raw)) return true;

  if (raw.startsWith('/')) {
    const filePath = path.join(__dirname, '..', 'public', raw.replace(/^\/+/, ''));
    return fs.existsSync(filePath);
  }

  return false;
}

function parseVideoUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return null;

  const bilibiliBV = raw.match(/(?:https?:\/\/)?(?:www\.)?bilibili\.com\/video\/(BV[\w]+)/i);
  if (bilibiliBV) {
    return {
      provider: 'bilibili',
      videoId: bilibiliBV[1],
      embedUrl: `https://player.bilibili.com/player.html?bvid=${bilibiliBV[1]}`,
      title: 'Bilibili 视频',
      externalUrl: raw,
    };
  }

  const bilibiliAV = raw.match(/(?:https?:\/\/)?(?:www\.)?bilibili\.com\/video\/(av\d+)/i);
  if (bilibiliAV) {
    const videoId = bilibiliAV[1].replace('av', '');
    return {
      provider: 'bilibili',
      videoId,
      embedUrl: `https://player.bilibili.com/player.html?aid=${videoId}`,
      title: 'Bilibili 视频',
      externalUrl: raw,
    };
  }

  const youtube = raw.match(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/i);
  if (youtube) {
    return {
      provider: 'youtube',
      videoId: youtube[1],
      embedUrl: `https://www.youtube.com/embed/${youtube[1]}`,
      title: 'YouTube 视频',
      externalUrl: raw,
    };
  }

  const tencent = raw.match(/(?:https?:\/\/)?(?:v\.qq\.com\/(?:x\/)?(?:cover\/[^/]+\/)?|https?:\/\/v\.qq\.com\/x\/page\/)([\w]+)/i);
  if (tencent) {
    return {
      provider: 'tencent',
      videoId: tencent[1],
      embedUrl: `https://v.qq.com/txp/iframe/player.html?vid=${tencent[1]}`,
      title: '腾讯视频',
      externalUrl: raw,
    };
  }

  const vimeo = raw.match(/(?:https?:\/\/)?(?:www\.)?vimeo\.com\/(\d+)/i);
  if (vimeo) {
    return {
      provider: 'vimeo',
      videoId: vimeo[1],
      embedUrl: `https://player.vimeo.com/video/${vimeo[1]}`,
      title: 'Vimeo 视频',
      externalUrl: raw,
    };
  }

  const youku = raw.match(/(?:https?:\/\/)?(?:v\.)?youku\.com\/v_show\/id_([A-Za-z0-9=]+)/i);
  if (youku) {
    return {
      provider: 'youku',
      videoId: youku[1],
      embedUrl: `https://player.youku.com/embed/${youku[1]}`,
      title: '优酷视频',
      externalUrl: raw,
    };
  }

  return {
    provider: 'link',
    videoId: '',
    embedUrl: '',
    title: '外部视频链接',
    externalUrl: raw,
  };
}

function getVideoThumbnailUrl(url) {
  const info = parseVideoUrl(url);
  if (!info || !info.videoId) return '';
  if (info.provider === 'youtube') {
    return `https://img.youtube.com/vi/${info.videoId}/hqdefault.jpg`;
  }
  return '';
}

function deriveCoverImageFromBlocks(blocks) {
  let list = blocks;
  if (typeof list === 'string') {
    try {
      list = JSON.parse(list);
    } catch (err) {
      list = [];
    }
  }

  if (!Array.isArray(list)) return '';

  for (const block of list) {
    if (!block || typeof block !== 'object') continue;
    if (block.type === 'image' && block.imageUrl) {
      const imageUrl = sanitizeUrl(block.imageUrl);
      if (imageUrl) return imageUrl;
    }
    if (block.type === 'compare') {
      if (block.leftImage) {
        const leftImage = sanitizeUrl(block.leftImage);
        if (leftImage) return leftImage;
      }
      if (block.rightImage) {
        const rightImage = sanitizeUrl(block.rightImage);
        if (rightImage) return rightImage;
      }
    }
    if (block.type === 'video' && block.videoUrl) {
      const thumbnail = getVideoThumbnailUrl(block.videoUrl);
      if (thumbnail) return thumbnail;
    }
  }

  return '';
}

function renderVideoEmbedHTML(url) {
  const info = parseVideoUrl(url);
  if (!info) {
    return '<div style="padding:20px;background:#f5f5f5;border-radius:8px;color:#999;">未设置视频链接</div>';
  }

  if (info.embedUrl) {
    return `<div class="block-video"><iframe src="${escapeHtml(info.embedUrl)}" allowfullscreen loading="lazy"></iframe></div>`;
  }

  const safeHref = sanitizeUrl(info.externalUrl);
  const linkHtml = safeHref
    ? `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer" style="color:#667eea;text-decoration:none;font-weight:600;word-break:break-all;">${escapeHtml(info.externalUrl)}</a>`
    : `<span style="color:#999;word-break:break-all;">${escapeHtml(info.externalUrl)}</span>`;

  return `<div style="padding:18px 20px;background:#f5f5f5;border-radius:8px;display:flex;flex-direction:column;gap:8px;">
    <div style="color:#666;font-size:13px;">当前链接暂不支持内嵌播放，可直接打开：</div>
    ${linkHtml}
  </div>`;
}

module.exports = {
  formatFileSize,
  sanitizeUrl,
  isRenderableMediaUrl,
  parseVideoUrl,
  getVideoThumbnailUrl,
  deriveCoverImageFromBlocks,
  renderVideoEmbedHTML,
};
