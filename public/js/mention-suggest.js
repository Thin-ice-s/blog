// @提及自动补全前端组件
(function() {
  if (window.mentionSuggestLoaded) return;
  window.mentionSuggestLoaded = true;

  let suggestBox = null;
  let activeTextarea = null;
  let mentionUsers = [];

  function createSuggestBox() {
    const box = document.createElement('div');
    box.id = 'mentionSuggestBox';
    box.style.cssText = 'display:none;position:absolute;background:#fff;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,0.12);max-height:200px;overflow-y:auto;z-index:1000;min-width:200px;';
    document.body.appendChild(box);
    return box;
  }

  document.addEventListener('DOMContentLoaded', function() {
    suggestBox = createSuggestBox();

    document.addEventListener('input', function(e) {
      const ta = e.target;
      if (ta.tagName !== 'TEXTAREA' && !(ta.tagName === 'INPUT' && ta.type === 'text')) return;

      const text = ta.value;
      const pos = ta.selectionStart;
      const before = text.substring(0, pos);

      const atMatch = before.match(/@([A-Za-z0-9_]+)$/);
      if (!atMatch) {
        suggestBox.style.display = 'none';
        return;
      }

      const term = atMatch[1];
      if (term.length < 1) {
        suggestBox.style.display = 'none';
        return;
      }

      activeTextarea = ta;
      fetchSuggestions(term, ta);
    });

    document.addEventListener('click', function(e) {
      if (suggestBox && !suggestBox.contains(e.target)) {
        suggestBox.style.display = 'none';
      }
    });

    document.addEventListener('blur', function(e) {
      if (e.target.tagName === 'TEXTAREA' || (e.target.tagName === 'INPUT' && e.target.type === 'text')) {
        setTimeout(() => { if (suggestBox) suggestBox.style.display = 'none'; }, 200);
      }
    }, true);
  });

  async function fetchSuggestions(term, ta) {
    try {
      const res = await fetch('/api/users/suggest?q=' + encodeURIComponent(term));
      const data = await res.json();
      if (!data.success || !data.users.length) {
        suggestBox.style.display = 'none';
        return;
      }
      mentionUsers = data.users;
      renderBox(ta);
    } catch (err) {
      suggestBox.style.display = 'none';
    }
  }

  function renderBox(ta) {
    const rect = ta.getBoundingClientRect();
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    const scrollX = window.pageXOffset || document.documentElement.scrollLeft || 0;
    const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    const x = Math.max(scrollX + 12, Math.min(rect.left + scrollX, scrollX + viewportWidth - 260));
    const y = Math.max(scrollY + 12, Math.min(rect.bottom + scrollY + 8, scrollY + viewportHeight - 220));

    const header = document.createElement('div');
    header.style.cssText = 'padding:8px 12px;font-size:12px;color:#999;border-bottom:1px solid #eee;';
    header.textContent = '选择用户';
    suggestBox.replaceChildren(header);

    mentionUsers.forEach(u => {
      const item = document.createElement('div');
      item.style.cssText = 'padding:8px 12px;cursor:pointer;display:flex;align-items:center;gap:8px;transition:background 0.15s;';

      const avatar = document.createElement('span');
      avatar.style.cssText = 'width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#667eea,#764ba2);display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:700;flex-shrink:0;';
      avatar.textContent = (u.nickname || u.username).charAt(0).toUpperCase();

      const textWrap = document.createElement('span');
      const name = document.createElement('strong');
      name.textContent = u.nickname || u.username;
      const handle = document.createElement('span');
      handle.style.cssText = 'color:#999;font-size:12px;margin-left:6px;';
      handle.textContent = '@' + u.username;

      textWrap.appendChild(name);
      textWrap.appendChild(handle);
      item.appendChild(avatar);
      item.appendChild(textWrap);
      item.onmouseenter = function() { this.style.background = '#f5f5f5'; };
      item.onmouseleave = function() { this.style.background = 'transparent'; };
      item.onclick = function() { insertMention(u); };
      suggestBox.appendChild(item);
    });

    suggestBox.style.display = 'block';
    suggestBox.style.top = y + 'px';
    suggestBox.style.left = x + 'px';
  }

  function insertMention(user) {
    if (!activeTextarea) return;
    const text = activeTextarea.value;
    const pos = activeTextarea.selectionStart;
    const before = text.substring(0, pos);
    const after = text.substring(pos);

    const replaced = before.replace(/@[A-Za-z0-9_]*$/, `@${user.username} `);
    activeTextarea.value = replaced + after;
    activeTextarea.selectionStart = activeTextarea.selectionEnd = replaced.length;
    activeTextarea.focus();
    suggestBox.style.display = 'none';
  }
})();
