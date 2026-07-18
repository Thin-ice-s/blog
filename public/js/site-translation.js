(function () {
  const BUTTON_ID = 'translateToggleBtn';
  const TRANSLATE_SCRIPT_URL = 'https://cdn.staticfile.net/translate.js/3.12.0/translate.js';
  const LOCAL_LANGUAGE = 'chinese_simplified';
  const SERVICE_NAME = 'client.edge';

  let translateScriptPromise = null;

  function getBrowserLanguage() {
    const raw = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (raw.startsWith('zh')) return 'zh';
    if (raw.startsWith('en')) return 'en';
    return 'zh';
  }

  function getTargetLanguage() {
    return getBrowserLanguage() === 'zh' ? 'en' : 'zh';
  }

  function getButtonLabel(targetLang) {
    return targetLang === 'en' ? 'Translate' : '翻译';
  }

  function getButtonTitle(targetLang) {
    return targetLang === 'en' ? 'Translate page to English' : '翻译当前页面为中文';
  }

  function getTranslateLanguageCode(targetLang) {
    return targetLang === 'en' ? 'english' : 'chinese_simplified';
  }

  function loadTranslateScript() {
    if (window.translate) {
      return Promise.resolve(window.translate);
    }

    if (translateScriptPromise) {
      return translateScriptPromise;
    }

    translateScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-translate-runtime="true"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.translate), { once: true });
        existing.addEventListener('error', () => reject(new Error('translate.js 加载失败')), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = TRANSLATE_SCRIPT_URL;
      script.async = true;
      script.dataset.translateRuntime = 'true';
      script.onload = () => resolve(window.translate);
      script.onerror = () => reject(new Error('translate.js 加载失败'));
      document.head.appendChild(script);
    });

    return translateScriptPromise;
  }

  function configureTranslateService() {
    if (!window.translate) return false;

    try {
      if (window.translate.language && typeof window.translate.language.setLocal === 'function') {
        window.translate.language.setLocal(LOCAL_LANGUAGE);
      }
      if (window.translate.service && typeof window.translate.service.use === 'function') {
        window.translate.service.use(SERVICE_NAME);
      }
      return true;
    } catch (error) {
      console.warn('翻译服务初始化失败:', error);
      return false;
    }
  }

  function updateTranslateButton() {
    const btn = document.getElementById(BUTTON_ID);
    if (!btn) return;

    const targetLang = getTargetLanguage();
    btn.textContent = getButtonLabel(targetLang);
    btn.title = getButtonTitle(targetLang);
    btn.setAttribute('aria-label', getButtonTitle(targetLang));
    btn.setAttribute('data-translate-target', targetLang);
  }

  function toggleSiteTranslation(event) {
    if (event) event.preventDefault();

    const targetLang = getTargetLanguage();
    updateTranslateButton();

    loadTranslateScript()
      .then(() => {
        if (!configureTranslateService()) {
          throw new Error('翻译服务不可用');
        }

        const languageCode = getTranslateLanguageCode(targetLang);
        if (window.translate && typeof window.translate.changeLanguage === 'function') {
          window.translate.changeLanguage(languageCode);
          return;
        }

        if (window.translate && typeof window.translate.execute === 'function') {
          window.translate.execute();
          return;
        }

        throw new Error('翻译接口未就绪');
      })
      .catch((error) => {
        console.error('翻译失败:', error);
        alert('翻译服务暂时不可用，请稍后重试');
      });
  }

  window.toggleSiteTranslation = toggleSiteTranslation;
  window.updateTranslateButton = updateTranslateButton;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateTranslateButton, { once: true });
  } else {
    updateTranslateButton();
  }

  loadTranslateScript()
    .then(() => {
      configureTranslateService();
    })
    .catch((error) => {
      console.warn('翻译脚本预加载失败:', error);
    });
})();
