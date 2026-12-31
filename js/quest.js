(function () {
  "use strict";

  var W = 800, H = 260, GROUND = 214, PX = 3, PLAYER_X = 150, SPACING = 520, FIRST = 380;
  var STATUS_COLOR = { clear: "#7cc0ff", current: "#ffffff", next: "#ff4d5e" };
  var C = {
    bg: "#0a1630", sky2: "#0f1f3d", star: "#2a4470", city: "#13284f", cityWin: "#2a4470",
    cityLit: "#e6eefc", ground: "#4da3ff", dirt: "#0d1b38", dirtDot: "#3a5a8c", post: "#8a99b3",
    board: "#0f1f3d", text: "#dce6f5", accent: "#4da3ff", danger: "#ff4d5e", warn: "#ffffff"
  };
  var PIXEL_FONT = '"Press Start 2P", monospace';

  function create(slot) {
    var A = window.App, SP = window.PixelSprites;
    var D = A.data, esc = A.esc, t = A.t, L = A.L;
    var items = D.timeline;
    var n = items.length;
    if (!n) return { destroy: function () {} };

    var milestones = items.map(function (it, i) {
      return { x: FIRST + i * SPACING, item: it, status: it.status || "clear" };
    });
    var bugs = [];
    for (var b = 0; b < n; b++) bugs.push({ x: (b === 0 ? FIRST : milestones[b].x) - SPACING / 2 });
    bugs[0].x = FIRST - 200;
    var worldEnd = milestones[n - 1].x;

    var stars = [], buildings = [];
    for (var s = 0; s < 50; s++) stars.push({ x: Math.random() * W, y: Math.random() * 120, b: Math.random() > 0.8 });
    var bx = 0;
    while (bx < W * 2) {
      var bw = 40 + Math.floor(Math.random() * 50), bh = 40 + Math.floor(Math.random() * 90);
      var wins = [];
      for (var wy = 8; wy < bh - 10; wy += 14) for (var wx = 6; wx < bw - 8; wx += 12) wins.push({ x: wx, y: wy, lit: Math.random() > 0.8 });
      buildings.push({ x: bx, w: bw, h: bh, wins: wins });
      bx += bw + 6 + Math.floor(Math.random() * 14);
    }
    var cityW = bx;

    var st = {
      px: 0, py: 0, vy: 0, onGround: true,
      mode: "run", timer: 0, nextIdx: 0, activeIdx: -1,
      paused: A.reduceMotion, frame: 0,
      typed: 0, typeText: "", typeShown: -1
    };

    var clearCount = items.filter(function (i) { return i.status === "clear"; }).length;
    var lv = items.filter(function (i) { return i.status === "clear" || i.status === "current"; }).length;
    var xp = Math.round((clearCount / n) * 100);
    var itemIcons = D.achievements.map(function (a) { return a.icon || "★"; }).join("");

    var root = document.createElement("div");
    root.className = "quest";
    root.innerHTML =
      '<div class="quest-hud">' +
      '<span><span class="lbl">PLAYER</span> ' + esc(String(D.profile.handle).toUpperCase()) + "</span>" +
      '<span><span class="lbl">LV</span> ' + lv + "</span>" +
      '<span class="xp"><span class="lbl">XP</span><span class="xp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + xp + '"><span class="xp-fill" style="width:' + xp + '%"></span></span>' + xp + "%</span>" +
      '<span><span class="lbl">ITEMS</span> <span class="items">' + esc(itemIcons) + "</span></span>" +
      "</div>" +
      '<canvas class="quest-canvas" role="img" aria-label="Journey Quest 8-bit"></canvas>' +
      '<div class="quest-dialog" aria-live="polite"><span class="who"></span><p class="txt"></p></div>' +
      '<div class="quest-controls">' +
      '<button type="button" class="quest-btn" data-act="pause"></button>' +
      '<div class="quest-tiles">' + milestones.map(function (m, i) {
        return '<button type="button" class="quest-tile ' + esc(m.status) + '" data-idx="' + i + '" aria-label="' + esc(L(m.item.title)) + '">' +
          esc(m.item.icon || "★") + "<small>" + (i + 1) + "</small></button>";
      }).join("") + "</div>" +
      '<p class="quest-keys">' + esc(t("questKeys")) + "</p>" +
      "</div>";
    slot.appendChild(root);

    var canvas = root.querySelector("canvas");
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = false;

    var whoEl = root.querySelector(".who"), txtEl = root.querySelector(".txt");
    var pauseBtn = root.querySelector('[data-act="pause"]');
    var tiles = root.querySelectorAll(".quest-tile");

    function stageLabel(i) {
      var m = milestones[i];
      var tag = m.status === "next" ? "BOSS" : m.status === "current" ? "IN PROGRESS" : "CLEAR";
      return "STAGE " + (i + 1) + " \u00B7 " + tag;
    }

    function setDialog(i, instant) {
      var it = milestones[i].item;
      whoEl.textContent = stageLabel(i);
      st.typeText = (it.icon ? it.icon + " " : "") + L(it.date) + " — " + L(it.title) + ": " + L(it.desc);
      st.typed = instant ? st.typeText.length : 0;
      st.typeShown = -1;
      renderType();
    }
    function renderType() {
      var k = Math.min(st.typeText.length, Math.floor(st.typed));
      if (k !== st.typeShown) { st.typeShown = k; txtEl.textContent = st.typeText.slice(0, k); }
    }

    function updatePauseBtn() {
      pauseBtn.textContent = st.paused ? t("resume") : t("pause");
      pauseBtn.setAttribute("aria-pressed", String(st.paused));
    }
    function updateTiles() {
      tiles.forEach(function (tile, i) { tile.classList.toggle("active", i === st.activeIdx); });
    }

    function arrive(i) {
      st.px = milestones[i].x;
      st.mode = "celebrate";
      st.timer = 150;
      st.activeIdx = i;
      st.nextIdx = i;
      if (st.onGround) { st.vy = -7; st.onGround = false; }
      setDialog(i, A.reduceMotion);
      updateTiles();
    }

    function goTo(i) {
      i = (i + n) % n;
      st.py = 0; st.vy = 0; st.onGround = true;
      arrive(i);
      draw();
    }

    function update(dt) {
      st.frame += dt;
      if (st.mode === "run") {
        st.px += 2.4 * dt;
        for (var k = 0; k < bugs.length; k++) {
          var d = bugs[k].x - st.px;
          if (d > 18 && d < 48 && st.onGround) { st.vy = -9; st.onGround = false; }
        }
        if (st.px >= milestones[st.nextIdx].x) arrive(st.nextIdx);
      } else if (st.mode === "celebrate") {
        st.timer -= dt;
        if (st.timer <= 0) {
          if (st.nextIdx >= n - 1) { st.mode = "newgame"; st.timer = 110; }
          else { st.nextIdx++; st.mode = "run"; }
        }
      } else if (st.mode === "newgame") {
        st.timer -= dt;
        st.px += 2.4 * dt;
        if (st.timer <= 0) { st.px = 0; st.nextIdx = 0; st.mode = "run"; }
      }
      if (!st.onGround) {
        st.vy += 0.5 * dt;
        st.py += st.vy * dt;
        if (st.py >= 0) { st.py = 0; st.vy = 0; st.onGround = true; }
      }
      if (st.typed < st.typeText.length) { st.typed += 0.9 * dt; renderType(); }
    }

    function drawCastle(x) {
      var base = GROUND;
      ctx.fillStyle = "#2a1d1d";
      ctx.fillRect(x, base - 80, 110, 80);
      ctx.fillRect(x - 14, base - 110, 34, 110);
      ctx.fillRect(x + 90, base - 110, 34, 110);
      for (var k = 0; k < 4; k++) {
        ctx.fillRect(x - 14 + k * 10, base - 118, 6, 8);
        ctx.fillRect(x + 90 + k * 10, base - 118, 6, 8);
      }
      for (var j = 0; j < 6; j++) ctx.fillRect(x + 4 + j * 18, base - 88, 10, 8);
      ctx.fillStyle = "#0a1630";
      ctx.fillRect(x + 40, base - 40, 30, 40);
      ctx.fillStyle = C.danger;
      ctx.fillRect(x + 2, base - 140, 3, 22);
      ctx.fillRect(x + 5, base - 140, 14, 9);
      ctx.fillRect(x + 106, base - 140, 3, 22);
      ctx.fillRect(x + 109, base - 140, 14, 9);
      ctx.fillStyle = "#5a2e2a";
      ctx.fillRect(x - 6, base - 70, 8, 12);
      ctx.fillRect(x + 104, base - 70, 8, 12);
    }

    function drawSign(m, sx, i) {
      var color = STATUS_COLOR[m.status] || C.accent;
      if (m.status === "next") drawCastle(sx + 40);
      ctx.fillStyle = C.post;
      ctx.fillRect(sx - 3, GROUND - 60, 6, 60);
      ctx.fillStyle = C.board;
      ctx.fillRect(sx - 34, GROUND - 108, 68, 50);
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.strokeRect(sx - 34, GROUND - 108, 68, 50);
      ctx.font = "24px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";
      ctx.fillText(m.item.icon || "★", sx, GROUND - 82);
      ctx.font = "8px " + PIXEL_FONT;
      ctx.fillStyle = color;
      ctx.textBaseline = "alphabetic";
      ctx.fillText(m.status === "next" ? "BOSS" : "STAGE " + (i + 1), sx, GROUND - 116);
    }

    function draw() {
      var cam = st.px - PLAYER_X;
      var grad = ctx.createLinearGradient(0, 0, 0, GROUND);
      grad.addColorStop(0, C.bg);
      grad.addColorStop(1, C.sky2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      for (var s = 0; s < stars.length; s++) {
        var sxp = ((stars[s].x - cam * 0.05) % W + W) % W;
        ctx.fillStyle = stars[s].b ? "#9fc4ff" : C.star;
        ctx.fillRect(Math.round(sxp), stars[s].y, 2, 2);
      }

      var off = ((cam * 0.3) % cityW + cityW) % cityW;
      for (var rep = 0; rep < 2; rep++) {
        for (var k = 0; k < buildings.length; k++) {
          var bd = buildings[k];
          var x = Math.round(bd.x - off + rep * cityW);
          if (x > W || x + bd.w < 0) continue;
          ctx.fillStyle = C.city;
          ctx.fillRect(x, GROUND - bd.h, bd.w, bd.h);
          for (var w = 0; w < bd.wins.length; w++) {
            var wn = bd.wins[w];
            ctx.fillStyle = wn.lit ? C.cityLit : C.cityWin;
            ctx.fillRect(x + wn.x, GROUND - bd.h + wn.y, 4, 5);
          }
        }
      }

      ctx.fillStyle = C.dirt;
      ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = C.ground;
      ctx.fillRect(0, GROUND, W, 3);
      ctx.fillStyle = C.dirtDot;
      var go = ((cam % 32) + 32) % 32;
      for (var gx = -go; gx < W; gx += 32) {
        ctx.fillRect(Math.round(gx), GROUND + 12, 6, 3);
        ctx.fillRect(Math.round(gx + 16), GROUND + 26, 3, 3);
      }

      for (var i = 0; i < milestones.length; i++) {
        var mx = milestones[i].x - cam;
        if (mx > -200 && mx < W + 200) drawSign(milestones[i], mx, i);
      }
      for (var j = 0; j < bugs.length; j++) {
        var bxp = bugs[j].x - cam;
        if (bxp > -40 && bxp < W + 40) SP.draw(ctx, SP.BUG, bxp - 14, GROUND - 24, 2.6);
      }

      var running = st.mode !== "celebrate" && st.onGround && !st.paused;
      var sprite = running && Math.floor(st.frame / 7) % 2 ? SP.GRAD_B : SP.GRAD_A;
      SP.draw(ctx, sprite, PLAYER_X - 18, GROUND - SP.GRAD_A.length * PX + st.py, PX);

      if (st.mode === "celebrate") {
        ctx.fillStyle = C.warn;
        var ph = Math.floor(st.frame / 5) % 2;
        for (var q = 0; q < 5; q++) {
          var ang = (q / 5) * Math.PI * 2 + st.frame * 0.05;
          var rr = 34 + ph * 4;
          ctx.fillRect(Math.round(PLAYER_X + Math.cos(ang) * rr), Math.round(GROUND - 30 + st.py + Math.sin(ang) * rr), 4, 4);
        }
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (st.mode === "newgame") {
        ctx.font = "16px " + PIXEL_FONT;
        ctx.fillStyle = C.warn;
        ctx.fillText("\u21BB NEW GAME+", W / 2, 60);
      }
      if (st.paused) {
        ctx.fillStyle = "rgba(10,22,48,0.62)";
        ctx.fillRect(0, 0, W, H);
        ctx.font = "18px " + PIXEL_FONT;
        ctx.fillStyle = C.accent;
        ctx.fillText("PAUSED", W / 2, H / 2);
      }
    }

    var raf = 0, last = 0, visible = false, alive = true;
    function loop(now) {
      raf = 0;
      if (!alive || !visible || st.paused) { draw(); return; }
      var dt = Math.max(0, Math.min(3, (now - last) / 16.667));
      last = now;
      update(dt);
      draw();
      raf = requestAnimationFrame(loop);
    }
    function kick() {
      if (!alive) return;
      if (!raf && visible && !st.paused) { last = performance.now(); raf = requestAnimationFrame(loop); }
      else if (!raf) draw();
    }
    function togglePause() {
      st.paused = !st.paused;
      updatePauseBtn();
      if (st.paused) { cancelAnimationFrame(raf); raf = 0; draw(); }
      else kick();
    }

    pauseBtn.addEventListener("click", togglePause);
    canvas.addEventListener("click", togglePause);
    tiles.forEach(function (tile) {
      tile.addEventListener("click", function () { goTo(parseInt(tile.getAttribute("data-idx"), 10)); });
    });

    function onKey(e) {
      if (!visible || A.hasModal()) return;
      var tag = (e.target && e.target.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(tag)) return;
      if (e.code === "Space" || e.key === " ") { e.preventDefault(); togglePause(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); goTo(st.activeIdx + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(st.activeIdx < 0 ? n - 1 : st.activeIdx - 1); }
    }
    document.addEventListener("keydown", onKey);

    var io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) kick();
        else { cancelAnimationFrame(raf); raf = 0; }
      }, { threshold: 0.25 });
      io.observe(canvas);
    } else {
      visible = true;
    }

    if (st.paused) setDialog(0, true);
    else {
      whoEl.textContent = "START";
      st.typeText = String(D.profile.handle).toUpperCase() + " — " + t("questSub");
      st.typed = st.typeText.length;
      renderType();
    }
    updatePauseBtn();
    draw();
    if (document.fonts && document.fonts.load) {
      document.fonts.load("8px " + PIXEL_FONT).then(function () { if (alive && !raf) draw(); }, function () {});
    }

    return {
      destroy: function () {
        alive = false;
        cancelAnimationFrame(raf);
        raf = 0;
        if (io) io.disconnect();
        document.removeEventListener("keydown", onKey);
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  window.JourneyQuest = { create: create };
})();
