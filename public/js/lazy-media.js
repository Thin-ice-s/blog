(function () {
  if (window.forumLazyMediaLoaded) return;
  window.forumLazyMediaLoaded = true;

  var observer = null;

  function setBackground(el) {
    if (!el || el.dataset.lazyLoaded === '1') return;
    var bg = el.getAttribute('data-bg');
    if (!bg) return;
    el.style.backgroundImage = 'url("' + bg.replace(/"/g, '\\"') + '")';
    el.dataset.lazyLoaded = '1';
    el.classList.add('is-lazy-loaded');
    el.removeAttribute('data-bg');
  }

  function setImageSrc(img) {
    if (!img || img.dataset.lazyLoaded === '1') return;
    var src = img.getAttribute('data-lazy-src') || img.getAttribute('data-src');
    if (!src) return;
    img.src = src;
    img.dataset.lazyLoaded = '1';
    img.removeAttribute('data-lazy-src');
    img.removeAttribute('data-src');
  }

  function observeNodes(nodes) {
    if (!nodes || nodes.length === 0) return;
    if ('IntersectionObserver' in window) {
      nodes.forEach(function (node) {
        if (!node || node.dataset.lazyObserved === '1') return;
        node.dataset.lazyObserved = '1';
        observer.observe(node);
      });
      return;
    }
    nodes.forEach(function (node) {
      if (node.hasAttribute('data-bg')) setBackground(node);
      else setImageSrc(node);
    });
  }

  function scan(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var bgElements = Array.prototype.slice.call(scope.querySelectorAll('[data-bg]'));
    var imgElements = Array.prototype.slice.call(scope.querySelectorAll('img[data-lazy-src], img[data-src]'));
    observeNodes(bgElements.concat(imgElements));
  }

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (entry.target.hasAttribute('data-bg')) {
          setBackground(entry.target);
        } else {
          setImageSrc(entry.target);
        }
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '180px 0px' });
  }

  window.forumLazyMediaRefresh = function (root) {
    scan(root || document);
  };

  scan(document);

  if ('MutationObserver' in window) {
    var mutationObserver = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        Array.prototype.forEach.call(mutation.addedNodes || [], function (node) {
          if (!node || node.nodeType !== 1) return;
          if (node.matches && (node.matches('[data-bg]') || node.matches('img[data-lazy-src], img[data-src]'))) {
            observeNodes([node]);
          }
          scan(node);
        });
      });
    });
    mutationObserver.observe(document.documentElement || document.body, { childList: true, subtree: true });
  }

  window.addEventListener('load', function () {
    scan(document);
  }, { once: true });
})();
