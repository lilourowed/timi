// (c) 2026 SEIIER - todos os direitos reservados - ID GS-A2C12364D562
// =====================================================
// app.js  -  cards, mensagem Telegram, PREVIEW e LINGUAS
// Depende de: videos.js, prices.js e i18n.js (carregados antes)
// A mensagem do Telegram esta em i18n.js (chave "message")
// =====================================================
var CONFIG = {
  telegram: 'SEIIER_XX',
  channelUrl: 'https://t.me/MEGAFOLDER_1',   // <- link do teu canal
  avatar: '',                                     // <- nome EXATO da tua foto de perfil, ex: 'perfil.jpg' ou 'img/eu.png' (vazio = procura sozinho)
  zangiUrl: 'https://services.zangi.com/dl/conversation/7378429233',                 // <- COLOCA AQUI O TEU LINK DO ZANGI (botoes ZANGI no inicio e no fim)
  menuMessage: 'Can I have MENU PLEASE!',          // mensagem dos botoes DM ACCESS (topo, menu, flutuante e Telegram do perfil)
  // mensagem de compra de reserva (a mensagem real vem do i18n.js, na lingua que a pessoa escolheu). {name} = nome da pasta, {method} = metodo de pagamento escolhido
  buyMessage: 'I have selected this file {name}. I want to purchase using this payment method: {method}',
  // METODOS DE PAGAMENTO (janela que abre ao tocar em Buy Now). name = o que vai na mensagem do Telegram
  // ic = icone | cls = cor (pm-paypal, pm-crypto, pm-binance, pm-cashapp, pm-pix, pm-remitly, pm-stripe) | sub = texto pequeno
  payments: [
    { name: 'PayPal',            sub: 'Continue with PayPal',         ic: 'P',        cls: 'pm-paypal' },
    { name: 'Crypto',            sub: 'Cryptocurrency payment',       ic: '\u20BF',  cls: 'pm-crypto' },
    { name: 'Binance Gift Card', sub: 'Gift card order',              ic: '\u25C6',  cls: 'pm-binance' },
    { name: 'Cash App',          sub: 'Where available',              ic: '$',        cls: 'pm-cashapp' },
    { name: 'PIX',               sub: 'Instant transfer (Brazil)',    ic: 'PIX',      cls: 'pm-pix' },
    { name: 'Remitly',           sub: 'Money transfer',               ic: 'R',        cls: 'pm-remitly' },
    { name: 'Stripe',            sub: 'When checkout is configured',  ic: '\u25AC',  cls: 'pm-stripe' }
  ],
  // PROMO na ULTIMA pasta: preco antigo riscado + preco novo com PROMO por baixo. promo: null = desliga
    promoPacks: {
    3:  { old: 60, now: 45 },
    8:  { old: 110, now: 70 },
    9: { old: 80, now: 50 },
    10: { old: 50, now: 35 },
    15: { old: 90, now: 50 },
    18: { old: 130, now: 80 },
    23: { old: 80, now: 50 },
    39: { old: 450, now: 330 }
  },
  // GIFTS: caixinha de presente por faixa de preco. A 1a faixa que o preco da pasta alcanca (de cima para baixo) decide quantos packs FREE (sorteado entre min e max em cada visita).
  // on:false = desliga | inMessage:true = o bonus vai na mensagem do Telegram | pastas abaixo da ultima faixa (ex.: $35/$40) nao tem presente
  gifts: { on: true, inMessage: true, tiers: [
    { from: 60, min: 3, max: 3 },   // $60 para cima  -> +3 packs
    { from: 45, min: 1, max: 2 }    // $45 a $59      -> +1 a +2 packs
  ] },
  defaultLang: 'en',                               // lingua principal (sempre ingles)
  proofFolder: 'proof/',                           // provas: proof/01.jpg (pasta 1), proof/01_2.jpg, proof/01_3.jpg ... (mais provas da pasta 1)
  proofMax: 10,                                    // maximo de provas por pasta (01.jpg, 01_2.jpg ... 01_10.jpg)
  mediaMax: 10,                                    // maximo de imagens por pasta no preview (05.jpg, 05_2.jpg ...)
  feedbackMax: 100,                                // CLIENT FEEDBACK (secao final): le proof/001.jpg, 002.jpg, 003.jpg ... ate este maximo
  feedback: [],                                    // (opcional) client feedback por link: ['img/fb1.jpg','img/fb2.jpg'] (vazio = le proof/001.jpg ...)
  autoDetect: false,                               // true = usa a lingua do telemovel na 1a visita
  useCovers: true                                  // false = estilo antigo: a LETRA inicial | true = usa capas (image / img/01.jpg)
};

