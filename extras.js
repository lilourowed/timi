// extras.js - barra de progresso do scroll + voltar ao topo (traduzido)
(function () {
  'use strict';
  var bar = document.createElement('div'); bar.id = 'xt-progress';
  var top = document.createElement('button');
  top.id = 'xt-top'; top.type = 'button'; top.textContent = '\u2191';
  top.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
  document.body.appendChild(bar); document.body.appendChild(top);

  // texto do botao na lingua atual
  function label() {
    var I = window.SEIIER_I18N, l = document.documentElement.lang;
    var d = I && (I.dict[l] || I.dict.en);
    top.setAttribute('aria-label', (d && d.backTop) || 'Back to top');
  }
  label();
  document.addEventListener('seiier:lang', label);

  var fab = document.getElementById('fab'), tm;
  var busy = false;
  window.addEventListener('scroll', function () {
    if (busy) return; busy = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - innerHeight, y = scrollY;
      bar.style.width = (h > 0 ? Math.min(100, y / h * 100) : 0) + '%';
      top.classList.toggle('show', y > 600);
      // botao DM encolhe enquanto fazes scroll (nao tapa o texto)
      if (fab && y > 150) {
        fab.classList.add('mini'); clearTimeout(tm);
        tm = setTimeout(function () { fab.classList.remove('mini'); }, 900);
      }
      busy = false;
    });
  }, { passive: true });

  // ===== temas: botao ao lado do idioma =====
  var THEMES = [
    { id: 'neon',     name: 'Neon',     dark: true,  bg: '#1A0B1E', sw: 'linear-gradient(135deg,#FF2E88,#FFB020)' },
    { id: 'aurora',   name: 'Aurora',   dark: true,  bg: '#04141A', sw: 'linear-gradient(135deg,#14E1B5,#3EA8FF)' },
    { id: 'gold',     name: 'Gold',     dark: true,  bg: '#0A0907', sw: 'linear-gradient(135deg,#F7D774,#B8791A)' },
    { id: 'daylight', name: 'Daylight', dark: false, bg: '#FFF6EE', sw: 'linear-gradient(135deg,#FF6B3D,#FFC247)' },
    { id: 'ocean',    name: 'Ocean',    dark: false, bg: '#EDF5FF', sw: 'linear-gradient(135deg,#2F7BFF,#3DD9C0)' }
  ];
  var tBtn = document.getElementById('themeBtn'), tMenu = document.getElementById('themeMenu');
  if (tBtn && tMenu) {
    var DEF = (window.SEIIER_THEME && window.SEIIER_THEME.default) || 'neon';
    var cur = DEF;
    try { cur = localStorage.getItem('seiier_theme') || DEF; } catch (e) {}
    var tr = function (k, fb) {
      var I = window.SEIIER_I18N, l = document.documentElement.lang, d = I && (I.dict[l] || I.dict.en);
      return (d && d[k]) || (I && I.dict.en[k]) || fb;
    };
    var findT = function (id) { return THEMES.filter(function (t) { return t.id === id; })[0] || THEMES[0]; };
    var closeT = function () { tMenu.hidden = true; tBtn.setAttribute('aria-expanded', 'false'); };
    var renderT = function () {
      tBtn.setAttribute('aria-label', tr('theme', 'Theme')); tBtn.title = tr('theme', 'Theme');
      tMenu.innerHTML = THEMES.map(function (t) {
        return '<button type="button" class="theme-opt" role="menuitemradio" aria-checked="' + (t.id === cur) + '" data-t="' + t.id + '">' +
          '<i class="sw" style="background:' + t.sw + '"></i><span>' + t.name + '</span><small>' + tr(t.dark ? 'themeDark' : 'themeLight', t.dark ? 'Dark' : 'Light') + '</small></button>';
      }).join('');
    };
    var applyT = function (id, save) {
      var t = findT(id); cur = t.id;
      if (t.id === 'neon') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', t.id);
      var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t.bg);
      if (save) { try { localStorage.setItem('seiier_theme', t.id); } catch (e) {} }
      renderT();
    };
    tBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = tMenu.hidden; tMenu.hidden = !open; tBtn.setAttribute('aria-expanded', String(open));
    });
    tMenu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      applyT(b.getAttribute('data-t'), true); closeT();
    });
    document.addEventListener('click', function (e) { if (!tMenu.hidden && !e.target.closest('.theme')) closeT(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeT(); });
    document.addEventListener('seiier:lang', renderT);
    applyT(cur, false);
  }
})();
