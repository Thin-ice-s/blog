// 表情选择器前端组件 — 支持 textarea 和 input
(function() {
  if (window.emojiPickerLoaded) return;
  window.emojiPickerLoaded = true;

  let emojiData = null;
  let activePicker = null;
  const DISPLAY_LIMIT_PER_CATEGORY = 24;
  const PANEL_MARGIN = 8;
  const PANEL_WIDTH = 320;
  const PANEL_MAX_HEIGHT = 340;

  fetch('/api/emojis').then(r => r.json()).then(data => {
    if (data.success) emojiData = data.emojis;
  });

  function createPicker() {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'display:none;position:fixed;inset:0;z-index:999;';
    overlay.onclick = function(e) { if (e.target === this) hidePicker(); };

    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.15);width:min(' + PANEL_WIDTH + 'px, calc(100vw - 16px));max-height:min(' + PANEL_MAX_HEIGHT + 'px, calc(100vh - 16px));z-index:1000;overflow:hidden;display:flex;flex-direction:column;';

    const tabs = document.createElement('div');
    tabs.style.cssText = 'display:flex;border-bottom:1px solid #eee;overflow-x:auto;flex-shrink:0;';

    const content = document.createElement('div');
    content.style.cssText = 'overflow-y:auto;padding:10px;flex:1;display:flex;flex-direction:column;gap:10px;';

    panel.appendChild(tabs);
    panel.appendChild(content);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    return { overlay, panel, tabs, content };
  }

  function showPicker(targetInput, triggerEl) {
    hidePicker();
    const { overlay, panel, tabs, content } = createPicker();
    activePicker = { overlay, panel, tabs, content, targetInput };

    if (!emojiData || !emojiData.length) {
      content.innerHTML = '<div style="text-align:center;padding:20px;color:#999;">加载中...</div>';
    } else {
      renderCategory(0, content, tabs, targetInput);
      renderTabs(tabs, content, targetInput);
    }

    const rect = triggerEl.getBoundingClientRect();
    const panelWidth = Math.min(PANEL_WIDTH, window.innerWidth - (PANEL_MARGIN * 2));
    const panelHeight = Math.min(PANEL_MAX_HEIGHT, window.innerHeight - (PANEL_MARGIN * 2));
    const spaceBelow = window.innerHeight - rect.bottom - PANEL_MARGIN;
    const spaceAbove = rect.top - PANEL_MARGIN;
    const openAbove = spaceBelow < panelHeight && spaceAbove > spaceBelow;
    const top = openAbove ? Math.max(PANEL_MARGIN, rect.top - panelHeight - 4) : rect.bottom + 4;
    const left = Math.min(Math.max(PANEL_MARGIN, rect.left), window.innerWidth - panelWidth - PANEL_MARGIN);
    panel.style.width = panelWidth + 'px';
    panel.style.maxHeight = panelHeight + 'px';
    panel.style.top = top + 'px';
    panel.style.left = left + 'px';

    overlay.style.display = 'block';
    panel.style.display = 'flex';
  }

  function hidePicker() {
    if (activePicker) {
      activePicker.overlay.remove();
      activePicker = null;
    }
  }

  function renderTabs(tabs, content, targetInput) {
    tabs.innerHTML = '';
    getDisplayEmojiData().forEach((cat, i) => {
      const tab = document.createElement('button');
      tab.textContent = cat.items[0] || '😊';
      tab.title = cat.category;
      tab.style.cssText = 'flex-shrink:0;padding:8px 12px;border:none;background:none;cursor:pointer;font-size:18px;opacity:0.5;transition:all 0.2s;';
      tab.dataset.index = i;
      if (i === 0) tab.style.opacity = '1';
      tab.onclick = function() {
        tabs.querySelectorAll('button').forEach(b => b.style.opacity = '0.5');
        this.style.opacity = '1';
        renderCategory(i, content, tabs, targetInput);
      };
      tabs.appendChild(tab);
    });
  }

  function renderCategory(index, content, tabs, targetInput) {
    const cat = getDisplayEmojiData()[index];
    if (!cat) return;
    const header = document.createElement('div');
    header.textContent = cat.category;
    header.style.cssText = 'font-size:12px;color:#999;font-weight:600;';

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(7,1fr);gap:3px;';

    cat.items.forEach(emoji => {
      const el = document.createElement('span');
      el.textContent = emoji;
      el.style.cssText = 'font-size:22px;cursor:pointer;padding:3px;border-radius:6px;text-align:center;transition:background 0.15s;';
      el.onmouseenter = function() { this.style.background = '#f0f0f0'; };
      el.onmouseleave = function() { this.style.background = 'transparent'; };
      el.onclick = function() {
        insertEmoji(emoji, targetInput);
        hidePicker();
      };
      grid.appendChild(el);
    });

    content.innerHTML = '';
    content.appendChild(header);
    content.appendChild(grid);
  }

  function getDisplayEmojiData() {
    return (emojiData || []).map(cat => ({
      category: cat.category,
      items: (cat.items || []).slice(0, DISPLAY_LIMIT_PER_CATEGORY)
    }));
  }

  function insertEmoji(emoji, targetInput) {
    const input = document.querySelector(targetInput);
    if (!input) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const text = input.value;
    input.value = text.substring(0, start) + emoji + text.substring(end);
    input.selectionStart = input.selectionEnd = start + emoji.length;
    input.focus();
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // 自动附加表情触发按钮到所有输入框
  function attachEmojiToInput(input) {
    if (input.dataset.emojiAttached) return;
    if (input.dataset.emojiSkip === 'true') return;
    input.dataset.emojiAttached = 'true';

    const id = input.id || 'emoji-target-' + Math.random().toString(36).slice(2);
    input.id = id;

    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative;display:inline-block;width:100%;';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);

    const trigger = document.createElement('span');
    trigger.textContent = '😊';
    trigger.title = '插入表情';
    trigger.style.cssText = 'position:absolute;right:8px;bottom:8px;cursor:pointer;font-size:20px;line-height:1;z-index:5;opacity:0.6;transition:opacity 0.2s;';
    trigger.onmouseenter = function() { this.style.opacity = '1'; };
    trigger.onmouseleave = function() { this.style.opacity = '0.6'; };
    trigger.onclick = function(e) { e.preventDefault(); e.stopPropagation(); showPicker('#' + id, this); };
    wrap.appendChild(trigger);
  }

  // 扫描并附加所有匹配的输入框
  function scanAndAttach() {
    const targets = document.querySelectorAll(
      'textarea[name="content"], textarea.message-input, .comment-input textarea, ' +
      '#commentContent, .reply-textarea, #chatInput:not([data-emoji-skip="true"]), .message-input'
    );
    targets.forEach(attachEmojiToInput);
  }

  // 在 DOM 加载完成后立即执行
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scanAndAttach);
  } else {
    scanAndAttach();
  }

  // 额外监听动态添加的输入框
  const observer = new MutationObserver(() => {
    const unprocessed = document.querySelectorAll(
      'textarea[name="content"], textarea.message-input, #commentContent, #chatInput:not([data-emoji-attached]):not([data-emoji-skip="true"])'
    );
    unprocessed.forEach(attachEmojiToInput);
  });
  observer.observe(document.body, { childList: true, subtree: true });

  window.addEventListener('resize', hidePicker);
  window.addEventListener('scroll', hidePicker, true);
})();
