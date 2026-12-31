(function () {
  "use strict";

  var PALETTE = {
    K: "#26332b", Y: "#d4b25a", H: "#3a2a1c", S: "#e3b98f", E: "#0b0f0c",
    G: "#3f6fc0", W: "#e8efe9", R: "#d0645a", D: "#8a3a34", w: "#f4f4f4"
  };

  // Tân cử nhân đội mũ tốt nghiệp (12 x 16)
  var GRAD_A = [
    "..KKKKKKKK..",
    "KKKKKKKKKKKY",
    "...KKKKKK..Y",
    "...HSSSSH..Y",
    "...SESSES...",
    "...SSSSSS...",
    "....SSSS....",
    "...GGWWGG...",
    "..GGGWWGGG..",
    ".SGGGGGGGGS.",
    ".S.GGGGGG.S.",
    "...GGGGGG...",
    "...GGGGGG...",
    "...GG..GG...",
    "...SS...SS..",
    "..KK....KK.."
  ];
  var GRAD_B = GRAD_A.slice(0, 13).concat([
    "....GGGG....",
    "....SSSS....",
    "...KK..KK..."
  ]);

  // Con "bug" (11 x 8)
  var BUG = [
    "..D.....D..",
    "...D...D...",
    "..RRRRRRR..",
    "DRRwRRRwRRD",
    ".RRRRRRRRR.",
    "DRRRDDDRRRD",
    ".RRRRRRRRR.",
    "D.D.....D.D"
  ];

  function draw(ctx, sprite, x, y, scale) {
    for (var r = 0; r < sprite.length; r++) {
      var row = sprite[r];
      for (var c = 0; c < row.length; c++) {
        var ch = row.charAt(c);
        if (ch === ".") continue;
        ctx.fillStyle = PALETTE[ch];
        ctx.fillRect(Math.round(x + c * scale), Math.round(y + r * scale), Math.ceil(scale), Math.ceil(scale));
      }
    }
  }

  window.PixelSprites = { PALETTE: PALETTE, GRAD_A: GRAD_A, GRAD_B: GRAD_B, BUG: BUG, draw: draw };
})();
