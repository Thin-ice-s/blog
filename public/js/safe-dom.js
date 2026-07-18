(function () {
  if (window.forumSafeDom) return;
  window.forumSafeDom = true;

  const SAFE_URL_RE = /^(https?:\/\/|\/|data:image\/)/i;
  const SAFE_COLOR_RE = /^(#[0-9a-f]{3,8}|rgb[a]?\([^)]+\)|hsl[a]?\([^)]+\)|[a-z]+)$/i;

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    return SAFE_URL_RE.test(raw) ? raw : '';
  }

  function safeColor(value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    return SAFE_COLOR_RE.test(raw) ? raw : '';
  }

  function setMessage(target, message, type) {
    if (!target) return;
    target.textContent = '';
    const icon = document.createElement('span');
    icon.textContent = type === 'error' ? '❌' : '✅';
    const text = document.createElement('span');
    text.textContent = message;
    target.appendChild(icon);
    target.appendChild(text);
  }

  window.forumEscapeHtml = escapeHtml;
  window.forumSafeUrl = safeUrl;
  window.forumSafeColor = safeColor;
  window.forumSetMessage = setMessage;
})();
