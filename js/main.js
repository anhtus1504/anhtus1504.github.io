(function () {
  "use strict";

  var D = window.SITE_DATA;
  if (!D) {
    document.body.innerHTML = "<pre style='color:#ff4d5e;padding:20px'>Lỗi: không đọc được js/data.js (kiểm tra cú pháp).</pre>";
    return;
  }

  /* ---------- Safe storage (Safari private, in-app browsers) ---------- */
  var memStore = {};
  var store = {
    get: function (k) {
      try { var v = window.localStorage.getItem(k); return v === null ? memStore[k] || null : v; }
      catch (e) { return memStore[k] || null; }
    },
    set: function (k, v) {
      memStore[k] = String(v);
      try { window.localStorage.setItem(k, String(v)); } catch (e) { /* ignore */ }
    },
    remove: function (k) {
      delete memStore[k];
      try { window.localStorage.removeItem(k); } catch (e) { /* ignore */ }
    }
  };

  var KEYS = { lang: "grad.lang", theme: "grad.theme", guest: "grad.guest", welcomed: "grad.welcomed" };

  var state = {
    lang: store.get(KEYS.lang) === "en" ? "en" : "vi",
    theme: store.get(KEYS.theme) === "light" ? "light" : "dark"
  };

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function L(v) {
    if (v && typeof v === "object") return v[state.lang] != null ? v[state.lang] : (v.vi != null ? v.vi : v.en);
    return v == null ? "" : v;
  }
  function t(key) {
    var dict = D.ui[state.lang] || D.ui.vi;
    return dict[key] != null ? dict[key] : key;
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function safeUrl(u) {
    u = String(u || "");
    return /^(https?:|mailto:|tel:|#|[a-z0-9._\/-]+$)/i.test(u) && !/^javascript:/i.test(u) ? u : "#";
  }

  var langListeners = [];
  function onLangChange(fn) { langListeners.push(fn); }

  function getGuest() { return store.get(KEYS.guest) || ""; }

  /* ---------- Theme ---------- */
  function applyTheme() {
    var root = document.documentElement;
    if (state.theme === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", state.theme === "light" ? "#f4f7fc" : "#0a1630");
    circuit.updateColors();
  }
  function toggleTheme() {
    state.theme = state.theme === "light" ? "dark" : "light";
    store.set(KEYS.theme, state.theme);
    applyTheme();
    renderHeader();
  }

  /* ---------- Language ---------- */
  function setLang(lang) {
    if (lang !== "vi" && lang !== "en") return;
    if (lang === state.lang) return;
    state.lang = lang;
    store.set(KEYS.lang, lang);
    renderAll();
    langListeners.forEach(function (fn) { try { fn(lang); } catch (e) { console.error(e); } });
    if (activeModal && activeModal.rerender) activeModal.rerender();
  }

  /* ---------- Modal ---------- */
  var activeModal = null;

  function langSwitchHTML() {
    return '<div class="modal-lang" role="group" aria-label="Language">' +
      '<button type="button" data-lang="vi" class="' + (state.lang === "vi" ? "on" : "") + '" aria-pressed="' + (state.lang === "vi") + '">VI</button>' +
      '<button type="button" data-lang="en" class="' + (state.lang === "en" ? "on" : "") + '" aria-pressed="' + (state.lang === "en") + '">EN</button>' +
      "</div>";
  }

  function openModal(opts) {
    if (activeModal) activeModal.close(true);
    var prevFocus = document.activeElement;
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    var box = document.createElement("div");
    box.className = "modal " + (opts.className || "");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    overlay.appendChild(box);

    var modal = {
      el: overlay,
      box: box,
      rerender: function () {
        box.innerHTML = langSwitchHTML() + opts.render();
        box.querySelectorAll("[data-lang]").forEach(function (b) {
          b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
        });
        if (opts.bind) opts.bind(box, modal);
      },
      close: function (silent) {
        if (!overlay.parentNode) return;
        overlay.parentNode.removeChild(overlay);
        if (activeModal === modal) activeModal = null;
        document.body.style.overflow = "";
        if (opts.onClose && !silent) opts.onClose();
        if (prevFocus && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
      }
    };

    overlay.addEventListener("click", function (e) { if (e.target === overlay) modal.close(); });
    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";
    activeModal = modal;
    modal.rerender();
    var focusEl = box.querySelector("input, .btn.primary, .btn");
    if (focusEl) { try { focusEl.focus({ preventScroll: true }); } catch (e) { focusEl.focus(); } }
    return modal;
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && activeModal) { e.preventDefault(); activeModal.close(); }
  });

  function invitationInfoHTML() {
    var inv = D.invitation;
    return '<div class="invite-info">' +
      '<div><span class="k">' + esc(t("time")) + ':</span><span class="v">' + esc(L(inv.time)) + ", " + esc(L(inv.date)) + "</span></div>" +
      '<div><span class="k">' + esc(t("venue")) + ':</span><span class="v">' + esc(L(inv.venue)) + "</span></div>" +
      "</div>";
  }

  /* ---------- Welcome & invitation flow ---------- */
  function openWelcome(step) {
    var ws = { step: step || "ask", draft: getGuest(), error: false };

    openModal({
      className: "welcome-modal",
      render: function () {
        if (ws.step === "ask") {
          return '<h2 id="m-title">' + esc(t("welcomeTitle")) + "</h2>" +
            "<p>" + esc(t("welcomeText")) + "</p>" +
            '<form class="welcome-form" novalidate>' +
            '<div class="term-input"><label for="guest-name">guest@grad:~$</label>' +
            '<input id="guest-name" type="text" maxlength="60" autocomplete="name" placeholder="' + esc(t("namePlaceholder")) + '" value="' + esc(ws.draft) + '"></div>' +
            '<p class="form-error" aria-live="polite">' + (ws.error ? esc(t("nameError")) : "") + "</p>" +
            '<div class="modal-actions">' +
            '<button type="button" class="btn" data-act="skip">' + esc(t("skip")) + "</button>" +
            '<button type="submit" class="btn primary">' + esc(t("submit")) + "</button>" +
            "</div></form>";
        }
        var p = D.profile;
        return '<div class="invite-header">' + esc(t("inviteHeader")) + "</div>" +
          '<p class="muted">' + esc(t("inviteDear")) + "</p>" +
          '<p class="guest-name">' + esc(getGuest()) + "</p>" +
          "<p>" + esc(t("inviteTo")) + "</p>" +
          '<p class="my-name">' + esc(p.name) + "</p>" +
          '<p class="muted">' + esc(L(p.title)) + " · " + esc(L(p.school)) + "</p>" +
          invitationInfoHTML() +
          '<p class="quote">“' + esc(L(p.quote)) + "”</p>" +
          "<p>" + esc(t("thanks")) + "</p>" +
          '<p class="signature">' + esc(D.invitation.signature) + "</p>" +
          '<div class="modal-actions">' +
          '<button type="button" class="btn" data-act="rename">' + esc(t("changeName")) + "</button>" +
          '<button type="button" class="btn primary" data-act="close">' + esc(t("close")) + "</button>" +
          "</div>";
      },
      bind: function (box, modal) {
        var input = box.querySelector("#guest-name");
        if (input) {
          input.addEventListener("input", function () { ws.draft = input.value; });
          var len = input.value.length;
          try { input.focus({ preventScroll: true }); input.setSelectionRange(len, len); } catch (e) { /* ignore */ }
        }
        var form = box.querySelector(".welcome-form");
        if (form) {
          form.addEventListener("submit", function (e) {
            e.preventDefault();
            var name = (input.value || "").replace(/\s+/g, " ").trim();
            if (!name) {
              ws.error = true;
              modal.rerender();
              return;
            }
            store.set(KEYS.guest, name);
            store.set(KEYS.welcomed, "1");
            ws.step = "invite";
            ws.error = false;
            modal.rerender();
            box.scrollTop = 0;
            var c = box.querySelector(".btn.primary");
            if (c) { try { c.focus({ preventScroll: true }); } catch (e2) { /* ignore */ } }
          });
        }
        box.querySelectorAll("[data-act]").forEach(function (b) {
          b.addEventListener("click", function () {
            var act = b.getAttribute("data-act");
            if (act === "skip" || act === "close") modal.close();
            else if (act === "rename") { ws.step = "ask"; ws.draft = getGuest(); ws.error = false; modal.rerender(); }
          });
        });
      },
      onClose: function () { store.set(KEYS.welcomed, "1"); }
    });
  }

  function openInvitation() {
    openWelcome(getGuest() ? "invite" : "ask");
  }

  /* ---------- Header / Footer ---------- */
  function renderHeader() {
    var page = document.body.getAttribute("data-page");
    var links = [
      { href: "index.html", key: "navHome", id: "home" },
      { href: "achievements.html", key: "navAchievements", id: "achievements" },
      { href: "work.html", key: "navWork", id: "work" }
    ];
    var nav = links.map(function (l) {
      var active = l.id === page;
      return '<a href="' + l.href + '"' + (active ? ' class="active" aria-current="page"' : "") + ">" + esc(t(l.key)) + "</a>";
    }).join("");
    var themeLabel = state.theme === "light" ? t("themeToDark") : t("themeToLight");

    $("#site-header").innerHTML =
      '<div class="container header-inner">' +
      '<a class="brand" href="index.html"><span class="bolt" aria-hidden="true">⚡&#xFE0E;</span>' + esc(D.profile.handle) + '<span class="cursor">_</span></a>' +
      '<nav class="nav" id="nav" aria-label="Main">' + nav + "</nav>" +
      '<div class="tools">' +
      '<button type="button" class="icon-btn" id="invite-btn" title="' + esc(t("openInvite")) + '" aria-label="' + esc(t("openInvite")) + '">💌</button>' +
      '<button type="button" class="icon-btn" id="lang-btn" aria-label="Language: ' + state.lang.toUpperCase() + '">' +
      '<span class="' + (state.lang === "vi" ? "on" : "off") + '">VI</span>&nbsp;|&nbsp;<span class="' + (state.lang === "en" ? "on" : "off") + '">EN</span></button>' +
      '<button type="button" class="icon-btn" id="theme-btn" title="' + esc(themeLabel) + '" aria-label="' + esc(themeLabel) + '">' + (state.theme === "light" ? "☾" : "☀") + "</button>" +
      '<button type="button" class="icon-btn menu-btn" id="menu-btn" aria-controls="nav" aria-expanded="false" aria-label="' + esc(t("menu")) + '">☰</button>' +
      "</div></div>";

    $("#invite-btn").addEventListener("click", openInvitation);
    $("#lang-btn").addEventListener("click", function () { setLang(state.lang === "vi" ? "en" : "vi"); });
    $("#theme-btn").addEventListener("click", toggleTheme);
    var menuBtn = $("#menu-btn"), navEl = $("#nav");
    menuBtn.addEventListener("click", function () {
      var open = navEl.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.textContent = open ? "✕" : "☰";
    });
  }

  function renderFooter() {
    $("#site-footer").innerHTML = '<div class="container">© ' + new Date(D.ceremonyDate).getFullYear() + " " +
      esc(D.profile.name) + " · " + esc(t("footer")) + "</div>";
  }

  /* ---------- Page renderers ---------- */
  function statusLabel(s) {
    return s === "clear" ? t("statusClear") : s === "current" ? t("statusCurrent") : t("statusNext");
  }

  function timelineHTML(items) {
    return '<ol class="timeline">' + items.map(function (it) {
      var st = esc(it.status || "clear");
      return '<li class="tl-item reveal ' + st + '">' +
        '<div class="tl-date">' + esc(L(it.date)) + '<span class="badge ' + st + '">' + esc(statusLabel(it.status)) + "</span></div>" +
        '<h3 class="tl-title">' + (it.icon ? esc(it.icon) + " " : "") + esc(L(it.title)) + "</h3>" +
        '<p class="tl-desc">' + esc(L(it.desc)) + "</p></li>";
    }).join("") + "</ol>";
  }

  function renderHome() {
    var p = D.profile;
    var contacts = D.contact.map(function (c) {
      var ext = /^https?:/i.test(c.href);
      return '<a class="contact-item" href="' + esc(safeUrl(c.href)) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" +
        '<span class="contact-icon" aria-hidden="true">' + esc(c.icon) + "</span>" +
        '<span class="contact-text"><small>' + esc(L(c.label)) + "</small>" + esc(c.value) + "</span></a>";
    }).join("");

    return '<div class="container">' +
      '<section class="hero">' +
      '<div class="avatar-wrap"><img class="avatar" src="' + esc(p.avatar) + '" alt="' + esc(p.name) + '" width="190" height="190"></div>' +
      '<div class="hero-text">' +
      '<p class="handle">@' + esc(p.handle) + "</p>" +
      '<h1 class="glitch" data-text="' + esc(p.name) + '" aria-label="' + esc(p.name) + '">' + esc(p.name) + "</h1>" +
      '<p class="typed" id="typed" aria-label="' + esc(L(p.title)) + '"></p>' +
      '<ul class="meta-list">' +
      '<li><span class="k">' + esc(t("school")) + '</span><span class="v">' + esc(L(p.school)) + "</span></li>" +
      '<li><span class="k">' + esc(t("major")) + '</span><span class="v">' + esc(L(p.major)) + "</span></li>" +
      '<li><span class="k">' + esc(t("ceremony")) + '</span><span class="v">' + esc(L(D.invitation.date)) + "</span></li>" +
      "</ul>" +
      '<blockquote class="quote">“' + esc(L(p.quote)) + "”</blockquote>" +
      "</div></section>" +

      '<section class="section reveal">' +
      '<div class="terminal"><div class="terminal-bar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>' +
      '<span class="terminal-title">' + esc(p.handle.toLowerCase()) + "@grad: ~/" + esc(t("aboutTitle")) + "</span></div>" +
      '<div class="terminal-body"><span class="prompt">$</span> cat ' + esc(t("aboutTitle")) + "<p>" + esc(L(p.about)) + "</p></div></div>" +
      "</section>" +

      '<section class="section"><h2 class="section-title">' + esc(t("journeyTitle")) + "</h2>" + timelineHTML(D.timeline) + "</section>" +

      '<section class="section reveal"><h2 class="section-title">' + esc(t("contactTitle")) + "</h2>" +
      '<div class="contact-list">' + contacts + "</div></section>" +

      '<section class="section"><h2 class="section-title">' + esc(t("gameTitle")) + "</h2>" +
      '<div id="game-slot"></div></section>' +
      "</div>";
  }

  function renderAchievements() {
    var cards = D.achievements.map(function (a) {
      return '<article class="card reveal">' +
        '<div class="card-icon" aria-hidden="true">' + esc(a.icon || "★") + "</div>" +
        (a.date ? '<div class="card-date">' + esc(L(a.date)) + "</div>" : "") +
        "<h3>" + esc(L(a.title)) + "</h3>" +
        "<p>" + esc(L(a.desc)) + "</p></article>";
    }).join("");
    return '<div class="container">' +
      '<h1 class="page-title">' + esc(t("achievementsTitle")) + "</h1>" +
      '<p class="section-sub" style="margin-top:0">' + esc(t("achievementsSub")) + "</p>" +
      '<div class="grid">' + cards + "</div>" +
      '<section class="section"><h2 class="section-title">' + esc(t("questTitle")) + "</h2>" +
      '<p class="section-sub">' + esc(t("questSub")) + "</p>" +
      '<div id="quest-slot"></div></section>' +
      "</div>";
  }

  function renderWork() {
    var w = D.work;
    var tasks = w.tasks.map(function (x) { return '<li class="reveal">' + esc(L(x)) + "</li>"; }).join("");
    var skills = w.skills.map(function (s) { return '<span class="tag">' + esc(L(s)) + "</span>"; }).join("");
    return '<div class="container">' +
      '<h1 class="page-title">' + esc(t("workTitle")) + "</h1>" +
      '<section class="section card job-card reveal" style="margin-top:20px">' +
      '<div class="job-head"><h2 class="job-position">' + esc(L(w.position)) + "</h2>" +
      '<div class="job-company">@ ' + esc(w.company) + (w.companyDesc ? " <small>(" + esc(L(w.companyDesc)) + ")</small>" : "") + "</div></div>" +
      '<div class="job-meta"><span>' + esc(t("since")) + ": <b>" + esc(L(w.start)) + "</b></span>" +
      "<span>" + esc(t("location")) + ": <b>" + esc(L(w.location)) + "</b></span></div>" +
      "<p style=\"margin:0\">" + esc(L(w.description)) + "</p></section>" +
      '<section class="section"><h2 class="section-title">' + esc(t("tasksTitle")) + '</h2><ul class="task-list">' + tasks + "</ul></section>" +
      '<section class="section reveal"><h2 class="section-title">' + esc(t("skillsTitle")) + '</h2><div class="tags">' + skills + "</div></section>" +
      '<section class="section"><h2 class="section-title">' + esc(t("careerTitle")) + "</h2>" + timelineHTML(w.career) + "</section>" +
      "</div>";
  }

  /* ---------- Typing effect ---------- */
  var typingTimer = null;
  function startTyping() {
    clearTimeout(typingTimer);
    var el = $("#typed");
    if (!el) return;
    var text = L(D.profile.title);
    if (reduceMotion) { el.textContent = text; return; }
    var i = 0;
    el.textContent = "";
    (function step() {
      el.textContent = text.slice(0, i);
      if (i++ < text.length) typingTimer = setTimeout(step, 70);
    })();
  }

  /* ---------- Reveal on scroll ---------- */
  var revealObserver = null;
  function setupReveal() {
    var els = document.querySelectorAll(".reveal:not(.visible)");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("visible"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("visible"); revealObserver.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    }
    els.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Render all ---------- */
  var questInstance = null;

  function renderAll() {
    document.documentElement.lang = state.lang;
    var page = document.body.getAttribute("data-page") || "home";
    renderHeader();
    renderFooter();

    if (questInstance) { questInstance.destroy(); questInstance = null; }

    var html = page === "achievements" ? renderAchievements() : page === "work" ? renderWork() : renderHome();
    $("#content").innerHTML = html;

    var titles = { home: D.profile.name + " — " + t("ceremony"), achievements: t("achievementsTitle") + " — " + D.profile.name, work: t("workTitle") + " — " + D.profile.name };
    document.title = titles[page] || D.profile.name;

    if (page === "home") {
      startTyping();
      var slot = $("#game-slot");
      if (slot && window.GradGame) window.GradGame.mount(slot);
    }
    if (page === "achievements") {
      var qs = $("#quest-slot");
      if (qs && window.JourneyQuest) questInstance = window.JourneyQuest.create(qs);
    }
    setupReveal();
  }

  /* ---------- Nền bo mạch: dòng điện chạy trên đường mạch ---------- */
  var circuit = (function () {
    var canvas, ctx, board, bctx, W = 0, H = 0, dpr = 1, lastW = 0, raf = 0, lastT = 0;
    var G = 28, traces = [], chips = [], pulses = [], flashes = [], colors;
    var RING = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

    function rnd(n) { return Math.floor(Math.random() * n); }

    function pickColors() {
      colors = state.theme === "light"
        ? { trace: "rgba(29,78,216,0.35)", pad: "#9fb3d9", hole: "#f4f7fc", chip: "rgba(29,78,216,0.08)", pin: "#9fb3d9", silk: "rgba(27,42,74,0.4)", pulse: "214,40,57", core: "#ffffff" }
        : { trace: "rgba(77,163,255,0.35)", pad: "rgba(200,214,238,0.8)", hole: "#0a1630", chip: "rgba(5,12,28,0.92)", pin: "rgba(200,214,238,0.6)", silk: "rgba(220,230,245,0.35)", pulse: "255,90,105", core: "#ffffff" };
    }

    function build() {
      var cols = Math.floor(W / G), rows = Math.floor(H / G);
      var used = {};
      function k(c, r) { return c + "," + r; }
      function free(c, r) { return c > 0 && r > 0 && c < cols && r < rows && !used[k(c, r)]; }

      function grow(c, r, d, segs, pinStart) {
        var cells = [[c, r]], pts = [[c, r]];
        used[k(c, r)] = 1;
        for (var s = 0; s < segs; s++) {
          var len = 2 + rnd(6), moved = 0;
          for (var i = 0; i < len; i++) {
            var nc = c + RING[d][0], nr = r + RING[d][1];
            if (!free(nc, nr)) break;
            c = nc; r = nr; used[k(c, r)] = 1; cells.push([c, r]); moved++;
          }
          if (moved) pts.push([c, r]);
          if (moved < len) break;
          d = (d + (Math.random() > 0.5 ? 1 : 7)) % 8;
        }
        if (cells.length < 4) return;
        var px = pts.map(function (p) { return [p[0] * G, p[1] * G]; });
        var lens = [], total = 0;
        for (var j = 1; j < px.length; j++) {
          var L = Math.hypot(px[j][0] - px[j - 1][0], px[j][1] - px[j - 1][1]);
          lens.push(L); total += L;
        }
        var vias = [];
        for (var v = 1; v < px.length - 1; v++) if (Math.random() > 0.7) vias.push(px[v]);
        traces.push({ pts: px, lens: lens, len: total, pin: !!pinStart, vias: vias });
      }

      traces = []; chips = [];
      var nChips = Math.max(2, Math.round((W * H) / 600000));
      for (var a = 0; a < nChips * 6 && chips.length < nChips; a++) {
        var cw = 3 + rnd(4), ch = 2 + rnd(2);
        var c0 = 2 + rnd(Math.max(1, cols - cw - 4)), r0 = 2 + rnd(Math.max(1, rows - ch - 4));
        var ok = true;
        for (var x = c0 - 1; x <= c0 + cw + 1 && ok; x++) for (var y = r0 - 1; y <= r0 + ch + 1; y++) if (used[k(x, y)]) { ok = false; break; }
        if (!ok) continue;
        for (x = c0; x <= c0 + cw; x++) for (y = r0; y <= r0 + ch; y++) used[k(x, y)] = 1;
        chips.push({ c: c0, r: r0, w: cw, h: ch, label: "U" + (chips.length + 1) });
        for (x = c0; x <= c0 + cw; x++) {
          if (Math.random() > 0.25) grow(x, r0 - 1, 6, 2 + rnd(3), true);
          if (Math.random() > 0.25) grow(x, r0 + ch + 1, 2, 2 + rnd(3), true);
        }
      }
      var target = Math.round((W * H) / 18000);
      for (var t = 0; t < target * 4 && traces.length < target; t++) {
        var sc = 1 + rnd(cols - 1), sr = 1 + rnd(rows - 1);
        if (free(sc, sr)) grow(sc, sr, rnd(4) * 2, 2 + rnd(4), false);
      }
      pulses = [];
      flashes = [];
      var nP = Math.min(traces.length, 4 + Math.round(traces.length / 6));
      for (var p = 0; p < nP; p++) pulses.push(newPulse(true));
      drawBoard();
    }

    function newPulse(randomStart) {
      var tr = traces[rnd(traces.length)];
      return { tr: tr, s: randomStart ? Math.random() * tr.len : 0, v: 1.6 + Math.random() * 2.4 };
    }

    function pad(c, x, y, r) {
      c.fillStyle = colors.pad;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = colors.hole;
      c.beginPath(); c.arc(x, y, r * 0.42, 0, Math.PI * 2); c.fill();
    }

    function drawBoard() {
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, W, H);
      bctx.lineCap = "round";
      bctx.lineJoin = "round";
      bctx.strokeStyle = colors.trace;
      bctx.lineWidth = 2;
      traces.forEach(function (tr) {
        bctx.beginPath();
        bctx.moveTo(tr.pts[0][0], tr.pts[0][1]);
        for (var i = 1; i < tr.pts.length; i++) bctx.lineTo(tr.pts[i][0], tr.pts[i][1]);
        bctx.stroke();
      });
      traces.forEach(function (tr) {
        var e = tr.pts[tr.pts.length - 1];
        pad(bctx, e[0], e[1], 4.5);
        if (!tr.pin) pad(bctx, tr.pts[0][0], tr.pts[0][1], 4.5);
        tr.vias.forEach(function (v) { pad(bctx, v[0], v[1], 3); });
      });
      chips.forEach(function (ch) {
        var x = ch.c * G - 6, y = ch.r * G - 6, w = ch.w * G + 12, h = ch.h * G + 12;
        bctx.fillStyle = colors.pin;
        for (var i = 0; i <= ch.w; i++) {
          bctx.fillRect(ch.c * G + i * G - 3, y - 8, 6, 9);
          bctx.fillRect(ch.c * G + i * G - 3, y + h - 1, 6, 9);
        }
        bctx.fillStyle = colors.chip;
        bctx.fillRect(x, y, w, h);
        bctx.strokeStyle = colors.silk;
        bctx.lineWidth = 1;
        bctx.strokeRect(x - 4.5, y - 12.5, w + 9, h + 25);
        bctx.fillStyle = colors.silk;
        bctx.beginPath(); bctx.arc(x + 8, y + 8, 3, 0, Math.PI * 2); bctx.fill();
        bctx.font = "10px monospace";
        bctx.fillText(ch.label, x - 4, y - 16);
      });
    }

    function pointAt(tr, s) {
      for (var i = 0; i < tr.lens.length; i++) {
        if (s <= tr.lens[i]) {
          var f = s / tr.lens[i], a = tr.pts[i], b = tr.pts[i + 1];
          return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
        }
        s -= tr.lens[i];
      }
      return tr.pts[tr.pts.length - 1];
    }

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (ts - lastT < 30) return;
      var dt = Math.max(0, Math.min(3, (ts - lastT) / 16.667));
      lastT = ts;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(board, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (var i = 0; i < pulses.length; i++) {
        var p = pulses[i];
        p.s += p.v * dt;
        if (p.s > p.tr.len) {
          var end = p.tr.pts[p.tr.pts.length - 1];
          flashes.push({ x: end[0], y: end[1], life: 1 });
          pulses[i] = newPulse(false);
          continue;
        }
        for (var j = 7; j >= 0; j--) {
          var s = p.s - j * 5;
          if (s < 0) continue;
          var pt = pointAt(p.tr, s), a = (1 - j / 8);
          ctx.fillStyle = "rgba(" + colors.pulse + "," + (a * 0.55).toFixed(3) + ")";
          ctx.beginPath(); ctx.arc(pt[0], pt[1], 1.2 + a * 2, 0, Math.PI * 2); ctx.fill();
        }
        var head = pointAt(p.tr, p.s);
        ctx.fillStyle = "rgba(" + colors.pulse + ",0.25)";
        ctx.beginPath(); ctx.arc(head[0], head[1], 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = colors.core;
        ctx.beginPath(); ctx.arc(head[0], head[1], 2.2, 0, Math.PI * 2); ctx.fill();
      }
      for (var f = flashes.length - 1; f >= 0; f--) {
        var fl = flashes[f];
        fl.life -= 0.05 * dt;
        if (fl.life <= 0) { flashes.splice(f, 1); continue; }
        ctx.fillStyle = "rgba(" + colors.pulse + "," + (fl.life * 0.5).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(fl.x, fl.y, 4 + (1 - fl.life) * 10, 0, Math.PI * 2); ctx.fill();
      }
    }

    function drawStatic() {
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(board, 0, 0);
    }

    function setup(force) {
      var w = window.innerWidth;
      var h = Math.max(window.innerHeight, (window.screen && window.screen.height) || 0);
      // Chỉ dựng lại khi đổi chiều rộng: thanh địa chỉ mobile ẩn/hiện không làm reset
      if (!force && w === lastW && h <= H) return;
      lastW = w; W = w; H = h;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = board.width = Math.round(W * dpr);
      canvas.height = board.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      build();
      drawStatic();
    }

    function updateColors() {
      pickColors();
      if (bctx) { drawBoard(); drawStatic(); }
    }

    function start() { if (!raf && !reduceMotion && canvas) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; }

    function init() {
      canvas = document.getElementById("matrix");
      if (!canvas || !canvas.getContext) return;
      ctx = canvas.getContext("2d");
      board = document.createElement("canvas");
      bctx = board.getContext("2d");
      pickColors();
      setup(true);
      window.addEventListener("resize", function () { setup(false); });
      window.addEventListener("orientationchange", function () { setTimeout(function () { setup(false); }, 200); });
      document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
      start();
    }

    return { init: init, updateColors: updateColors };
  })();
  /* ---------- Public API ---------- */
  window.App = {
    get lang() { return state.lang; },
    get reduceMotion() { return reduceMotion; },
    t: t,
    L: L,
    esc: esc,
    store: store,
    data: D,
    setLang: setLang,
    onLangChange: onLangChange,
    openModal: openModal,
    getGuest: getGuest,
    invitationInfoHTML: invitationInfoHTML,
    hasModal: function () { return !!activeModal; }
  };

  /* ---------- Init ---------- */
  function init() {
    circuit.init();
    applyTheme();
    renderAll();
    if (!store.get(KEYS.welcomed)) setTimeout(function () { if (!activeModal) openWelcome("ask"); }, 600);
  }

  // Chờ DOMContentLoaded để game.js / quest.js (defer, nạp sau main.js) sẵn sàng
  if (document.readyState === "complete") init();
  else document.addEventListener("DOMContentLoaded", init);
})();
