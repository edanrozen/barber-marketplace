(function () {
  'use strict';

  var app = document.getElementById('app');
  var state = { site: null, drops: [], products: [] };

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) {
    if (n == null || n === '') return '';
    return state.site.currency + Number(n).toLocaleString('en-US');
  }
  function waLink(text) {
    return 'https://wa.me/' + state.site.whatsapp + '?text=' + encodeURIComponent(text);
  }
  function byDrop(id) {
    return state.products.filter(function (p) { return p.drop === id; });
  }
  function dropTitle(id) {
    var d = state.drops.filter(function (x) { return x.id === id; })[0];
    return d ? d.title : '';
  }

  // ---------- components ----------
  function card(p) {
    var imgs = p.images || [];
    var second = imgs[1] ? '<img src="' + esc(imgs[1]) + '" alt="" loading="lazy">' : '';
    return '<a class="card" href="#/product/' + esc(p.slug) + '">' +
      '<div class="media">' +
        (p.soldOut ? '<span class="badge">Sold out</span>' : '') +
        '<img src="' + esc(imgs[0]) + '" alt="' + esc(p.name + ' ' + p.subtitle) + '" loading="lazy">' + second +
      '</div>' +
      '<h3>' + esc(p.name) + '</h3>' +
      '<p class="sub-t">' + esc(p.subtitle) + '</p>' +
      '<p class="price">' + (p.soldOut ? 'Sold out' : money(p.price)) + '</p>' +
    '</a>';
  }
  function grid(list) {
    if (!list.length) return '<p class="empty">Nothing here yet — new pieces are coming.</p>';
    return '<div class="grid">' + list.map(card).join('') + '</div>';
  }
  function tabs(items, active) {
    return '<div class="tabs">' + items.map(function (t) {
      return '<a href="' + t.href + '"' + (t.id === active ? ' class="active"' : '') + '>' + esc(t.label) + '</a>';
    }).join('') + '</div>';
  }
  function dropTabs(active) {
    var items = [{ id: 'all', label: 'All', href: '#/lessentiel/all' }];
    state.drops.forEach(function (d) { items.push({ id: d.id, label: d.title, href: '#/lessentiel/' + d.id }); });
    return tabs(items, active);
  }

  // ---------- views ----------
  function viewHome() {
    var latest = state.drops.filter(function (d) { return d.id !== 'more' && byDrop(d.id).length; }).pop();
    var feat = latest ? byDrop(latest.id) : state.products.slice(0, 3);
    var heroImgs = (state.site.hero || []).slice(0, 3);
    return '' +
      '<section class="hero">' +
        heroImgs.map(function (s) { return '<img src="' + esc(s) + '" alt="">'; }).join('') +
        '<div class="hero-text">' +
          '<h1>' + esc(latest ? latest.title : 'New in') + '</h1>' +
          '<p>' + esc(state.site.tagline) + '</p>' +
          '<a class="btn-line" href="#/lessentiel' + (latest ? '/' + latest.id : '') + '">View the drop</a>' +
        '</div>' +
      '</section>' +
      '<section class="section">' +
        '<div class="section-head"><div><div class="eyebrow">Latest</div><h2>' + esc(latest ? latest.title : 'New in') + '</h2></div>' +
        '<a class="link-u" href="#/shop">Shop all</a></div>' + grid(feat) +
      '</section>' +
      '<section class="section" style="padding-top:0">' +
        '<div class="tiles">' +
          tile('#/lessentiel', 'assets/img/mocha-open.jpg', 'L’essentiel', 'The everyday bag, in drops') +
          tile('#/custom', 'assets/img/croc-lifestyle-hand.jpg', 'Custom', 'Made to order, just for you') +
          tile('#/shop', 'assets/img/black-croc.jpg', 'Shop all', 'Every piece') +
        '</div>' +
      '</section>';
  }
  function tile(href, img, title, note) {
    return '<a class="tile" href="' + href + '"><img src="' + esc(img) + '" alt="" loading="lazy">' +
      '<div class="cap"><strong>' + esc(title) + '</strong><span>' + esc(note) + '</span></div></a>';
  }

  function viewShop() {
    return '<div class="page"><div class="page-head"><div class="eyebrow">ND ATELIER</div><h1>Shop all</h1></div>' +
      grid(state.products) + '</div>';
  }

  function viewEssentiel(which) {
    var list, title;
    if (!which) {
      // landing: drop tiles
      return '<div class="page"><div class="page-head"><div class="eyebrow">Collection</div><h1>L’essentiel</h1>' +
        '<p>The small everyday bag, released in numbered drops.</p></div>' +
        '<div class="tiles">' + state.drops.map(function (d) {
          return tile('#/lessentiel/' + d.id, d.cover, d.title, d.note || '');
        }).join('') + '</div></div>';
    }
    if (which === 'all') { list = state.products; title = 'All'; }
    else { list = byDrop(which); title = dropTitle(which) || 'L’essentiel'; }
    return '<div class="page"><div class="page-head"><div class="eyebrow">L’essentiel</div><h1>' + esc(title) + '</h1></div>' +
      dropTabs(which) + grid(list) + '</div>';
  }

  function viewProduct(slug) {
    var p = state.products.filter(function (x) { return x.slug === slug; })[0];
    if (!p) return viewNotFound();
    var imgs = p.images || [];
    var thumbs = imgs.length > 1 ? '<div class="thumbs">' + imgs.map(function (s, i) {
      return '<button type="button" data-i="' + i + '" class="' + (i === 0 ? 'on' : '') + '" aria-label="Image ' + (i + 1) + '"><img src="' + esc(s) + '" alt=""></button>';
    }).join('') + '</div>' : '';
    var full = p.name + ' ' + p.subtitle;
    var cta = p.soldOut
      ? '<a class="btn ghost" href="' + waLink('Hi! I’d love to know when "' + full + '" is back.') + '" target="_blank" rel="noopener">Ask about availability</a>'
      : '<a class="btn" href="' + waLink('Hi! I’d like to order: ' + full + ' (' + money(p.price) + ').') + '" target="_blank" rel="noopener">Order on WhatsApp</a>';
    return '<div class="product">' +
      '<div class="gallery">' + thumbs + '<div class="stage"><img id="stageImg" src="' + esc(imgs[0]) + '" alt="' + esc(full) + '"></div></div>' +
      '<div class="info">' +
        '<a class="back" href="#/lessentiel/' + esc(p.drop) + '">← ' + esc(dropTitle(p.drop) || 'Back') + '</a>' +
        '<h1>' + esc(p.name) + '</h1><p class="sub-t">' + esc(p.subtitle) + '</p>' +
        '<p class="price">' + (p.soldOut ? 'Sold out' : money(p.price)) + '</p>' +
        '<p>' + esc(p.description) + '</p>' +
        '<ul class="details">' + (p.details || []).map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
        cta +
        '<p class="note">' + esc(state.site.payment_note) + '</p>' +
      '</div></div>';
  }

  function viewCustom() {
    var c = state.site.custom;
    function sel(id, label, opts) {
      return '<label>' + label + '<select id="' + id + '">' + opts.map(function (o) {
        return '<option>' + esc(o) + '</option>';
      }).join('') + '</select></label>';
    }
    return '<div class="custom">' +
      '<div class="photo"><img src="assets/img/croc-lifestyle-shoulder.jpg" alt="" style="object-position:55% 70%"></div>' +
      '<div><div class="eyebrow">Made to order</div><h1 style="font-family:var(--serif);font-weight:400;font-size:clamp(28px,3.4vw,42px);margin:6px 0 0">Custom</h1>' +
        '<p style="color:var(--muted);max-width:460px">' + esc(c.intro) + '</p>' +
        '<form class="cform" id="cform">' +
          sel('c-shape', 'Shape', c.shapes) + sel('c-leather', 'Leather', c.leathers) +
          sel('c-color', 'Colour', c.colors) + sel('c-lining', 'Lining', c.linings) +
          '<label>Notes<textarea id="c-notes" rows="3" placeholder="Size, strap length, anything else…"></textarea></label>' +
          '<label>Your name<input id="c-name" type="text" autocomplete="name"></label>' +
          '<button class="btn" type="submit">Send request on WhatsApp</button>' +
        '</form>' +
        '<p class="note">' + esc(state.site.payment_note) + '</p>' +
      '</div></div>';
  }

  function viewNotFound() {
    return '<div class="page"><div class="page-head"><h1>Page not found</h1><p><a class="link-u" href="#/">Back home</a></p></div></div>';
  }

  // ---------- router ----------
  function route() {
    var parts = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
    var top = parts[0] || '';
    var html;
    if (top === '') html = viewHome();
    else if (top === 'shop') html = viewShop();
    else if (top === 'lessentiel') html = viewEssentiel(parts[1]);
    else if (top === 'product') html = viewProduct(parts[1]);
    else if (top === 'custom') html = viewCustom();
    else html = viewNotFound();
    app.innerHTML = html;
    window.scrollTo(0, 0);
    setActiveNav(top === 'product' ? 'lessentiel' : top, parts[1]);
    bindView(top);
    closeMenu();
    document.title = 'ND ATELIER — Handcrafted leather bags';
  }

  function setActiveNav(top, sub) {
    document.querySelectorAll('.nav > li > a').forEach(function (a) {
      a.classList.toggle('active', a.dataset.route === top);
    });
    var li = document.querySelector('.has-sub');
    li.classList.toggle('open', top === 'lessentiel');
    document.querySelectorAll('#subNav a').forEach(function (a) {
      a.classList.toggle('active', top === 'lessentiel' && a.dataset.sub === sub);
    });
  }

  function bindView(top) {
    if (top === 'product') {
      var stage = document.getElementById('stageImg');
      document.querySelectorAll('.thumbs button').forEach(function (b) {
        b.addEventListener('click', function () {
          var p = state.products.filter(function (x) { return x.slug === location.hash.split('/')[2]; })[0];
          stage.src = p.images[+b.dataset.i];
          document.querySelectorAll('.thumbs button').forEach(function (o) { o.classList.toggle('on', o === b); });
        });
      });
    }
    if (top === 'custom') {
      document.getElementById('cform').addEventListener('submit', function (e) {
        e.preventDefault();
        var v = function (id) { return document.getElementById(id).value; };
        var msg = 'Hi! I’d like a custom bag.\n' +
          'Shape: ' + v('c-shape') + '\nLeather: ' + v('c-leather') + '\nColour: ' + v('c-color') +
          '\nLining: ' + v('c-lining') + (v('c-notes') ? '\nNotes: ' + v('c-notes') : '') +
          (v('c-name') ? '\n— ' + v('c-name') : '');
        window.open(waLink(msg), '_blank', 'noopener');
      });
    }
  }

  // ---------- mobile menu ----------
  function closeMenu() { document.body.classList.remove('menu-open'); document.getElementById('menuBtn').setAttribute('aria-expanded', 'false'); }
  document.getElementById('menuBtn').addEventListener('click', function () {
    var open = document.body.classList.toggle('menu-open');
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.getElementById('scrim').addEventListener('click', closeMenu);

  // ---------- boot ----------
  Promise.all([
    fetch('data/site.json').then(function (r) { return r.json(); }),
    fetch('data/products.json').then(function (r) { return r.json(); })
  ]).then(function (res) {
    state.site = res[0];
    state.drops = res[1].drops || [];
    state.products = res[1].products || [];

    document.getElementById('year').textContent = new Date().getFullYear();
    document.getElementById('payNote').textContent = 'Payments via Bit';
    document.getElementById('igLink').href = state.site.instagram;
    document.getElementById('waLink').href = waLink('Hi!');
    document.getElementById('subNav').innerHTML = state.drops.map(function (d) {
      return '<li><a href="#/lessentiel/' + esc(d.id) + '" data-sub="' + esc(d.id) + '">' + esc(d.title) + '</a></li>';
    }).join('');

    window.addEventListener('hashchange', route);
    route();
  }).catch(function (err) {
    app.innerHTML = '<div class="page"><p>Could not load the shop data. If you opened this file directly, run a local server (see README).</p></div>';
    console.error(err);
  });
})();
