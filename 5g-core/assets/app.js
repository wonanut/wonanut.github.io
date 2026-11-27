/* 5G 核心网课程站 · 交互 */
(function () {
  var TOTAL = 8;
  var KEY_PROGRESS = '5gc-progress';
  var KEY_THEME = '5gc-theme';

  /* ---------- 主题 ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var btn = document.getElementById('themeBtn');
    if (btn) btn.textContent = t === 'dark' ? '☀ 切换到浅色' : '☾ 切换到深色';
  }
  var savedTheme = null;
  try { savedTheme = localStorage.getItem(KEY_THEME); } catch (e) {}
  if (!savedTheme) {
    savedTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  applyTheme(savedTheme);

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-action="theme"]');
    if (t) {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY_THEME, next); } catch (er) {}
      applyTheme(next);
    }
  });

  /* ---------- 进度 ---------- */
  function readProgress() {
    try { return JSON.parse(localStorage.getItem(KEY_PROGRESS) || '{}'); } catch (e) { return {}; }
  }
  function writeProgress(p) {
    try { localStorage.setItem(KEY_PROGRESS, JSON.stringify(p)); } catch (e) {}
  }
  function paintProgress() {
    var p = readProgress();
    var n = 0;
    for (var i = 1; i <= TOTAL; i++) {
      var k = (i < 10 ? '0' : '') + i;
      if (p[k]) n++;
    }
    var pct = Math.round((n / TOTAL) * 100);
    document.querySelectorAll('[data-progress-text]').forEach(function (el) {
      el.textContent = '已学 ' + n + ' / ' + TOTAL + ' 门课';
    });
    document.querySelectorAll('[data-progress-bar]').forEach(function (el) {
      el.style.width = pct + '%';
    });
    document.querySelectorAll('[data-progress-pct]').forEach(function (el) {
      el.textContent = pct + '%';
    });
    document.querySelectorAll('[data-lesson-card]').forEach(function (el) {
      el.classList.toggle('done', !!p[el.getAttribute('data-lesson-card')]);
    });
    document.querySelectorAll('[data-side-item]').forEach(function (el) {
      el.classList.toggle('done', !!p[el.getAttribute('data-side-item')]);
    });
    var btn = document.getElementById('doneBtn');
    if (btn) {
      var id = btn.getAttribute('data-lesson');
      var on = !!p[id];
      btn.classList.toggle('done-on', on);
      btn.textContent = on ? '✓ 已标记完成（点击取消）' : '标记本课完成';
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#doneBtn');
    if (!b) return;
    var id = b.getAttribute('data-lesson');
    var p = readProgress();
    if (p[id]) delete p[id]; else p[id] = true;
    writeProgress(p);
    paintProgress();
  });

  /* ---------- 移动端侧栏 ---------- */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-action="menu"]')) {
      document.body.classList.toggle('nav-open');
    }
    if (e.target.closest && (e.target.closest('.scrim') || e.target.closest('.side-nav a'))) {
      document.body.classList.remove('nav-open');
    }
  });

  /* ---------- 阅读进度条 ---------- */
  var bar = document.getElementById('readBar');
  if (bar) {
    var onScroll = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      bar.style.width = pct + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  paintProgress();
})();
