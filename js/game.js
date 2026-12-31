(function () {
  "use strict";

  var W = 800, H = 200, PX = 3, GROUND = 168;
  var COLORS = {
    bg: "#0a1630", ground: "#4da3ff", groundDim: "#2b4f86", text: "#dce6f5",
    accent: "#4da3ff", star: "#2a4470", danger: "#ff4d5e"
  };

  var SP = window.PixelSprites;
  var GRAD_A = SP.GRAD_A, GRAD_B = SP.GRAD_B, BUG = SP.BUG;

  var HI_KEY = "grad.hi";

  var root, canvas, ctx, hintEl;
  var visible = false, raf = 0, last = 0;
  var game = null, hi = 0, overAt = 0, goModal = null;
  var stars = [];

  function App() { return window.App; }
  function pad(n) { n = Math.floor(n); return ("00000" + n).slice(-5); }

  function drawSprite(sprite, x, y, scale) { SP.draw(ctx, sprite, x, y, scale); }

  function newGame() {
    return {
      state: "ready",
      y: 0, vy: 0, onGround: true,
      speed: 6, dist: 0, score: 0, frame: 0,
      obstacles: [], nextSpawn: 420, groundOff: 0
    };
  }

  function playerBox(g) {
    var h = GRAD_A.length * PX, w = 12 * PX;
    return { x: 60 + 6, y: GROUND - h + g.y + 4, w: w - 12, h: h - 6 };
  }

  function spawn(g) {
    var count = g.speed > 8 && Math.random() > 0.65 ? 2 : 1;
    var scale = Math.random() > 0.5 ? 3 : 2.5;
    g.obstacles.push({ x: W + 10, count: count, scale: scale, w: 11 * scale * count + (count - 1) * 4, h: 8 * scale });
    var gap = 260 + Math.random() * 320 + g.speed * 18;
    g.nextSpawn = gap;
  }

  function update(g, dt) {
    g.frame += dt;
    g.speed = Math.min(13, g.speed + 0.0025 * dt);
    var move = g.speed * dt;
    g.dist += move;
    g.score = g.dist / 10;
    g.groundOff = (g.groundOff + move) % 40;

    if (!g.onGround) {
      g.vy += 0.9 * dt;
      g.y += g.vy * dt;
      if (g.y >= 0) { g.y = 0; g.vy = 0; g.onGround = true; }
    }

    g.nextSpawn -= move;
    if (g.nextSpawn <= 0) spawn(g);

    var pb = playerBox(g);
    for (var i = g.obstacles.length - 1; i >= 0; i--) {
      var o = g.obstacles[i];
      o.x -= move;
      if (o.x + o.w < -20) { g.obstacles.splice(i, 1); continue; }
      var oy = GROUND - o.h;
      if (pb.x < o.x + o.w - 4 && pb.x + pb.w > o.x + 4 && pb.y < oy + o.h && pb.y + pb.h > oy + 4) {
        gameOver(g);
        return;
      }
    }
    for (var s = 0; s < stars.length; s++) {
      stars[s].x -= move * 0.08;
      if (stars[s].x < 0) stars[s].x += W;
    }
  }

  function draw() {
    var g = game;
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = COLORS.star;
    for (var s = 0; s < stars.length; s++) ctx.fillRect(Math.round(stars[s].x), stars[s].y, 2, 2);

    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, GROUND, W, 2);
    ctx.fillStyle = COLORS.groundDim;
    for (var x = -g.groundOff; x < W; x += 40) {
      ctx.fillRect(Math.round(x), GROUND + 8, 6, 2);
      ctx.fillRect(Math.round(x + 22), GROUND + 16, 3, 2);
    }

    for (var i = 0; i < g.obstacles.length; i++) {
      var o = g.obstacles[i];
      for (var k = 0; k < o.count; k++) drawSprite(BUG, o.x + k * (11 * o.scale + 4), GROUND - o.h, o.scale);
    }

    var sprite = g.state === "running" && g.onGround ? (Math.floor(g.frame / 6) % 2 ? GRAD_B : GRAD_A) : GRAD_A;
    drawSprite(sprite, 60, GROUND - GRAD_A.length * PX + g.y, PX);

    ctx.font = '12px "Press Start 2P", monospace';
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.text;
    ctx.fillText("HI " + pad(Math.max(hi, g.score)) + " " + pad(g.score), W - 14, 14);

    ctx.textAlign = "center";
    if (g.state === "ready") {
      ctx.fillStyle = COLORS.accent;
      ctx.fillText("PRESS SPACE OR TAP TO START", W / 2, 70);
    } else if (g.state === "over") {
      ctx.fillStyle = COLORS.danger;
      ctx.fillText("GAME OVER", W / 2, 60);
      ctx.fillStyle = COLORS.text;
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText("PRESS SPACE OR TAP TO RETRY", W / 2, 88);
    }
  }

  function loop(now) {
    raf = 0;
    if (!game || game.state !== "running" || !visible) { draw(); return; }
    var dt = Math.max(0, Math.min(3, (now - last) / 16.667));
    last = now;
    update(game, dt);
    draw();
    if (game.state === "running") raf = requestAnimationFrame(loop);
  }

  function kick() {
    if (!raf && visible && game.state === "running") {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else if (!raf) draw();
  }

  function start() {
    game = newGame();
    game.state = "running";
    kick();
  }

  function action() {
    if (!game) return;
    var A = App();
    if (A && A.hasModal()) return;
    if (game.state === "ready") { start(); return; }
    if (game.state === "over") {
      if (performance.now() - overAt > 400) start();
      return;
    }
    if (game.onGround) { game.vy = -13; game.onGround = false; }
  }

  function gameOver(g) {
    g.state = "over";
    overAt = performance.now();
    if (g.score > hi) {
      hi = Math.floor(g.score);
      if (App()) App().store.set(HI_KEY, hi);
    }
    draw();
    setTimeout(function () { if (game === g && g.state === "over") showInvite(Math.floor(g.score)); }, 550);
  }

  function showInvite(score) {
    var A = App();
    if (!A) return;
    var D = A.data, esc = A.esc, t = A.t, L = A.L;
    goModal = A.openModal({
      className: "gameover-modal",
      render: function () {
        var guest = A.getGuest();
        var p = D.profile;
        return '<div class="pixel go-title">GAME OVER</div>' +
          '<p class="go-sub">' + esc(t("gameOverSub")) + "</p>" +
          '<div class="go-score">SCORE ' + pad(score) + " · HI " + pad(hi) + "</div>" +
          (guest
            ? '<p class="muted">' + esc(t("inviteDear")) + '</p><p class="guest-name">' + esc(guest) + "</p><p>" + esc(t("inviteTo")) + "</p>"
            : "<p>" + esc(t("inviteLine")) + "</p>") +
          '<p class="my-name">' + esc(p.name) + "</p>" +
          '<p class="muted">' + esc(L(p.title)) + " · " + esc(L(p.school)) + "</p>" +
          A.invitationInfoHTML() +
          '<p class="signature">' + esc(D.invitation.signature) + "</p>" +
          '<div class="modal-actions">' +
          '<button type="button" class="btn" data-act="close">' + esc(t("close")) + "</button>" +
          '<button type="button" class="btn primary" data-act="again">' + esc(t("playAgain")) + "</button>" +
          "</div>";
      },
      bind: function (box, modal) {
        box.querySelector('[data-act="close"]').addEventListener("click", function () { modal.close(); });
        box.querySelector('[data-act="again"]').addEventListener("click", function () { modal.close(); start(); });
      },
      onClose: function () { goModal = null; overAt = performance.now(); }
    });
  }

  function onKey(e) {
    if (e.code !== "Space" && e.key !== " " && e.key !== "ArrowUp") return;
    if (!visible) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (App() && App().hasModal()) return;
    e.preventDefault();
    action();
  }

  function build() {
    root = document.createElement("div");
    root.className = "game-wrap";
    canvas = document.createElement("canvas");
    canvas.className = "game-canvas";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "8-bit graduate runner game");
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = false;
    hintEl = document.createElement("p");
    hintEl.className = "game-hint";
    root.appendChild(canvas);
    root.appendChild(hintEl);

    for (var i = 0; i < 40; i++) stars.push({ x: Math.random() * W, y: Math.random() * (GROUND - 40) });
    hi = parseInt((App() && App().store.get(HI_KEY)) || "0", 10) || 0;
    game = newGame();

    canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); action(); });
    document.addEventListener("keydown", onKey);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) kick();
      }, { threshold: 0.4 }).observe(canvas);
    } else {
      visible = true;
    }

    if (document.fonts && document.fonts.load) {
      document.fonts.load('12px "Press Start 2P"').then(function () { if (!raf) draw(); }, function () {});
    }
  }

  window.GradGame = {
    mount: function (slot) {
      if (!root) build();
      slot.appendChild(root);
      hintEl.textContent = App() ? App().t("gameHint") : "";
      if (!raf) draw();
    }
  };
})();
