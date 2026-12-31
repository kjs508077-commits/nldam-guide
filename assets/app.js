/* 늘담스테이 · Nldam Stay — guest guide */
(function () {
  'use strict';

  /* ---------------- constants ---------------- */
  var LAT = 37.5515548, LNG = 126.9646659;
  var LINKS = {
    naver: 'https://naver.me/F0z97L6U',
    google: 'https://www.google.com/maps/search/?api=1&query=' + LAT + ',' + LNG,
    kakao: 'https://map.kakao.com/link/to/' + encodeURIComponent('늘담스테이') + ',' + LAT + ',' + LNG,
    parking: 'http://place.map.kakao.com/26535460',
    youtube: 'https://www.youtube.com/watch?v=DlPpnHAGJdY',
    ytEmbed: 'https://www.youtube.com/embed/DlPpnHAGJdY?rel=0&playsinline=1&autoplay=1'
  };
  var WIFI = { id: 'U+Net65A4', pw: 'JAEA5#87B0' };
  var DOOR = '0055*';
  var LANGS = ['ko', 'en', 'zh', 'ja'];
  var TAB_ROUTES = ['home', 'way', 'guide', 'trash', 'checkout'];
  var TAB_ICONS = { home: '🏠', way: '🧭', guide: '🔧', trash: '♻️', checkout: '✅' };

  var state = { lang: 'ko', route: 'home', checks: {}, acc: {} };
  var DATA = {};
  var inline = !!window.__INLINE_PREVIEW__;
  var VER = (function () {
    var m = document.querySelector('meta[name="nd-ver"]');
    return m ? (m.getAttribute('content') || '') : '';
  })();

  var app = document.getElementById('app');
  var tabbar = document.getElementById('tabbar');
  var topTitle = document.getElementById('topTitle');
  var topbar = document.getElementById('topbar');
  var backBtn = document.getElementById('backBtn');
  var langs = document.getElementById('langs');
  var toastEl = document.getElementById('toast');
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var popupEl = document.getElementById('popupModal');

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function asset(p) {
    var m = window.__ASSETS__;
    if (inline && m && m[p]) return m[p];
    var v = window.__IMGVER__;
    return (v && v[p]) ? p + '?v=' + v[p] : p;
  }
  function ext(url, label, cls) {
    return '<a class="' + (cls || 'btn') + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + label + '</a>';
  }
  function copyBtn(text, label) {
    return '<button type="button" class="copy" data-action="copy" data-copy="' + esc(text) + '">' +
      '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><rect x="9" y="9" width="10" height="10" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15 6.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>' +
      '<span>' + esc(label) + '</span></button>';
  }
  function btnCopy(text, label) {
    return '<button type="button" class="btn" data-action="copy" data-copy="' + esc(text) + '"><span>' + label + '</span></button>';
  }
  function codeRow(k, v, label, mono) {
    return '<div class="code-row"><span class="k">' + esc(k) + '</span>' +
      '<span class="v' + (mono ? ' mono' : '') + '">' + esc(v) + '</span>' + copyBtn(v, label) + '</div>';
  }
  function wifiCard(d) {
    var w = d.home.wifi;
    return '<div class="card">' +
      '<div class="sec-head" style="margin-bottom:4px"><span class="emoji">📶</span><div><h2>' + esc(w.title) + '</h2><p>' + esc(w.sub) + '</p></div></div>' +
      codeRow(w.id, WIFI.id, d.ui.copy, true) +
      codeRow(w.pw, WIFI.pw, d.ui.copy, true) +
      '</div>';
  }
  function foot(d) {
    return '<div class="foot"><div class="brand">' + esc(d.brand.name) + ' · ' + esc(d.brand.en) + '</div>' +
      '<div class="ad">' + esc(d.foot.addr) + '</div>' +
      '<div class="lic">' + esc(d.foot.license) + '</div></div>';
  }

  /* ---------------- views ---------------- */
  function viewHome(d) {
    var h = d.home;
    return '' +
      '<div class="hero">' +
        '<img src="' + asset('img/hero.webp') + '" alt="' + esc(h.title) + '" fetchpriority="high">' +
        '<div class="hero-badge">' + esc(h.badge) + '</div>' +
        '<div class="hero-in"><p class="hero-kicker">' + esc(h.kicker) + '</p>' +
        '<h1>' + esc(h.title) + '</h1><p>' + esc(h.sub) + '</p></div>' +
      '</div>' +
      '<div class="pad">' +
        '<p class="greet">' + esc(h.greeting) + '</p>' +
        '<p class="greet-sub">' + esc(h.greetingSub) + '</p>' +
        '<div class="stats">' +
          '<div class="stat"><div class="stat-l">' + esc(h.checkin.label) + '</div><div class="stat-t">' + esc(h.checkin.time) + '</div><div class="stat-n">' + esc(h.checkin.note) + '</div></div>' +
          '<div class="stat"><div class="stat-l">' + esc(h.checkout.label) + '</div><div class="stat-t">' + esc(h.checkout.time) + '</div><div class="stat-n">' + esc(h.checkout.note) + '</div></div>' +
        '</div>' +
        '<div class="block-tight">' + wifiCard(d) + '</div>' +
        '<button type="button" class="banner" data-action="go" data-route="way" style="width:100%;text-align:left">' +
          '<span class="ico">🧭</span><span class="tx"><b>' + esc(h.wayBanner.title) + '</b><span>' + esc(h.wayBanner.sub) + '</span></span><span class="arrow">›</span>' +
        '</button>' +
        '<div class="grid3">' + h.tiles.map(function (t) {
          return '<button type="button" class="tile" data-action="go" data-route="' + esc(t.route) + '">' +
            '<span class="ico">' + t.icon + '</span><b>' + esc(t.title) + '</b><span>' + esc(t.desc) + '</span></button>';
        }).join('') + '</div>' +
        foot(d) +
      '</div>';
  }

  /* from-the-airport directions (way.airport) */
  function airportBlock(w) {
    var a = w.airport;
    if (!a) { return ''; }
    return '<div class="block">' +
      '<div class="sec-head"><span class="emoji">✈️</span><div><h2>' + esc(a.title) + '</h2><p>' + esc(a.hint) + '</p></div></div>' +
      '<div class="card air">' +
        a.groups.map(function (g) {
          return '<div class="ap-g">' +
            '<div class="ap-h">' + esc(g.t) + '</div>' +
            '<ul class="ap-list">' + g.items.map(function (it) {
              return '<li><b class="ap-m">' + esc(it.m) + '</b><span class="ap-d">' + esc(it.d) + '</span></li>';
            }).join('') + '</ul>' +
          '</div>';
        }).join('') +
        '<div class="ap-note">🚕 ' + esc(a.note) + '</div>' +
      '</div>' +
    '</div>';
  }

  function viewWay(d) {
    var w = d.way;
    return '<div class="pad">' +
      '<div class="block-tight"><div class="sec-head"><span class="emoji">🧭</span><div><h2>' + esc(w.title) + '</h2><p>' + esc(w.sub) + '</p></div></div></div>' +

      '<div class="addr">' +
        '<div class="lbl">' + esc(w.addrLabel) + '</div>' +
        '<div class="ko">' + esc(w.addrKo) + '</div>' +
        '<div class="en">' + esc(w.addrEn) + '</div>' +
        '<div class="meta">' + w.pills.map(function (p) { return '<span class="pill">' + esc(p) + '</span>'; }).join('') + '</div>' +
        '<div class="btns">' +
          ext(LINKS.naver, esc(w.mapNaver), 'btn naver') +
          ext(LINKS.kakao, esc(w.mapKakao), 'btn kakao') +
        '</div>' +
        '<div class="btns" style="margin-top:8px">' +
          ext(LINKS.google, '📍 ' + esc(w.mapGoogle), 'btn') +
          btnCopy(w.addrKo, '⧉ ' + esc(d.ui.copy)) +
        '</div>' +
      '</div>' +

      '<div class="warn"><span class="ico">⚠️</span><div><b>' + esc(w.googleWarn.t) + '</b>' + esc(w.googleWarn.d) + '</div></div>' +

      airportBlock(w) +

      '<div class="block">' +
        '<div class="sec-head"><span class="emoji">🗺️</span><div><h2>' + esc(w.mapPhoto.title) + '</h2><p>' + esc(w.mapPhoto.hint) + '</p></div></div>' +
        '<div class="figure"><div class="figbox tap" data-action="lightbox" data-src="' + asset('img/map-route.webp') + '" role="button" tabindex="0" aria-label="' + esc(w.mapPhoto.zoom) + '">' +
          '<img src="' + asset('img/map-route.webp') + '" alt="' + esc(w.mapPhoto.title) + '" loading="lazy">' +
          '<span class="zoom">🔍 ' + esc(w.mapPhoto.zoom) + '</span></div>' +
          '<div class="figcap">' + esc(w.mapPhoto.cap) + '</div></div>' +
      '</div>' +

      '<div class="block">' +
        '<div class="sec-head"><span class="emoji">🎬</span><div><h2>' + esc(w.video.title) + '</h2><p>' + esc(w.video.hint) + '</p></div></div>' +
        '<div class="videobox" id="videobox">' +
          '<img src="' + asset('img/video-frame.webp') + '" alt="' + esc(w.video.title) + '" loading="lazy">' +
          '<button type="button" class="playbtn" data-action="play" aria-label="' + esc(w.video.play) + '">' +
            '<span class="circle"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="#2F5D46"/></svg></span>' +
            '<span class="tag">▶ ' + esc(w.video.play) + '</span>' +
          '</button>' +
        '</div>' +
        '<div class="btns"><a class="btn" href="' + LINKS.youtube + '" target="_blank" rel="noopener">▶ ' + esc(w.video.external) + '</a></div>' +
        '<div class="figcap">' + esc(w.video.note) + '</div>' +
      '</div>' +

      '<div class="block">' +
        '<div class="sec-head"><span class="emoji">🚶</span><div><h2>' + esc(w.stepsTitle) + '</h2></div></div>' +
        '<div class="card"><div class="steps">' + w.steps.map(function (s, i) {
          return '<div class="step"><span class="n">' + (i + 1) + '</span><span class="tx"><b>' + esc(s.t) + '</b><span>' + esc(s.d) + '</span></span></div>';
        }).join('') + '</div></div>' +
      '</div>' +

      '<div class="block">' +
        '<div class="card" style="background:var(--green-soft);border-color:var(--green-line)">' +
          '<h3>🚕 ' + esc(w.taxi.title) + '</h3>' +
          '<p style="color:#28503B">' + esc(w.taxi.body) + '</p>' +
          '<div class="code-row"><span class="v mono" style="background:#fff">' + esc(w.taxi.addr) + '</span>' + copyBtn(w.taxi.addr, w.taxi.copy) + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="warn" style="margin-top:12px"><span class="ico">🎒</span><div><b>' + esc(w.caution.title) + '</b>' + esc(w.caution.body) + '</div></div>' +

      '<div class="card" style="margin-top:12px"><h3>🅿️ ' + esc(w.parking.title) + '</h3><p>' + esc(w.parking.body) + '</p>' +
        '<div class="btns">' + ext(LINKS.parking, '📍 ' + esc(w.parking.link), 'btn') + '</div></div>' +

      foot(d) + '</div>';
  }

  /* ---------- appliance manual ---------- */
  function figbox(src, cap, alt, d) {
    return '<div class="figure"><div class="figbox tap" data-action="lightbox" data-src="' + asset(src) + '" role="button" tabindex="0" aria-label="' + esc(alt || cap) + '">' +
      '<img src="' + asset(src) + '" alt="' + esc(alt || cap) + '" loading="lazy">' +
      '<span class="zoom">🔍 ' + esc(d.ui.zoom) + '</span></div>' +
      (cap ? '<div class="figcap">' + esc(cap) + '</div>' : '') + '</div>';
  }
  function blkHead(t) {
    return t ? '<h4 class="blk-h">' + esc(t) + '</h4>' : '';
  }
  function stepList(steps) {
    return '<div class="steps">' + steps.map(function (s, i) {
      return '<div class="step"><span class="n">' + (i + 1) + '</span><span class="tx"><b>' + esc(s.t) + '</b><span>' + esc(s.d) + '</span></span></div>';
    }).join('') + '</div>';
  }
  function photoRow(items, d) {
    return '<div class="prow">' + items.map(function (p) {
      return '<figure class="pfig">' +
        '<div class="pimg" data-action="lightbox" data-src="' + asset(p.src) + '" role="button" tabindex="0" aria-label="' + esc(p.cap) + '">' +
        '<img src="' + asset(p.src) + '" alt="' + esc(p.cap) + '" loading="lazy"></div>' +
        (p.cap ? '<figcaption>' + esc(p.cap) + '</figcaption>' : '') + '</figure>';
    }).join('') + '</div>';
  }
  function diagramDoorIn(b, d) {
    return '<div class="blk">' + blkHead(b.title) +
      (b.photo ? figbox(b.photo, '', b.title, d) : '') +
      '<div class="pair">' +
        '<div class="pair-c bad"><span class="pair-x">🚫</span><b>' + esc(b.leverLabel) + '</b><span>' + esc(b.leverBad) + '</span></div>' +
        '<div class="pair-c good"><span class="pair-x">👆</span><b>' + esc(b.pushLabel) + '</b><span>' + esc(b.pushNote) + '</span></div>' +
      '</div>' +
      '<div class="figcap">' + esc(b.caption) + '</div>' +
      stepList(b.steps) + '</div>';
  }
  function diagramBoiler(b, item) {
    return '<div class="blk">' + blkHead(b.title) +
      '<div class="mock">' +
        '<div class="mock-top"><b>Rinnai</b><span>' + esc(item.model) + '</span></div>' +
        '<div class="mock-grid">' +
          '<div class="mock-good">' +
            '<div class="mock-lcd"><span class="lcd-lab">' + esc(b.lcdLabel) + '</span>' +
            '<span class="lcd-temp">24.0<em>℃</em></span></div>' +
            '<div class="mock-pm" aria-hidden="true"><i>+</i><i>−</i></div>' +
            '<div class="mock-note">' + esc(b.tempNote) + '</div>' +
          '</div>' +
          '<div class="mock-bad">' +
            '<div class="mock-nolabel">🚫 ' + esc(b.noTouchLabel) + '</div>' +
            '<div class="mock-keys">' + b.buttons.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="figcap">' + esc(b.caption) + '</div></div>';
  }
  function appBlock(b, d, item) {
    if (b.type === 'steps') {
      return '<div class="blk">' + blkHead(b.title) +
        (b.photos ? photoRow(b.photos, d) : (b.photo ? figbox(b.photo, b.cap, b.title, d) : '')) +
        stepList(b.steps) + '</div>';
    }
    if (b.type === 'warn') {
      return '<div class="warn"><span class="ico">' + b.icon + '</span><div><b>' + esc(b.t) + '</b>' + esc(b.d) + '</div></div>';
    }
    if (b.type === 'note') {
      return '<div class="note"><span class="ico">' + b.icon + '</span><div>' + esc(b.text) + '</div></div>';
    }
    if (b.type === 'photo') {
      return figbox(b.src, b.cap, b.cap, d);
    }
    if (b.type === 'chips') {
      return '<div class="blk">' + blkHead(b.title) +
        '<div class="chips">' + b.items.map(function (x) { return '<span class="chip chip-x">' + esc(x) + '</span>'; }).join('') + '</div>' +
        (b.note ? '<div class="figcap" style="margin-top:8px">' + esc(b.note) + '</div>' : '') + '</div>';
    }
    if (b.type === 'diagram') {
      return b.kind === 'boiler' ? diagramBoiler(b, item) : diagramDoorIn(b, d);
    }
    return '';
  }
  function appCard(it, d) {
    var open = !!state.acc[it.key];
    return '<div class="acc' + (open ? ' open' : '') + (it.tone === 'warn' ? ' warn-tone' : '') + '" data-key="' + esc(it.key) + '">' +
      '<button type="button" class="acc-head" data-action="acc" data-key="' + esc(it.key) + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
        '<span class="acc-ico">' + it.icon + '</span>' +
        '<span class="acc-tx"><b>' + esc(it.title) + '</b><span>' + esc(it.summary) + '</span></span>' +
        '<span class="acc-chev" aria-hidden="true">▾</span>' +
      '</button>' +
      '<div class="acc-body"' + (open ? '' : ' hidden') + '>' +
        it.blocks.map(function (b) { return appBlock(b, d, it); }).join('') +
      '</div></div>';
  }

  function viewGuide(d) {
    var g = d.guide;
    var a = g.appliances;
    return '<div class="pad">' +
      '<div class="block-tight"><div class="sec-head"><span class="emoji">🔧</span><div><h2>' + esc(g.title) + '</h2><p>' + esc(g.sub) + '</p></div></div></div>' +
      '<div class="card" style="background:linear-gradient(135deg,#35664E,#2B5440);border:0;color:#fff">' +
        '<h3 style="color:#fff"><span class="em">🔑</span>' + esc(g.door.title) + '</h3>' +
        '<div class="bigtime"><span class="t" style="color:#F6EFE5">' + esc(g.door.code) + '</span></div>' +
        '<p style="color:#DDE9E1">' + esc(g.door.hint) + '</p>' +
        '<p style="color:#B9CDBF;font-size:12.5px">' + esc(g.door.foot) + '</p>' +
      '</div>' +
      '<div class="block-tight">' + wifiCard(d) + '</div>' +
      '<div class="block">' +
        '<div class="sec-head"><span class="emoji">🧰</span><div><h2>' + esc(a.title) + '</h2><p>' + esc(a.sub) + '</p></div></div>' +
        a.items.map(function (it) { return appCard(it, d); }).join('') +
        '<div class="figcap" style="margin-top:8px">' + esc(a.hint) + '</div>' +
      '</div>' +
      '<div class="block">' +
        '<div class="sec-head"><span class="emoji">🏠</span><div><h2>' + esc(g.otherTitle) + '</h2><p>' + esc(g.otherSub) + '</p></div></div>' +
        g.items.map(function (it) {
        return '<div class="card" style="margin-top:10px"><h3><span class="em">' + it.icon + '</span>' + esc(it.title) + '</h3><p>' + esc(it.body) + '</p></div>';
      }).join('') + '</div>' +
      '<div class="block">' +
        '<div class="sec-head"><span class="emoji">📋</span><div><h2>' + esc(g.rulesTitle) + '</h2></div></div>' +
        '<div class="rows">' + g.rules.map(function (r) {
          return '<div class="row"><span class="ico">' + r.icon + '</span><span class="tx"><span style="color:var(--ink-2);font-size:13.5px">' + esc(r.text) + '</span></span></div>';
        }).join('') + '</div>' +
      '</div>' +
      foot(d) + '</div>';
  }

  function viewSpace(d) {
    var s = d.space;
    return '<div class="pad">' +
      '<div class="block-tight"><div class="sec-head"><span class="emoji">🛏</span><div><h2>' + esc(s.title) + '</h2><p>' + esc(s.sub) + '</p></div></div></div>' +
      '<div class="figure"><div class="figbox"><img src="' + asset('img/room.webp') + '" alt="' + esc(s.title) + '" loading="lazy"></div></div>' +
      '<p class="greet-sub" style="margin-top:14px">' + esc(s.lead) + '</p>' +
      '<div class="rows" style="margin-top:14px">' + s.rooms.map(function (r) {
        return '<div class="row"><span class="ico">' + r.icon + '</span><span class="tx"><b>' + esc(r.t) + '</b><span>' + esc(r.d) + '</span></span></div>';
      }).join('') + '</div>' +
      '<div class="block"><div class="sec-head"><span class="emoji">✨</span><div><h2>' + esc(s.amenitiesTitle) + '</h2></div></div>' +
        '<div class="chips">' + s.amenities.map(function (a) { return '<span class="chip">' + esc(a) + '</span>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="block">' +
        '<div class="sec-head"><span class="emoji">🖼️</span><div><h2>' + esc(s.spacesTitle) + '</h2><p>' + esc(s.spacesSub) + '</p></div></div>' +
        s.spaces.map(function (sp) {
          return '<div class="sp-card">' +
            '<div class="sp-fig" data-action="lightbox" data-src="' + asset(sp.photo) + '" role="button" tabindex="0" aria-label="' + esc(sp.title) + '">' +
              '<img src="' + asset(sp.photo) + '" alt="' + esc(sp.title) + '" loading="lazy">' +
              '<span class="zoom">🔍 ' + esc(d.ui.zoom) + '</span></div>' +
            '<div class="sp-body"><h3><span class="em">' + sp.icon + '</span>' + esc(sp.title) + '</h3>' +
              '<p>' + esc(sp.body) + '</p>' +
              '<div class="chips">' + sp.chips.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') + '</div>' +
            '</div></div>';
        }).join('') +
      '</div>' +
      foot(d) + '</div>';
  }

  function viewTrash(d) {
    var t = d.trash;
    return '<div class="pad">' +
      '<div class="block-tight"><div class="sec-head"><span class="emoji">♻️</span><div><h2>' + esc(t.title) + '</h2><p>' + esc(t.sub) + '</p></div></div></div>' +
      '<div class="card"><div class="steps">' + t.steps.map(function (s, i) {
        return '<div class="step"><span class="n">' + (i + 1) + '</span><span class="tx"><b>' + esc(s.t) + '</b><span>' + esc(s.d) + '</span></span></div>';
      }).join('') + '</div></div>' +
      '<div class="note" style="margin-top:12px"><span class="ico">🌿</span><div><b>' + esc(t.where.title) + '</b><br>' + esc(t.where.body) + '</div></div>' +
      '<div class="block"><div class="sec-head"><span class="emoji">💡</span><div><h2>' + esc(t.tipTitle) + '</h2></div></div>' +
        '<div class="rows">' + t.tips.map(function (tip) {
          return '<div class="row"><span class="tx"><span style="font-size:13.5px;color:var(--ink-2)">' + esc(tip) + '</span></span></div>';
        }).join('') + '</div>' +
      '</div>' +
      '<div class="figcap" style="margin-top:12px">' + esc(t.note) + '</div>' +
      foot(d) + '</div>';
  }

  function viewCheckout(d) {
    var c = d.checkout;
    return '<div class="pad">' +
      '<div class="block-tight"><div class="sec-head"><span class="emoji">✅</span><div><h2>' + esc(c.title) + '</h2><p>' + esc(c.sub) + '</p></div></div></div>' +
      '<div class="card" style="background:linear-gradient(135deg,#B0784F,#996540);border:0;color:#fff">' +
        '<div class="bigtime"><span class="t" style="color:#fff">' + esc(c.time) + '</span></div>' +
      '</div>' +
      '<div class="block">' +
        '<div class="sec-head"><span class="emoji">📝</span><div><h2>' + esc(c.checklistTitle) + '</h2></div></div>' +
        c.checklist.map(function (item) {
          var on = !!state.checks[item.id];
          return '<button type="button" class="check' + (on ? ' on' : '') + '" data-action="check" data-id="' + esc(item.id) + '">' +
            '<span class="box"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
            '<span class="txt">' + esc(item.t) + '</span></button>';
        }).join('') +
        '<div class="progress"><span class="bar"><i id="pbar"></i></span><span id="ptxt"></span></div>' +
      '</div>' +
      '<div class="card" style="margin-top:14px"><h3>⏰ ' + esc(c.late.title) + '</h3><p>' + esc(c.late.body) + '</p></div>' +
      '<div class="note" style="margin-top:12px"><span class="ico">🌿</span><div>' + esc(c.thanks) + '</div></div>' +
      foot(d) + '</div>';
  }

  function viewNear(d) {
    var n = d.near;
    return '<div class="pad">' +
      '<div class="block-tight"><div class="sec-head"><span class="emoji">🛒</span><div><h2>' + esc(n.title) + '</h2><p>' + esc(n.sub) + '</p></div></div></div>' +
      n.groups.map(function (g) {
        return '<div class="block-tight" style="margin-top:18px"><h3 class="near-h">' + esc(g.title) + '</h3>' +
          '<div class="near-list">' + g.items.map(function (it) {
            var q = it.q || it.name;
            var naver = 'https://map.naver.com/p/search/' + encodeURIComponent(q);
            var kakao = it.url || ('https://map.kakao.com/link/search/' + encodeURIComponent(q));
            var gmap = it.gmaps || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q));
            var ph = it.img
              ? '<button type="button" class="near-ph" data-action="lightbox" data-src="' + asset(it.img) + '" aria-label="' + esc(it.name) + ' · ' + esc(d.ui.zoom) + '">' +
                  '<img src="' + asset(it.img) + '" alt="' + esc(it.name) + '" width="560" height="420" loading="lazy"></button>'
              : '<span class="near-ph none" aria-hidden="true">📍</span>';
            return '<div class="near-item">' + ph +
              '<div class="near-bx"><b>' + esc(it.name) + '</b><span>' + esc(it.meta) + '</span>' +
                '<div class="near-links">' +
                  '<a class="go naver" href="' + esc(naver) + '" target="_blank" rel="noopener">Naver</a>' +
                  '<a class="go kakao" href="' + esc(kakao) + '" target="_blank" rel="noopener">Kakao</a>' +
                  '<a class="go gmap" href="' + esc(gmap) + '" target="_blank" rel="noopener">Google</a>' +
                '</div></div></div>';
          }).join('') + '</div></div>';
      }).join('') +
      '<div class="figcap" style="margin-top:14px">' + esc(n.foot) + '</div>' +
      foot(d) + '</div>';
  }

  function viewContact(d) {
    var c = d.contact;
    return '<div class="pad">' +
      '<div class="block-tight"><div class="sec-head"><span class="emoji">💬</span><div><h2>' + esc(c.title) + '</h2><p>' + esc(c.sub) + '</p></div></div></div>' +
      '<p class="greet-sub">' + esc(c.body) + '</p>' +
      '<div class="rows">' + c.channels.map(function (ch) {
        return '<div class="row"><span class="ico">✉️</span><span class="tx"><b>' + esc(ch.name) + '</b><span>' + esc(ch.d) + '</span></span></div>';
      }).join('') + '</div>' +
      '<div class="note" style="margin-top:12px"><span class="ico">🙏</span><div>' + esc(c.note) + '</div></div>' +
      '<div class="block"><div class="sec-head"><span class="emoji">🚨</span><div><h2>' + esc(c.emgTitle) + '</h2></div></div>' +
        '<div class="rows" style="margin-top:0">' + c.emg.map(function (e) {
          return '<a class="row" href="tel:' + esc(e.n) + '"><span class="ico">☎️</span><span class="tx"><b>' + esc(e.n) + '</b><span>' + esc(e.d) + '</span></span></a>';
        }).join('') + '</div>' +
        '<div class="figcap" style="margin-top:8px">' + esc(c.emgFoot) + '</div>' +
      '</div>' +
      foot(d) + '</div>';
  }

  var VIEWS = {
    home: viewHome, way: viewWay, guide: viewGuide, trash: viewTrash,
    checkout: viewCheckout, space: viewSpace, near: viewNear, contact: viewContact
  };

  /* ---------------- render ---------------- */
  function t() { return DATA[state.lang]; }

  function render() {
    var d = t();
    var view = VIEWS[state.route] || VIEWS.home;
    app.innerHTML = view(d);
    app.scrollIntoView ? window.scrollTo(0, 0) : null;

    // header
    var isHome = state.route === 'home';
    topbar.className = 'topbar' + (isHome ? ' home' : '') + (window.scrollY > 4 ? ' scrolled' : '');
    topTitle.textContent = d.brand.name;
    backBtn.hidden = isHome;
    document.title = d.docTitle;
    document.documentElement.lang = d.htmlLang;

    // tabs
    [].forEach.call(tabbar.querySelectorAll('.tab'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-route') === state.route);
    });

    // langs
    [].forEach.call(langs.querySelectorAll('button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-lang') === state.lang);
    });

    // directions popup follows the chosen language while it is open
    if (popupEl && !popupEl.hidden) paintPopup();

    // checklist progress
    if (state.route === 'checkout') updateProgress();
  }

  function updateProgress() {
    var d = t();
    var total = d.checkout.checklist.length;
    var done = d.checkout.checklist.filter(function (i) { return state.checks[i.id]; }).length;
    var bar = document.getElementById('pbar');
    var txt = document.getElementById('ptxt');
    if (bar) bar.style.width = Math.round(done / total * 100) + '%';
    if (txt) txt.textContent = done === total ? d.checkout.done : done + ' / ' + total;
  }

  function buildTabs() {
    tabbar.innerHTML = TAB_ROUTES.map(function (r) {
      return '<button type="button" class="tab" data-route="' + r + '"><span class="ico">' + TAB_ICONS[r] + '</span><span class="lb"></span></button>';
    }).join('');
    labelTabs();
  }
  function labelTabs() {
    var d = t(); if (!d) return;
    [].forEach.call(tabbar.querySelectorAll('.tab'), function (b) {
      var r = b.getAttribute('data-route');
      b.querySelector('.lb').textContent = d.nav[r];
    });
  }

  function go(route, push) {
    if (!VIEWS[route]) route = 'home';
    state.route = route;
    if (push !== false) {
      var target = '#' + route;
      if (window.__INLINE_PREVIEW__) { /* hash update is fine either way */ }
      if (location.hash !== target) {
        try { history.pushState(null, '', target); } catch (e) { location.hash = route; }
      }
    }
    render();
  }

  /* ---------------- actions ---------------- */
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.hidden = true; }, 1800);
  }

  function copyText(text, btn) {
    var done = function () {
      toast(t().ui.copied);
      if (btn) {
        btn.classList.add('done');
        var sp = btn.querySelector('span');
        var old = sp ? sp.textContent : '';
        if (sp) sp.textContent = t().ui.copied;
        setTimeout(function () { btn.classList.remove('done'); if (sp) sp.textContent = old; }, 1600);
      }
    };
    var fail = function () { toast(t().ui.copyFail); };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacy(); });
    } else { legacy(); }

    function legacy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? done() : fail();
      } catch (e) { fail(); }
    }
  }

  function openLightbox(src) {
    lbImg.src = src;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  /* ---------------- directions popup (shown on every visit, no localStorage) ---------------- */
  function paintPopup() {
    if (!popupEl) return;
    var d = t();
    if (!d || !d.popup) return;
    var p = d.popup;
    var card = popupEl.querySelector('.popup-card');
    if (!card) return;
    card.innerHTML =
      '<button class="popup-x" type="button" data-popup="dismiss" aria-label="' + esc(p.close) + '">×</button>' +
      '<div class="popup-badge">' + esc(p.badge) + '</div>' +
      '<h2 class="popup-title" id="popupTitle">' + esc(p.title) + '</h2>' +
      '<p class="popup-lead">' + esc(p.lead) + '</p>' +
      '<ul class="popup-tips">' + p.tips.map(function (it) {
        return '<li><span class="ico" aria-hidden="true">' + it.icon + '</span><span class="tx">' + esc(it.text) + '</span></li>';
      }).join('') + '</ul>' +
      '<div class="popup-addr"><span class="k">' + esc(p.addrLabel) + '</span><span class="v">' + esc(p.addr) + '</span></div>' +
      '<div class="popup-btns">' +
        '<button class="popup-primary" type="button" data-popup="way">' + esc(p.btnWay) + '</button>' +
        '<div class="popup-row">' +
          '<button class="popup-ghost" type="button" data-popup="video"><span>▶ ' + esc(p.btnVideo) + '</span></button>' +
          '<button class="popup-ghost" type="button" data-popup="copy" data-copy="' + esc(p.addr) + '"><span>⧉ ' + esc(p.btnCopy) + '</span></button>' +
        '</div>' +
        '<button class="popup-close" type="button" data-popup="dismiss">' + esc(p.close) + '</button>' +
      '</div>';
  }
  function dismissPopup() {
    if (popupEl) popupEl.hidden = true;
    document.body.style.overflow = '';
  }
  function maybeShowPopup() {
    if (!popupEl) return;
    paintPopup();
    popupEl.hidden = false;
    document.body.style.overflow = 'hidden';
    var card = popupEl.querySelector('.popup-card');
    if (card) { try { card.focus({ preventScroll: true }); } catch (e) {} }
  }
  function gotoWayVideo() {
    dismissPopup();
    go('way');
    setTimeout(function () {
      var vb = document.getElementById('videobox');
      if (!vb) return;
      try { vb.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { vb.scrollIntoView(); }
      var blk = vb.parentNode;
      if (blk && blk.classList) {
        blk.classList.add('flash');
        setTimeout(function () { blk.classList.remove('flash'); }, 2400);
      }
    }, 60);
  }

  function toggleAcc(key) {
    var on = !state.acc[key];
    state.acc[key] = on;
    [].forEach.call(app.querySelectorAll('.acc'), function (card) {
      if (card.getAttribute('data-key') !== key) return;
      card.classList.toggle('open', on);
      var body = card.querySelector('.acc-body');
      if (body) body.hidden = !on;
      var head = card.querySelector('.acc-head');
      if (head) head.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var a = el.getAttribute('data-action');
    if (a === 'go') { go(el.getAttribute('data-route')); }
    else if (a === 'acc') { toggleAcc(el.getAttribute('data-key')); }
    else if (a === 'copy') { copyText(el.getAttribute('data-copy'), el); }
    else if (a === 'lightbox') { openLightbox(el.getAttribute('data-src')); }
    else if (a === 'check') {
      var id = el.getAttribute('data-id');
      state.checks[id] = !state.checks[id];
      el.classList.toggle('on', !!state.checks[id]);
      updateProgress();
    } else if (a === 'play') {
      var box = document.getElementById('videobox');
      if (box) {
        box.innerHTML = '<iframe src="' + LINKS.ytEmbed + '" title="' + esc(t().way.video.title) +
          '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
      }
    }
  });
  app.addEventListener('keydown', function (e) {
    var el = e.target.closest('[data-action="lightbox"]');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openLightbox(el.getAttribute('data-src')); }
  });

  tabbar.addEventListener('click', function (e) {
    var b = e.target.closest('.tab');
    if (b) go(b.getAttribute('data-route'));
  });
  backBtn.addEventListener('click', function () {
    if (state.route === 'home') return;
    go('home');
  });
  langs.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-lang]');
    if (!b) return;
    setLang(b.getAttribute('data-lang'));
  });
  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lightbox.hidden) closeLightbox(); });
  if (popupEl) {
    popupEl.addEventListener('click', function (e) {
      var el = e.target.closest('[data-popup]');
      if (!el) return;
      var a = el.getAttribute('data-popup');
      if (a === 'dismiss') dismissPopup();
      else if (a === 'copy') copyText(el.getAttribute('data-copy'), el);
      else if (a === 'way') { dismissPopup(); go('way'); }
      else if (a === 'video') gotoWayVideo();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !popupEl.hidden) dismissPopup();
    });
  }
  window.addEventListener('scroll', function () {
    topbar.classList.toggle('scrolled', window.scrollY > 4);
  }, { passive: true });
  window.addEventListener('popstate', function () {
    state.route = (location.hash || '#home').slice(1);
    if (!VIEWS[state.route]) state.route = 'home';
    render();
  });

  /* ---------------- i18n ---------------- */
  function loadLang(code) {
    if (DATA[code]) return Promise.resolve(DATA[code]);
    if (inline && window.__I18N_DATA__) {
      DATA[code] = window.__I18N_DATA__[code];
      return Promise.resolve(DATA[code]);
    }
    return fetch('i18n/' + code + '.json' + (VER ? '?v=' + VER : ''), { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('i18n ' + code); return r.json(); })
      .then(function (json) { DATA[code] = json; return json; });
  }

  function setLang(code) {
    if (LANGS.indexOf(code) < 0) code = 'ko';
    state.lang = code;
    try { localStorage.setItem('neuldam:lang', code); } catch (e) {}
    loadLang(code).then(function () {
      labelTabs();
      render();
    }).catch(function () {
      if (code !== 'ko') setLang('ko');
    });
  }

  function init() {
    var start = (location.hash || '').slice(1);
    if (!VIEWS[start]) start = 'home';
    state.route = start;

    var saved = null;
    if (window.__LANG__) saved = window.__LANG__;
    else { try { saved = localStorage.getItem('neuldam:lang'); } catch (e) {} }
    if (LANGS.indexOf(saved) < 0) {
      var nav = (navigator.language || 'ko').toLowerCase();
      saved = nav.indexOf('ko') === 0 ? 'ko' : nav.indexOf('zh') === 0 ? 'zh' : nav.indexOf('ja') === 0 ? 'ja' : nav.indexOf('en') === 0 ? 'en' : 'ko';
    }
    state.lang = saved;

    buildTabs();
    loadLang(saved).then(function () { labelTabs(); }).catch(function () {}).then(render)
      .then(function () {
        if (state.lang !== 'ko') return loadLang(state.lang).then(render);
      })
      .then(maybeShowPopup);
  }

  window.NldamGuide = { go: go, setLang: setLang, state: state };
  init();
})();