// ---- GUARD embutido (assinatura digital) - parte essencial do app.js ----
// Se este bloco for removido, o site deixa de funcionar (SEIIER_SEC nao existe).
var SEIIER_SEC = (function () {
  'use strict';
  var PUB = /*PUB*/'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEYpS7xzY96CfAbon1BJxVPb5mmmSgdMJm9OIRZVRdoI1jH6vIqmakWvAK/F8kNkWmqDPY5R3oYI1TNJzFeYwe9Q=='/*END*/;                 // chave publica (escrita pelo sign.js)
  var DEV = ['localhost', '127.0.0.1', ''];   // so para testares em casa
  var host = String(location.hostname).toLowerCase();
  var M = null, dead = false;

  function dev() { return DEV.indexOf(host) > -1; }

  function corrupt() {                          // apaga a pagina
    if (dead) return; dead = true;
    try { window.SEIIER_DATA = null; } catch (e) {}
    try { document.documentElement.innerHTML = ''; } catch (e) {}
    if (M && M.dm) location.replace('https://t.me/' + M.dm);
  }
  function soft() {                             // 1a vez recarrega (cache velha), 2a apaga
    try {
      if (!sessionStorage.getItem('seiier_r')) { sessionStorage.setItem('seiier_r', '1'); location.reload(); return; }
    } catch (e) {}
    corrupt();
  }

  function b64(s) {
    var b = atob(s), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u;
  }
  function sha(t) {
    t = t.replace(/^\uFEFF/, '').replace(/\r/g, '');
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (d) {
      return Array.prototype.map.call(new Uint8Array(d), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }

  function good(h) {
    return ['https://t.me/' + M.dm, M.channelUrl].some(function (p) {
      return h === p || h.indexOf(p + '?') === 0 || h.indexOf(p + '/') === 0;
    });
  }
  function linksOk() {
    var a = document.querySelectorAll('a[href*="t.me"]');
    for (var i = 0; i < a.length; i++) if (!good(a[i].getAttribute('href') || '')) return false;
    return true;
  }
  function run() { if (M && (M.hosts.indexOf(host) < 0 || !linksOk())) corrupt(); }

  function verify() {
    if (!PUB || !window.fetch || !window.crypto || !crypto.subtle) return corrupt();
    fetch('site.sig.json', { cache: 'no-store' }).then(function (r) {
      if (r.status === 404) throw 'gone';
      if (!r.ok) throw 'net';
      return r.json();
    }).then(function (j) {
      return crypto.subtle.importKey('spki', b64(PUB), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
        .then(function (k) {
          return crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, b64(j.sig), new TextEncoder().encode(j.payload));
        })
        .then(function (ok) { if (!ok) throw 'bad'; return JSON.parse(j.payload); });
    }).then(function (m) {
      M = m;
      var c = window.CONFIG || {};
      if (m.hosts.indexOf(host) < 0) return corrupt();
      if (c.telegram !== m.dm || c.channelUrl !== m.channelUrl) return soft();
      run();
      return Promise.all(Object.keys(m.files).map(function (f) {
        return fetch(f, { cache: 'no-store' })
          .then(function (r) { return r.ok ? r.text() : null; })
          .then(function (t) { return t === null ? false : sha(t).then(function (h) { return h !== m.files[f]; }); })
          .catch(function () { return false; });
      })).then(function (bad) {
        if (bad.some(Boolean)) soft();
        else { try { sessionStorage.removeItem('seiier_r'); } catch (e) {} }
      });
    }).catch(function (e) {
      if (e === 'gone' || e === 'bad' || e instanceof SyntaxError) corrupt();
    });
  }

  function guard() {
    if (dev()) return true;
    verify();
    return !!PUB;
  }
  function watch() {
    if (dev()) return;
    setInterval(run, 2000);
    if (window.MutationObserver && document.body) {
      new MutationObserver(run).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] });
    }
  }
  return { guard: guard, watch: watch };
})();

(function () {
  'use strict';
  if (typeof SEIIER_SEC === 'undefined' || !SEIIER_SEC.guard()) return;   // protecao embutida
  var D = window.SEIIER_DATA;
  var I = window.SEIIER_I18N;
  var current = CONFIG.defaultLang;
  var view = { q: '', price: 0, sort: '' };   // pesquisa / filtro de preco / ordem
  var openN = 0;     // preview aberto (0 = nenhum)
  var locks = 0;     // janelas abertas (bloqueia o scroll da pagina)

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function lockScroll(on) {
    locks += on ? 1 : -1;
    if (locks < 0) locks = 0;
    document.body.style.overflow = locks ? 'hidden' : '';
  }

  // texto traduzido da interface (se faltar na lingua, usa ingles)
  function T(key) {
    return (I.dict[current] && I.dict[current][key]) || I.dict.en[key] || '';
  }

  // aceita texto simples OU objeto { en:'..', es:'..', ... } (title / desc)
  function pick(v, lang, fallback) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      return v[lang] || v.en || v[Object.keys(v)[0]] || fallback || '';
    }
    return v || fallback || '';
  }

  // aceita texto OU lista -> lista limpa
  function list(v) {
    return (Array.isArray(v) ? v : (v ? [v] : [])).map(function (s) { return String(s).trim(); }).filter(Boolean);
  }

  // ---------- links do Telegram ----------
  // mensagem de compra (sempre em ingles): I have selected this file <pasta>. I want to purchase using this payment method: <metodo>
    function buyUrl(refTitle, method, price) {
    var t = String(T('buyMsg') || CONFIG.buyMessage).replace('{name}', refTitle).replace('{method}', method);
    if (price) t += ' Price: $' + price;
    return 'https://t.me/' + CONFIG.telegram + '?text=' + encodeURIComponent(t);
  }
  function menuUrl() {
    return 'https://t.me/' + CONFIG.telegram + '?text=' + encodeURIComponent(T('menuMsg') || CONFIG.menuMessage);
  }

  // converte link normal do Mega (/file/ ou /folder/) para embed
  function toEmbed(u) {
    u = (u || '').trim();
    if (!u) return '';
    return u.replace('mega.nz/file/', 'mega.nz/embed/').replace('mega.nz/folder/', 'mega.nz/embed/');
  }

  // tag AUTOMATICA e FIXA em todos os cartoes
  var AUTO_TAGS = ['hot', 'new', 'best'];
  function pickTag(t, n) {
    t = String(t || '').toLowerCase();
    if (t === 'none') return '';
    if (AUTO_TAGS.indexOf(t) > -1) return t;
    var h = Math.imul(n ^ 366, 0x85EBCA6B);
    h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16;
    return AUTO_TAGS[(h >>> 0) % 3];
  }

  // POUCOS GIGAS: a descricao fala de 1GB ate 20GB (ou diz "poucos gigas") -> preco baixo ($35, ver prices.js)
  function txtOf(v) {
    if (v && typeof v === 'object' && !Array.isArray(v)) return Object.keys(v).map(function (k) { return v[k]; }).join(' ');
    return v ? String(v) : '';
  }
  function lowGigs(it) {
    var t = txtOf(it.desc) || txtOf(D.defaultDescription);
    var re = /(\d+(?:[.,]\d+)?)\s*(tb|gb|gigabytes?|gigas?|gigs?|mb)\b/gi, m, max = -1;
    while ((m = re.exec(t))) {
      var v = parseFloat(m[1].replace(',', '.')), u = m[2].toLowerCase();
      v = u === 'tb' ? v * 1000 : (u === 'mb' ? v / 1000 : v);
      if (v > max) max = v;
    }
    if (max >= 0) return max <= 20;
    return /poucos\s+gigas|few\s+gigs?|few\s+gb/i.test(t);
  }

  // GIFTS: procura a faixa do preco e sorteia os packs
  function giftFor(price) {
    var g = CONFIG.gifts;
    if (!g || !g.on) return 0;
    var t = (g.tiers || []).filter(function (x) { return price >= x.from; })
      .sort(function (x, y) { return y.from - x.from; })[0];
    if (!t) return 0;
    var lo = Math.max(1, t.min | 0 || 1), hi = Math.max(lo, t.max | 0 || lo);
    return lo + Math.floor(Math.random() * (hi - lo + 1));
  }
  function giftText(n) {
    return String(n === 1 ? T('giftOne') : T('giftMany')).replace('{n}', n);
  }
  function giftNote(b) {
    return (CONFIG.gifts && CONFIG.gifts.inMessage && b.gift) ? ' (+' + b.gift + ' FREE pack' + (b.gift > 1 ? 's' : '') + ')' : '';
  }

  // promo na ultima pasta + pastas do promoPacks
  function promoOn(n) {
    if (CONFIG.promoPacks && CONFIG.promoPacks[n]) return true;
    return !!(CONFIG.promo && n === D.items.length);
  }
  function promoOf(n) {
    return (CONFIG.promoPacks && CONFIG.promoPacks[n]) || CONFIG.promo;
  }

  // dados fixos de cada produto (nao dependem da lingua)
  var base = D.items.map(function (it, idx) {
    var n = idx + 1, seen = {};
    var vids = list(it.videos).concat(list(it.video)).map(toEmbed).filter(function (v) {
      if (!v || seen[v]) return false; seen[v] = 1; return true;
    });
    var cover = (it.image || '').trim();
       var price = promoOn(n) ? promoOf(n).now : window.SEIIER_PRICE(n, lowGigs(it));
    return {
      n: n, it: it, tag: pickTag(it.tag, n),
      price: price,
            old: promoOn(n) ? promoOf(n).old : 0,
      gift: giftFor(price),
      cover: cover,
      img: cover || 'img/' + pad(n) + '.jpg',
      videos: vids,
      // nome usado na mensagem para ti (sempre o mesmo, em ingles)
      refTitle: pick(it.title, 'en', 'Folder ' + pad(n))
    };
  });

  // dados que mudam com a lingua
  var products = [];
  function buildProducts() {
    products = base.map(function (b) {
      var title = pick(b.it.title, current, T('folder') + ' ' + pad(b.n));
      return {
        n: b.n, price: b.price, old: b.old, gift: b.gift, img: b.img, ib: b.cover ? '' : 'img/' + pad(b.n), hasVideo: b.videos.length > 0, title: title, tag: b.tag,
        letter: b.it.title ? String(title).trim().charAt(0).toUpperCase() : pad(b.n),
        desc: pick(b.it.desc, current, '') || pick(D.defaultDescription, current, '')
      };
    });
  }

  var grid = document.getElementById('grid');

  var TAGS = { hot: 'tagHot', 'new': 'tagNew', best: 'tagBest' };
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

  // animacao de entrada ao fazer scroll
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08 }) : null;
  function reveal() {
    document.querySelectorAll('.reveal:not(.in)').forEach(function (el) {
      if (io) io.observe(el); else el.classList.add('in');
    });
  }

  // pesquisa + filtro de preco + ordenar
  function visible() {
    var q = view.q.trim().toLowerCase();
    var l = products.filter(function (p) {
      if (view.price && p.price !== view.price) return false;
      return !q || (p.title + ' ' + p.desc).toLowerCase().indexOf(q) > -1;
    });
    if (view.sort) l.sort(function (a, b) {
      return (view.sort === 'low' ? a.price - b.price : b.price - a.price) || a.n - b.n;
    });
    return l;
  }

  function buildTools() {
    var prices = [];
    base.forEach(function (b) { if (prices.indexOf(b.price) < 0) prices.push(b.price); });
    prices.sort(function (a, b) { return a - b; });
    document.getElementById('pf').innerHTML = [0].concat(prices).map(function (v) {
      return '<button type="button" class="chip" data-price="' + v + '" aria-pressed="' + (view.price === v) + '">' + (v ? '$' + v : esc(T('all'))) + '</button>';
    }).join('');
    var so = document.getElementById('sort');
    so.innerHTML = [['', 'sortDef'], ['low', 'sortLow'], ['high', 'sortHigh']].map(function (o) {
      return '<option value="' + o[0] + '">' + esc(T(o[1])) + '</option>';
    }).join('');
    so.value = view.sort;
  }

  // ---------- IMAGENS E PROOFS LIDOS DE PASTAS ----------
  // capa:   img/05.jpg            extras: img/05_2.jpg, img/05_3.jpg ...
  // proofs: proof/05.jpg          extras: proof/05_2.jpg, proof/05_3.jpg ...
  // (ou listas escritas no videos.js: images: [...], proofs: [...], videos: [...])
  var seenImg = {}, seriesCache = {};
  function exists(src) {
    if (!src) return Promise.resolve(false);
    if (seenImg[src]) return seenImg[src];
    seenImg[src] = new Promise(function (res) {
      var im = new Image();
      im.onload = function () { res(true); };
      im.onerror = function () { res(false); };
      im.src = src;
    });
    return seenImg[src];
  }
  // extensoes aceitas (jpg, jpeg, png e webp, minusculas ou maiusculas): o site descobre sozinho qual existe
  var EXTS = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG', 'WEBP'];
  // recebe o caminho SEM extensao (ex: 'img/05') e devolve o primeiro que existir ('' se nenhum)
  function pickExt(base) {
    var i = 0;
    return (function next() {
      if (i >= EXTS.length) return Promise.resolve('');
      var s = base + '.' + EXTS[i++];
      return exists(s).then(function (ok) { return ok ? s : next(); });
    })();
  }
  // usado pelo onerror das capas dos cartoes: tenta a proxima extensao
  window.__gi = function (im) {
    var b = im.getAttribute('data-b'), k = (+im.getAttribute('data-k') || 0) + 1;
    if (b && k < EXTS.length) { im.setAttribute('data-k', k); im.src = b + '.' + EXTS[k]; }
    else im.remove();
  };
  // 1a imagem + sequencia _2, _3... (para na primeira que nao existir)
  // ext=true: 'first' e mk(i) sao caminhos SEM extensao e o site testa jpg/jpeg/png/webp
  function series(key, first, mk, max, ext) {
    if (seriesCache[key]) return seriesCache[key];
    var out = [];
    var r = ext ? pickExt : function (s) { return exists(s).then(function (ok) { return ok ? s : ''; }); };
    seriesCache[key] = r(first).then(function (f) {
      if (!f) return out;
      out.push(f);
      var i = 2;
      function next() {
        if (i > max) return out;
        return r(mk(i++)).then(function (s) { if (!s) return out; out.push(s); return next(); });
      }
      return next();
    });
    return seriesCache[key];
  }
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }

  function imagesFor(b) {
    var extra = list(b.it.images);
    var auto0 = b.cover
      ? series('i' + b.n, b.img, function () { return ''; }, CONFIG.mediaMax, false)
      : series('i' + b.n, 'img/' + pad(b.n), function (i) { return 'img/' + pad(b.n) + '_' + i; }, CONFIG.mediaMax, true);
    return auto0.then(function (auto) {
      return Promise.all(extra.map(exists)).then(function (ok) {
        return uniq(auto.concat(extra.filter(function (s, i) { return ok[i]; })));
      });
    });
  }
  function proofsFor(b) {
    var explicit = list(b.it.proofs);
    if (explicit.length) return Promise.resolve(explicit);
    var folder = CONFIG.proofFolder || 'proof/';
    return series('p' + b.n, folder + pad(b.n), function (i) {
      return folder + pad(b.n) + '_' + i;
    }, CONFIG.proofMax, true);
  }

  // ---------- CLIENT FEEDBACK (secao final) ----------
  // le proof/001.jpg, proof/002.jpg, proof/003.jpg ... (3 digitos) e mostra numeradas 1, 2, 3...
  // (para na primeira que faltar). Nao tem nada a ver com os proofs dos cartoes (proof/01.jpg, proof/01_2.jpg ...)
  var fbPromise = null;
  function feedbackList() {
    if (fbPromise) return fbPromise;
    var f = list(CONFIG.feedback), folder = CONFIG.proofFolder || 'proof/';
    if (f.length) {
      fbPromise = Promise.resolve(f);
    } else {
      var out = [], i = 1;
      fbPromise = (function next() {
        if (i > (CONFIG.feedbackMax || 100)) return Promise.resolve(out);
        var base = folder + ('00' + i).slice(-3);
        i++;
        return pickExt(base).then(function (src) {
          if (!src) return out;
          out.push(src);
          return next();
        });
      })();
    }
    return fbPromise;
  }

  function renderProof() {
    var sec = document.getElementById('proof'), box = document.getElementById('proofGrid');
    feedbackList().then(function (l) {
      if (!l.length) { sec.hidden = true; return; }
      box.innerHTML = l.map(function (src, i) {
        return '<div class="pcard reveal"><span class="snum">' + (i + 1) + '</span>' +
          '<img loading="lazy" src="' + esc(src) + '" alt="' + esc(T('proofH') + ' ' + (i + 1)) + '" onerror="this.parentNode.remove()"></div>';
      }).join('');
      sec.hidden = false;
      reveal();
    });
  }

  function renderCards(anim) {
    var l = visible();
    grid.innerHTML = l.map(function (p, i) {
      return '<article class="card' + (anim ? ' reveal' : '') + '" style="--d:' + Math.min(i, 8) * 60 + 'ms">' +
        '<div class="thumb"><div class="num"><span>' + esc(p.letter) + '</span></div>' +
        (CONFIG.useCovers ? '<img src="' + esc(p.img) + '"' + (p.ib ? ' data-b="' + esc(p.ib) + '" data-k="0"' : '') + ' alt="' + esc(p.title) + '" loading="lazy" onload="this.parentNode.classList.add(\'has-img\')" onerror="window.__gi?__gi(this):this.remove()">' : '') +
        '<div class="shade"></div>' +
        '<button type="button" class="pbtn" data-proof="' + p.n + '" aria-pressed="false">PROOF</button>' +
        (TAGS[p.tag] ? '<span class="ctag t-' + p.tag + '">' + esc(T(TAGS[p.tag])) + '</span>' : '') +
        (p.old ? '<div class="price promo"><s>$' + p.old + '</s><span>$' + p.price + ' PROMO</span></div>' : '<div class="price">$' + p.price + '</div>') +
        (p.desc ? '<div class="cap">' + esc(p.desc) + '</div>' : '') +
        (p.hasVideo ? '<button type="button" class="play" data-prev="' + p.n + '" aria-label="' + esc(T('preview') + ': ' + p.title) + '">' + PLAY + '</button>' : '') +
        '</div>' +
        '<div class="body"><h3>' + esc(p.title) + '</h3>' +
        (p.gift ? '<div class="gift"><i aria-hidden="true">\uD83C\uDF81</i><span>' + esc(giftText(p.gift)) + '</span></div>' : '') +
        '<div class="actions">' +
        '<button type="button" class="btn btn-ghost" data-prev="' + p.n + '">' + esc(T('preview')) + '</button>' +
        '<button type="button" class="btn btn-hot" data-buy="' + p.n + '">' + esc(T('buyNow')) + '</button>' +
        '</div></div></article>';
    }).join('');
    document.getElementById('empty').hidden = l.length > 0;

    // imagens ja em cache: esconde a letra sem esperar o evento onload
    grid.querySelectorAll('.thumb img').forEach(function (im) {
      if (im.complete && im.naturalWidth > 0) im.parentNode.classList.add('has-img');
    });
    reveal();
  }

  // ---------- LINGUA ----------
  function detectLang() {
    var m = /[?&]lang=([a-z]{2})/i.exec(location.search);
    if (m && I.dict[m[1].toLowerCase()]) return m[1].toLowerCase();
    var saved = null;
    try { saved = localStorage.getItem('seiier_lang'); } catch (e) {}
    if (saved && I.dict[saved]) return saved;
    if (CONFIG.autoDetect) {
      var nav = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase().slice(0, 2);
      if (I.dict[nav]) return nav;
    }
    return CONFIG.defaultLang;
  }

  function setLang(lang) {
    if (!I.dict[lang]) lang = CONFIG.defaultLang;
    current = lang;
    try { localStorage.setItem('seiier_lang', lang); } catch (e) {}

    var html = document.documentElement;
    html.lang = lang;
    html.dir = I.rtl.indexOf(lang) > -1 ? 'rtl' : 'ltr';
    document.title = T('title');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = T(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', T(el.getAttribute('data-i18n-aria')));
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var t = T(el.getAttribute('data-i18n-ph'));
      el.setAttribute('placeholder', t); el.setAttribute('aria-label', t);
    });

    var sel = document.getElementById('lang');
    if (sel) sel.value = lang;

    buildProducts();
    buildTools();
    renderCards(true);
    renderProof();

    document.getElementById('statN').textContent = products.length;
    ['dmTop', 'dmBar', 'dmEnd', 'fab', 'handle'].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.href = menuUrl();
    });
    ['zgBar', 'zgTop', 'zgHandle', 'zgEnd'].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.href = CONFIG.zangiUrl;
    });
    ['chanBtn', 'chanTop'].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.href = CONFIG.channelUrl;
    });

    if (openN && products[openN - 1]) {
      document.getElementById('mTitle').textContent = products[openN - 1].title;
      renderStrip();
    }
    document.dispatchEvent(new CustomEvent('seiier:lang', { detail: lang }));
  }

  // monta o seletor de lingua
  var sel = document.getElementById('lang');
  sel.innerHTML = I.order.map(function (l) {
    return '<option value="' + l + '">' + esc(I.names[l]) + '</option>';
  }).join('');
  sel.addEventListener('change', function () { setLang(sel.value); });

  // ---------- pesquisa, filtro de preco e ordenar ----------
  document.getElementById('q').addEventListener('input', function () { view.q = this.value; renderCards(); });
  document.getElementById('sort').addEventListener('change', function () { view.sort = this.value; renderCards(); });
  document.getElementById('pf').addEventListener('click', function (e) {
    var b = e.target.closest('[data-price]');
    if (!b) return;
    view.price = +b.getAttribute('data-price');
    Array.prototype.forEach.call(this.children, function (c) { c.setAttribute('aria-pressed', c === b); });
    renderCards();
  });

  // ---------- PAGAMENTO: escolhe o metodo -> abre o Telegram com a mensagem ----------
  var pay = document.getElementById('pay');
  function openPay(n) {
    var b = base[n - 1], p = products[n - 1];
    if (!b || !p) return;
    document.getElementById('payFor').innerHTML = '<span>' + esc(p.title) + '</span>' +
      (p.old ? '<b><s>$' + p.old + '</s> $' + p.price + ' PROMO</b>' : '<b>$' + p.price + '</b>');
    document.getElementById('payList').innerHTML = (CONFIG.payments || []).map(function (m) {
      if (typeof m === 'string') m = { name: m };
      return '<a class="paym ' + esc(m.cls || '') + '" target="_blank" rel="noopener" href="' + esc(buyUrl(b.refTitle + giftNote(b), m.name, b.price)) + '">' +
        '<span class="pm-ic">' + esc(m.ic || m.name.charAt(0)) + '</span>' +
        '<span class="pm-t"><b>' + esc(m.name) + '</b>' + (m.sub ? '<small>' + esc(m.sub) + '</small>' : '') + '</span>' +
        '<span class="pm-go" aria-hidden="true">\u203A</span></a>';
    }).join('');
    if (!pay.classList.contains('open')) lockScroll(true);
    pay.classList.add('open');
  }
  function closePay() {
    if (!pay.classList.contains('open')) return;
    pay.classList.remove('open');
    lockScroll(false);
  }
  document.getElementById('payList').addEventListener('click', function (e) {
    if (e.target.closest('a')) setTimeout(closePay, 150);
  });
  document.getElementById('payClose').onclick = closePay;
  pay.addEventListener('click', function (e) { if (e.target === pay) closePay(); });

  // ---------- PREVIEW: videos + imagens + proofs da pasta ----------
  var modal = document.getElementById('modal'), frame = document.getElementById('frame'), strip = document.getElementById('mStrip');
  var items = [], idx = 0, gen = 0, loaded = false;

  function renderFrame() {
    var it = items[idx];
    if (!it) {
      frame.innerHTML = '<div class="mempty">' + esc(loaded ? T('noMedia') : T('loading')) + '</div>';
      return;
    }
    frame.innerHTML = it.t === 'video'
      ? '<iframe src="' + esc(it.src) + '" allowfullscreen allow="autoplay; fullscreen" title="' + esc(products[openN - 1] ? products[openN - 1].title : '') + '"></iframe>'
      : '<img src="' + esc(it.src) + '" alt="">';
  }
  function renderStrip() {
    var c = { video: 0, image: 0, proof: 0 };
    var key = { video: 'mVideo', image: 'mImage', proof: 'mProof' };
    strip.hidden = items.length < 2;
    strip.innerHTML = items.map(function (it, i) {
      c[it.t]++;
      return '<button type="button" class="chip" data-m="' + i + '" aria-pressed="' + (i === idx) + '">' + esc(T(key[it.t])) + ' ' + c[it.t] + '</button>';
    }).join('');
  }
  function openPrev(n) {
    var b = base[n - 1];
    if (!b) return;
    var g = ++gen;
    openN = n; idx = 0; loaded = false;
    items = b.videos.map(function (s) { return { t: 'video', src: s }; });
    document.getElementById('mTitle').textContent = products[n - 1].title;
    if (!modal.classList.contains('open')) lockScroll(true);
    modal.classList.add('open');
    renderFrame(); renderStrip();
    Promise.all([imagesFor(b), proofsFor(b)]).then(function (r) {
      if (g !== gen) return;
      r[0].forEach(function (s) { items.push({ t: 'image', src: s }); });
      r[1].forEach(function (s) { items.push({ t: 'proof', src: s }); });
      loaded = true;
      renderStrip();
      if (items.length && !frame.querySelector('iframe, img')) renderFrame();
      else if (!items.length) renderFrame();
    });
  }
  function closePrev() {
    gen++; openN = 0;
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    frame.innerHTML = '';
    lockScroll(false);
  }
  strip.addEventListener('click', function (e) {
    var b = e.target.closest('[data-m]');
    if (!b) return;
    idx = +b.getAttribute('data-m');
    renderFrame(); renderStrip();
  });
  document.getElementById('mBuy').onclick = function () { if (openN) openPay(openN); };

  // ---------- cliques nos cartoes: PREVIEW, BUY, PROOF ----------
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-prev]');
    if (b) { openPrev(+b.getAttribute('data-prev')); return; }
    b = e.target.closest('[data-buy]');
    if (b) { openPay(+b.getAttribute('data-buy')); return; }
    b = e.target.closest('[data-proof]');
    if (b) toggleProof(b);
  });

  function toggleProof(b) {
    var n = +b.getAttribute('data-proof'), th = b.closest('.thumb'), ov = th.querySelector('.pview');
    function reset() {
      var o = th.querySelector('.pview'); if (o) o.remove();
      b.textContent = 'PROOF'; b.classList.remove('on');
      b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'PROOF');
    }
    if (ov) { reset(); return; }
    ov = document.createElement('div'); ov.className = 'pview';
    ov.innerHTML = '<span class="pmsg">' + esc(T('loading')) + '</span>';
    th.appendChild(ov);
    b.textContent = '\u2715'; b.classList.add('on');
    b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', T('close'));

    proofsFor(base[n - 1]).then(function (l) {
      if (!ov.parentNode) return;
      if (!l.length) { ov.innerHTML = '<span class="pmsg">' + esc(T('noProof')) + '</span>'; return; }
      var i = 0;
      function draw() {
        ov.innerHTML = '<img alt="' + esc(T('proofH') + ' ' + pad(n)) + '" src="' + esc(l[i]) + '">' +
          (l.length > 1
            ? '<button type="button" class="pnav pprev" data-pnav="-1" aria-label="\u2039">\u2039</button>' +
              '<button type="button" class="pnav pnext" data-pnav="1" aria-label="\u203A">\u203A</button>' +
              '<span class="pcount">' + (i + 1) + ' / ' + l.length + '</span>'
            : '');
      }
      ov.onclick = function (e) {
        var a = e.target.closest('[data-pnav]');
        if (!a) return;
        i = (i + (+a.getAttribute('data-pnav')) + l.length) % l.length;
        draw();
      };
      draw();
    });
  }

  document.getElementById('mClose').onclick = closePrev;
  modal.addEventListener('click', function (e) { if (e.target === modal) closePrev(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (pay.classList.contains('open')) closePay(); else closePrev();
    } else if (openN && !pay.classList.contains('open') && items.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      idx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
      renderFrame(); renderStrip();
    }
  });

  // ---------- foto de perfil ----------
  // usa CONFIG.avatar; se estiver vazio (ou nao existir) tenta nomes comuns: avatar, perfil, profile, foto, photo (.jpg .jpeg .png .webp, na raiz ou em img/)
  function loadAvatar() {
    var box = document.getElementById('avatar');
    if (!box) return;
    var names = ['avatar', 'perfil', 'profile', 'foto', 'photo'], exts = ['jpg', 'jpeg', 'png', 'webp'], c = [];
    if (CONFIG.avatar) c.push(CONFIG.avatar);
    ['', 'img/'].forEach(function (d) {
      names.forEach(function (nm) {
        [nm, nm.charAt(0).toUpperCase() + nm.slice(1)].forEach(function (x) {
          exts.forEach(function (e) { c.push(d + x + '.' + e); });
        });
      });
    });
    var i = 0;
    (function next() {
      if (i >= c.length) return;
      var src = c[i++];
      exists(src).then(function (ok) {
        if (!ok) return next();
        box.innerHTML = '<img alt="SEIIER" src="' + esc(src) + '">';
      });
    })();
  }

  // arranque
  loadAvatar();
  setLang(detectLang());
  SEIIER_SEC.watch();   // vigia alteracoes (embutido)
})();
