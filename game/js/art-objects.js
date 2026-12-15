// SECOND LIGHT — hand-drawn canvas motifs. 32 painters, each a small layered
// drawing (shadow, body, dark side, highlight, one asymmetric detail so a
// "mirrored" drift reads clearly). Objects are drawn centred on x with their
// feet on the baseline y; s is the perspective scale, c the colour record,
// flip mirrors the drawing, v is a 0..3 variant seed for small details.

'use strict';

(function () {
  function ell(ctx, x, y, rx, ry, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill; ctx.fill();
  }
  function circ(ctx, x, y, r, fill) { ell(ctx, x, y, r, r, fill); }
  function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function line(ctx, x1, y1, x2, y2, w, stroke) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = w; ctx.strokeStyle = stroke; ctx.lineCap = 'round'; ctx.stroke();
  }
  function rr(ctx, x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  function shadow(ctx, o, w) {
    ell(ctx, o.x + 4 * o.s, o.y + 2 * o.s, w * o.s, 5 * o.s, 'rgba(20,16,40,0.22)');
  }
  // Local frame: translate to (x, y), mirror if flipped, scale by s.
  // Painters then draw in "unit" space where 1 unit ≈ 1px at s = 1.
  function frame(ctx, o, painter) {
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.scale((o.flip ? -1 : 1) * o.s, o.s);
    painter(ctx, o.c, o.v);
    ctx.restore();
  }

  const PAINTERS = {
    pine(ctx, o) { shadow(ctx, o, 20); frame(ctx, o, (g, c) => {
      rect(g, -3, -16, 6, 16, '#6b4630');
      tri(g, -22, -14, 22, -14, 0, -46, c.dark);
      tri(g, -18, -32, 18, -32, 0, -62, c.main);
      tri(g, -13, -48, 13, -48, 0, -76, c.main);
      tri(g, -13, -48, 0, -48, 0, -76, c.light);
      circ(g, 9, -24, 3, '#e4572e'); circ(g, -11, -38, 3, '#e9b44c'); circ(g, 5, -56, 2.6, '#e4572e');
      line(g, 0, -76, 7, -84, 2.4, c.dark); circ(g, 8, -85, 3, '#e9b44c');
    }); },
    oak(ctx, o) { shadow(ctx, o, 24); frame(ctx, o, (g, c) => {
      rect(g, -4, -30, 8, 30, '#6b4630');
      line(g, 0, -28, -16, -44, 5, '#6b4630'); line(g, 0, -30, 15, -48, 5, '#6b4630');
      circ(g, -16, -52, 17, c.dark); circ(g, 16, -56, 18, c.dark); circ(g, 0, -68, 21, c.main);
      circ(g, -8, -74, 13, c.light); circ(g, 14, -44, 11, c.main);
      circ(g, -20, -46, 3, '#d64570'); circ(g, 10, -70, 3, '#d64570'); circ(g, 20, -58, 3, '#e9b44c');
      ell(g, 26, -6, 9, 5, c.dark); // fallen branch, asymmetric
    }); },
    house(ctx, o) { shadow(ctx, o, 30); frame(ctx, o, (g, c, v) => {
      rect(g, -26, -40, 52, 40, c.light);
      rect(g, -26, -40, 14, 40, c.main);
      tri(g, -32, -40, 32, -40, 0, -66, c.dark);
      tri(g, -32, -40, 0, -40, 0, -66, c.main);
      rect(g, 14, -62, 8, 16, '#8a8f98'); rect(g, 12, -66, 12, 5, '#6e7278');
      circ(g, 18, -72 - (v % 2) * 4, 4, 'rgba(255,255,255,0.75)');
      circ(g, 22, -80 - (v % 2) * 4, 5.5, 'rgba(255,255,255,0.55)');
      rr(g, -6, -26, 13, 26, 5, c.dark); circ(g, 4, -13, 1.8, '#e9b44c');
      rect(g, -21, -34, 11, 11, '#ffe9a8'); line(g, -15.5, -34, -15.5, -23, 2, c.dark);
      rect(g, 12, -34, 11, 11, '#ffe9a8'); line(g, 12, -28.5, 23, -28.5, 2, c.dark);
      tri(g, 26, 0, 40, 0, 33, -14, c.main); // lean-to on one side
    }); },
    lantern(ctx, o) { shadow(ctx, o, 13); frame(ctx, o, (g, c) => {
      line(g, 0, -58, 0, -46, 2.5, '#3a3348');
      ell(g, 0, -30, 17, 19, c.main);
      ell(g, -6, -30, 9, 18, c.light);
      for (let i = -2; i <= 2; i++) {
        g.beginPath(); g.ellipse(0, -30 + i * 8, 17 - Math.abs(i) * 2.4, 3.4, 0, 0, Math.PI);
        g.lineWidth = 1.6; g.strokeStyle = c.dark; g.stroke();
      }
      rect(g, -8, -52, 16, 5, '#3a3348'); rect(g, -8, -13, 16, 5, '#3a3348');
      line(g, 0, -8, 3, 2, 2, c.dark); circ(g, 3, 4, 3, '#e9b44c');
      circ(g, 0, -30, 5, 'rgba(255,240,190,0.9)');
    }); },
    lamppost(ctx, o) { shadow(ctx, o, 14); frame(ctx, o, (g, c) => {
      rect(g, -3, -64, 6, 64, '#33304a');
      ell(g, 0, -2, 11, 4, '#33304a');
      line(g, 0, -64, 20, -70, 4.5, '#33304a'); // arm reaches one way
      line(g, 20, -70, 20, -62, 2.5, '#33304a');
      tri(g, 11, -62, 29, -62, 20, -72, c.dark);
      circ(g, 20, -55, 8, '#ffe9a8'); circ(g, 17, -58, 3, '#fff7dd');
      circ(g, 20, -55, 13, 'rgba(255,220,140,0.22)');
      rect(g, -8, -34, 16, 12, c.main); rect(g, -8, -34, 16, 3, c.dark);
    }); },
    boat(ctx, o) { shadow(ctx, o, 30); frame(ctx, o, (g, c) => {
      g.beginPath(); g.moveTo(-32, -16); g.lineTo(34, -16); g.lineTo(24, 0); g.lineTo(-22, 0);
      g.closePath(); g.fillStyle = c.dark; g.fill();
      rect(g, -32, -20, 66, 5, c.main);
      line(g, -2, -18, -2, -66, 3.5, '#6b4630');
      tri(g, 1, -64, 1, -24, 26, -24, '#f7f1de'); // sail on one side
      tri(g, -5, -58, -5, -26, -22, -26, c.light);
      tri(g, -2, -66, 12, -62, -2, -57, '#d64570');
      circ(g, -14, -9, 3.4, '#ffe9a8'); circ(g, 2, -9, 3.4, '#ffe9a8'); circ(g, 18, -9, 3.4, '#ffe9a8');
    }); },
    clock(ctx, o) { shadow(ctx, o, 18); frame(ctx, o, (g, c, v) => {
      rect(g, -15, -72, 30, 72, c.dark);
      rect(g, -15, -72, 9, 72, c.main);
      tri(g, -20, -72, 20, -72, 0, -92, c.main);
      line(g, 0, -92, 0, -100, 2.5, c.dark); tri(g, 0, -100, 13, -96, 0, -92, '#d64570');
      circ(g, 0, -56, 13, '#fdf6e0'); circ(g, 0, -56, 13, 'rgba(0,0,0,0)');
      g.beginPath(); g.arc(0, -56, 13, 0, Math.PI * 2); g.lineWidth = 3; g.strokeStyle = c.dark; g.stroke();
      const a = (v * 1.7) % (Math.PI * 2);
      line(g, 0, -56, Math.sin(a) * 8, -56 - Math.cos(a) * 8, 2.6, '#2e2013');
      line(g, 0, -56, Math.sin(a * 2.3) * 10, -56 - Math.cos(a * 2.3) * 10, 1.8, '#2e2013');
      rr(g, -6, -24, 12, 24, 5, '#2e2013');
      rect(g, -11, -40, 7, 9, '#ffe9a8'); rect(g, 5, -40, 7, 9, '#ffe9a8');
    }); },
    jar(ctx, o) { shadow(ctx, o, 15); frame(ctx, o, (g, c) => {
      g.beginPath(); g.moveTo(-9, -44); g.lineTo(9, -44);
      g.bezierCurveTo(19, -36, 18, -8, 11, 0); g.lineTo(-11, 0);
      g.bezierCurveTo(-18, -8, -19, -36, -9, -44); g.closePath();
      g.fillStyle = c.main; g.fill();
      g.beginPath(); g.moveTo(-9, -44); g.lineTo(-2, -44);
      g.bezierCurveTo(-9, -34, -9, -10, -5, 0); g.lineTo(-11, 0);
      g.bezierCurveTo(-18, -8, -19, -36, -9, -44); g.closePath();
      g.fillStyle = c.light; g.fill();
      rect(g, -11, -50, 22, 7, c.dark);
      line(g, -14, -24, 14, -24, 3, '#fdf6e0'); line(g, -13, -16, 13, -16, 2, '#fdf6e0');
      circ(g, 6, -32, 3.4, '#fdf6e0');
      line(g, 10, -50, 20, -62, 3, '#2e9e6b'); ell(g, 22, -64, 6, 3.4, '#2e9e6b'); // sprig
    }); },
    books(ctx, o) { shadow(ctx, o, 20); frame(ctx, o, (g, c, v) => {
      const cols = [c.main, '#2f6fd0', '#e9b44c', '#9b4dca'];
      for (let i = 0; i < 4; i++) {
        const w = 38 - i * 4, y = -11 * (i + 1), x = -w / 2 + (i % 2 ? 3 : -2);
        rr(g, x, y, w, 10, 2, cols[(i + v) % 4]);
        rect(g, x + 3, y + 2, w - 10, 2.2, 'rgba(255,255,255,0.55)');
        rect(g, x + w - 6, y, 4, 10, 'rgba(0,0,0,0.18)');
      }
      line(g, 8, -44, 18, -58, 3, '#2e2013'); circ(g, 19, -60, 4, '#e9b44c'); // candle stub holder
      ell(g, 19, -66, 3, 5, '#ffb84d');
    }); },
    telescope(ctx, o) { shadow(ctx, o, 22); frame(ctx, o, (g, c) => {
      line(g, 0, -34, -16, 0, 4, '#4a3a28'); line(g, 0, -34, 15, 0, 4, '#4a3a28');
      line(g, 0, -34, 1, 0, 4, '#5d4a33');
      g.save(); g.translate(0, -40); g.rotate(-0.62);
      rr(g, -30, -8, 62, 16, 7, c.main);
      rr(g, -30, -8, 62, 6, 3, c.light);
      rect(g, 20, -10, 12, 20, c.dark); rect(g, -38, -5, 9, 10, '#33304a');
      circ(g, 33, 0, 6, '#bfe3ff');
      g.restore();
      circ(g, 0, -34, 5, '#e9b44c');
      ell(g, 24, -4, 10, 5, c.dark); // star chart roll on the ground
    }); },
    tent(ctx, o) { shadow(ctx, o, 32); frame(ctx, o, (g, c) => {
      tri(g, -36, 0, 36, 0, 0, -52, c.main);
      tri(g, -36, 0, 0, 0, 0, -52, c.light);
      tri(g, -11, 0, 11, 0, 0, -30, '#3a2412');
      tri(g, -11, 0, 0, 0, 0, -30, '#241605');
      line(g, 0, -52, 0, -64, 2.5, '#6b4630');
      tri(g, 0, -64, 16, -59, 0, -54, '#d64570');
      line(g, -36, 0, -46, 4, 2, '#8a6d4a'); line(g, 36, 0, 46, 4, 2, '#8a6d4a');
      circ(g, -24, -12, 3, '#fdf6e0'); circ(g, 24, -12, 3, '#fdf6e0'); circ(g, 0, -40, 3, '#fdf6e0');
    }); },
    coral(ctx, o) { shadow(ctx, o, 20); frame(ctx, o, (g, c) => {
      line(g, 0, 0, 0, -34, 9, c.main);
      line(g, 0, -20, -18, -38, 7, c.main); line(g, 0, -26, 17, -44, 7, c.main);
      line(g, -18, -38, -26, -52, 5, c.light); line(g, 17, -44, 26, -56, 5, c.light);
      line(g, 0, -34, -6, -54, 5.5, c.main); line(g, 0, -34, 8, -50, 5, c.dark);
      circ(g, -26, -54, 4.5, '#fdf6e0'); circ(g, 26, -58, 4.5, '#fdf6e0');
      circ(g, -6, -57, 4.5, '#fdf6e0'); circ(g, 9, -53, 4, '#fdf6e0');
      ell(g, -20, -3, 12, 6, c.dark); ell(g, 18, -2, 10, 5, c.dark);
      circ(g, 30, -30, 3, 'rgba(255,255,255,0.8)'); circ(g, 34, -42, 2.2, 'rgba(255,255,255,0.7)');
    }); },
    mushroom(ctx, o) { shadow(ctx, o, 18); frame(ctx, o, (g, c) => {
      g.beginPath(); g.moveTo(-8, 0); g.lineTo(-6, -26); g.lineTo(6, -26); g.lineTo(9, 0);
      g.closePath(); g.fillStyle = '#f2ead8'; g.fill();
      g.beginPath(); g.arc(0, -26, 26, Math.PI, 0); g.closePath();
      g.fillStyle = c.main; g.fill();
      g.beginPath(); g.arc(-9, -27, 15, Math.PI, Math.PI * 1.55); g.closePath();
      g.fillStyle = c.light; g.fill();
      circ(g, -13, -38, 4, '#fdf6e0'); circ(g, 7, -45, 5, '#fdf6e0'); circ(g, 16, -33, 3.4, '#fdf6e0');
      ell(g, 24, -4, 9, 6, c.dark); circ(g, 24, -9, 3, '#fdf6e0'); // baby mushroom, one side
      rect(g, 21, -6, 5, 6, '#f2ead8');
    }); },
    flowers(ctx, o) { shadow(ctx, o, 22); frame(ctx, o, (g, c, v) => {
      ell(g, 0, -6, 26, 10, '#2e7d52'); ell(g, -14, -12, 15, 9, '#35925f'); ell(g, 15, -11, 14, 8, '#2e7d52');
      const cols = [c.main, '#e9b44c', '#d64570', '#f2ead8', c.light];
      const spots = [[-20, -16], [-8, -22], [4, -18], [16, -20], [24, -12], [-14, -8], [10, -9]];
      spots.forEach(([x, y], i) => {
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2 + i;
          circ(g, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.4, cols[(i + v) % cols.length]);
        }
        circ(g, x, y, 2.6, '#fff3c4');
      });
      line(g, 26, -14, 34, -30, 2.4, '#2e7d52'); circ(g, 35, -33, 4.5, c.main); // tall stem
    }); },
    fence(ctx, o) { shadow(ctx, o, 28); frame(ctx, o, (g, c) => {
      rect(g, -34, -26, 68, 5, c.dark); rect(g, -34, -14, 68, 5, c.dark);
      for (let i = 0; i < 6; i++) {
        const x = -32 + i * 12;
        rect(g, x, -36, 7, 36, c.main);
        tri(g, x, -36, x + 7, -36, x + 3.5, -43, c.main);
        rect(g, x, -36, 2.4, 36, c.light);
      }
      circ(g, 30, -46, 5, '#33304a'); tri(g, 34, -47, 41, -45, 34, -43, '#e9b44c'); // crow on the end post
      ell(g, 27, -42, 7, 4.5, '#33304a');
    }); },
    signpost(ctx, o) { shadow(ctx, o, 14); frame(ctx, o, (g, c) => {
      rect(g, -3.5, -66, 7, 66, '#6b4630');
      g.beginPath(); g.moveTo(-4, -62); g.lineTo(30, -62); g.lineTo(38, -55); g.lineTo(30, -48); g.lineTo(-4, -48);
      g.closePath(); g.fillStyle = c.main; g.fill();
      g.beginPath(); g.moveTo(4, -44); g.lineTo(-26, -44); g.lineTo(-33, -38); g.lineTo(-26, -32); g.lineTo(4, -32);
      g.closePath(); g.fillStyle = c.dark; g.fill();
      line(g, 2, -55, 24, -55, 2.6, '#fdf6e0'); line(g, -22, -38, -2, -38, 2.6, '#fdf6e0');
      circ(g, 0, -70, 4.5, '#e9b44c');
      ell(g, 16, -3, 11, 5, '#8a8f98');
    }); },
    teapot(ctx, o) { shadow(ctx, o, 20); frame(ctx, o, (g, c) => {
      ell(g, 0, -18, 24, 17, c.main);
      ell(g, -8, -24, 12, 9, c.light);
      g.beginPath(); g.moveTo(18, -26); g.quadraticCurveTo(38, -34, 36, -46);
      g.lineTo(28, -44); g.quadraticCurveTo(27, -34, 15, -30); g.closePath();
      g.fillStyle = c.dark; g.fill(); // spout
      g.beginPath(); g.arc(-26, -20, 10, Math.PI * 0.5, Math.PI * 1.6);
      g.lineWidth = 5; g.strokeStyle = c.dark; g.stroke(); // handle
      ell(g, 0, -35, 12, 4.5, c.dark); circ(g, 0, -40, 4, '#e9b44c');
      line(g, -16, -14, 16, -14, 3, '#fdf6e0');
      circ(g, 33, -54, 3.4, 'rgba(255,255,255,0.8)'); circ(g, 37, -63, 4.4, 'rgba(255,255,255,0.6)');
      ell(g, 0, -2, 20, 3.6, c.dark);
    }); },
    umbrella(ctx, o) { shadow(ctx, o, 24); frame(ctx, o, (g, c) => {
      line(g, 4, -6, 10, -52, 3.5, '#4a3a28');
      g.beginPath(); g.arc(10, -52, 34, Math.PI, 0); g.closePath();
      g.fillStyle = c.main; g.fill();
      for (let i = 0; i < 4; i++) {
        g.beginPath(); g.moveTo(10, -86);
        g.arc(10, -52, 34, Math.PI + i * (Math.PI / 4), Math.PI + (i + 0.5) * (Math.PI / 4));
        g.closePath(); g.fillStyle = i % 2 ? c.light : c.dark; g.fill();
      }
      line(g, 10, -86, 10, -94, 3, '#4a3a28'); circ(g, 10, -96, 3.4, '#e9b44c');
      g.beginPath(); g.arc(0, -4, 6, 0, Math.PI); g.lineWidth = 3.5; g.strokeStyle = '#4a3a28'; g.stroke();
    }); },
    cart(ctx, o) { shadow(ctx, o, 30); frame(ctx, o, (g, c, v) => {
      rr(g, -32, -40, 64, 24, 3, c.main);
      rect(g, -32, -40, 64, 6, c.dark);
      for (let i = 0; i < 5; i++) rect(g, -28 + i * 13, -33, 3, 15, c.dark);
      circ(g, -18, -44, 9, '#e4572e'); circ(g, -2, -47, 10, '#e9b44c'); circ(g, 15, -44, 9, '#2e9e6b');
      circ(g, 6, -52, 7, '#d64570');
      circ(g, -20, -11, 11, '#4a3a28'); circ(g, -20, -11, 4.5, '#e9b44c');
      circ(g, 22, -11, 11, '#4a3a28'); circ(g, 22, -11, 4.5, '#e9b44c');
      line(g, 32, -30, 48, -18, 4, '#6b4630'); // handle
      tri(g, -32, -40, -44, -62, -20, -40, c.light); // canopy corner
      line(g, -44, -62, -44, -40, 3, '#6b4630');
      if (v % 2) circ(g, -44, -66, 4, '#ffe9a8');
    }); },
    windmill(ctx, o) { shadow(ctx, o, 22); frame(ctx, o, (g, c, v) => {
      g.beginPath(); g.moveTo(-17, 0); g.lineTo(-10, -58); g.lineTo(10, -58); g.lineTo(17, 0);
      g.closePath(); g.fillStyle = c.light; g.fill();
      g.beginPath(); g.moveTo(-17, 0); g.lineTo(-10, -58); g.lineTo(-2, -58); g.lineTo(-4, 0);
      g.closePath(); g.fillStyle = c.main; g.fill();
      tri(g, -14, -58, 14, -58, 0, -74, c.dark);
      rr(g, -6, -24, 12, 24, 5, '#4a2a12');
      rect(g, -6, -46, 12, 10, '#ffe9a8');
      const base = v * 0.5 + 0.4;
      for (let i = 0; i < 4; i++) {
        const a = base + i * Math.PI / 2;
        const x = Math.cos(a) * 34, y = -66 + Math.sin(a) * 34;
        line(g, 0, -66, x, y, 3.4, '#6b4630');
        g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2);
        rect(g, -2, -14, 11, 26, '#f7f1de'); rect(g, -2, -14, 11, 5, c.main);
        g.restore();
      }
      circ(g, 0, -66, 5, '#e9b44c');
    }); },
    arch(ctx, o) { shadow(ctx, o, 28); frame(ctx, o, (g, c) => {
      rect(g, -30, -52, 12, 52, c.main); rect(g, 18, -52, 12, 52, c.main);
      rect(g, -30, -52, 4, 52, c.light); rect(g, 26, -52, 4, 52, c.dark);
      g.beginPath(); g.arc(0, -52, 30, Math.PI, 0); g.lineTo(18, -52);
      g.arc(0, -52, 18, 0, Math.PI, true); g.closePath();
      g.fillStyle = c.main; g.fill();
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i / 6) * Math.PI;
        circ(g, Math.cos(a) * 24, -52 + Math.sin(a) * 24, 3.2, i % 2 ? '#e9b44c' : '#d64570');
      }
      ell(g, -24, -58, 10, 6, '#2e7d52'); ell(g, 26, -56, 8, 5, '#35925f');
      line(g, 24, -52, 28, -34, 2.6, '#2e7d52'); circ(g, 28, -31, 3.6, '#d64570');
    }); },
    crystal(ctx, o) { shadow(ctx, o, 18); frame(ctx, o, (g, c) => {
      const shard = (x, h, w, fill) => {
        g.beginPath(); g.moveTo(x - w, 0); g.lineTo(x - w * 0.4, -h * 0.7);
        g.lineTo(x, -h); g.lineTo(x + w * 0.55, -h * 0.62); g.lineTo(x + w, 0);
        g.closePath(); g.fillStyle = fill; g.fill();
      };
      shard(-16, 34, 11, c.dark); shard(15, 44, 12, c.main); shard(0, 62, 14, c.main);
      g.beginPath(); g.moveTo(-14, 0); g.lineTo(-5.6, -43); g.lineTo(0, -62); g.lineTo(0, 0);
      g.closePath(); g.fillStyle = c.light; g.fill();
      line(g, 0, -62, 3, -20, 2, 'rgba(255,255,255,0.8)');
      circ(g, 20, -58, 2.6, '#fff7dd'); circ(g, -24, -44, 2, '#fff7dd');
      ell(g, 0, -2, 24, 5, 'rgba(20,16,40,0.25)');
    }); },
    shell(ctx, o) { shadow(ctx, o, 20); frame(ctx, o, (g, c) => {
      g.beginPath(); g.moveTo(0, -6);
      g.bezierCurveTo(-30, -10, -34, -44, -12, -52);
      g.bezierCurveTo(8, -60, 28, -44, 24, -24);
      g.bezierCurveTo(21, -10, 10, -4, 0, -6); g.closePath();
      g.fillStyle = c.main; g.fill();
      for (let i = 0; i < 5; i++) {
        g.beginPath(); g.arc(-2, -8, 12 + i * 8, Math.PI * 1.05, Math.PI * 1.85);
        g.lineWidth = 3; g.strokeStyle = i % 2 ? c.light : c.dark; g.stroke();
      }
      circ(g, 16, -14, 7, '#fdf6e0'); circ(g, 14, -17, 2.6, '#ffffff'); // pearl
      ell(g, -26, -4, 9, 4.5, c.dark);
    }); },
    cactus(ctx, o) { shadow(ctx, o, 18); frame(ctx, o, (g, c) => {
      rr(g, -9, -66, 18, 66, 9, c.main);
      rr(g, -9, -66, 7, 66, 3, c.light);
      g.beginPath(); g.moveTo(-9, -44); g.lineTo(-24, -44); g.lineTo(-24, -60);
      g.lineWidth = 11; g.strokeStyle = c.main; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.moveTo(9, -34); g.lineTo(23, -34); g.lineTo(23, -48);
      g.lineWidth = 11; g.strokeStyle = c.dark; g.stroke();
      for (let i = 0; i < 6; i++) line(g, -3 + (i % 3) * 4, -58 + i * 9, -6 + (i % 3) * 4, -61 + i * 9, 1.6, '#fdf6e0');
      circ(g, 0, -70, 5.5, '#d64570'); circ(g, 0, -70, 2.4, '#ffe9a8');
      ell(g, 20, -3, 10, 4.5, '#c96f38');
    }); },
    snowman(ctx, o) { shadow(ctx, o, 22); frame(ctx, o, (g, c) => {
      circ(g, 0, -16, 19, '#ffffff'); circ(g, 0, -44, 13.5, '#ffffff');
      ell(g, -6, -20, 9, 13, '#dceefb');
      circ(g, -4.5, -47, 1.9, '#16324f'); circ(g, 4.5, -47, 1.9, '#16324f');
      tri(g, 0, -43, 17, -40, 0, -39, '#e4572e'); // carrot points one way
      rect(g, -13, -36, 26, 7, c.main); rect(g, 6, -30, 8, 16, c.main); rect(g, 6, -30, 8, 4, c.dark);
      circ(g, 0, -22, 2.4, '#16324f'); circ(g, 0, -13, 2.4, '#16324f');
      line(g, -12, -30, -30, -44, 3.4, '#6b4630');
      line(g, -24, -39, -30, -34, 2.4, '#6b4630');
      line(g, 12, -30, 27, -38, 3.4, '#6b4630');
      rect(g, -10, -64, 20, 5, '#33304a'); rect(g, -7, -78, 14, 15, '#33304a'); rect(g, -7, -68, 14, 4, c.main);
    }); },
    candle(ctx, o) { shadow(ctx, o, 14); frame(ctx, o, (g, c) => {
      ell(g, 0, -3, 17, 4.5, '#8a6d4a');
      rr(g, -9, -44, 18, 42, 4, c.light);
      rr(g, -9, -44, 7, 42, 3, '#ffffff');
      g.beginPath(); g.moveTo(9, -44); g.quadraticCurveTo(13, -30, 9, -22);
      g.lineTo(5, -24); g.quadraticCurveTo(7, -34, 5, -44); g.closePath();
      g.fillStyle = c.main; g.fill(); // wax drip on one side
      line(g, 0, -44, 0, -50, 2.2, '#2e2013');
      ell(g, 0, -58, 5.5, 9, '#ffb84d'); ell(g, 0, -55, 2.8, 5, '#fff3c4');
      circ(g, 0, -56, 16, 'rgba(255,190,90,0.20)');
      circ(g, -20, -8, 5, c.main); ell(g, -20, -4, 6, 3, c.dark);
    }); },
    globe(ctx, o) { shadow(ctx, o, 18); frame(ctx, o, (g, c) => {
      g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(7, -12); g.lineTo(-7, -12);
      g.closePath(); g.fillStyle = '#6b4630'; g.fill();
      line(g, 0, -12, 0, -20, 4, '#8a6d4a');
      circ(g, 0, -44, 25, '#2f6fd0');
      ell(g, -11, -52, 10, 7, c.main); ell(g, 9, -38, 11, 8, c.main);
      ell(g, 13, -58, 7, 5, c.light); ell(g, -14, -34, 6, 4.5, c.light);
      g.beginPath(); g.arc(0, -44, 28, Math.PI * 0.72, Math.PI * 1.85);
      g.lineWidth = 3.4; g.strokeStyle = '#e9b44c'; g.stroke();
      circ(g, -20, -66, 4, '#e9b44c');
      ell(g, -9, -56, 7, 4, 'rgba(255,255,255,0.5)');
    }); },
    balloon(ctx, o) { shadow(ctx, o, 12); frame(ctx, o, (g, c) => {
      ell(g, 0, -62, 21, 26, c.main);
      ell(g, -8, -70, 9, 15, c.light);
      tri(g, -4, -37, 4, -37, 0, -31, c.dark);
      g.beginPath(); g.moveTo(0, -31); g.quadraticCurveTo(10, -18, 2, -4);
      g.lineWidth = 2; g.strokeStyle = '#4a3a28'; g.stroke();
      circ(g, 2, -2, 3.4, '#e9b44c');
      circ(g, 8, -66, 4, '#fdf6e0'); circ(g, -13, -52, 3.2, '#fdf6e0');
    }); },
    kite(ctx, o) { shadow(ctx, o, 10); frame(ctx, o, (g, c) => {
      g.beginPath(); g.moveTo(6, -88); g.lineTo(30, -62); g.lineTo(6, -30); g.lineTo(-18, -62);
      g.closePath(); g.fillStyle = c.main; g.fill();
      g.beginPath(); g.moveTo(6, -88); g.lineTo(30, -62); g.lineTo(6, -62);
      g.closePath(); g.fillStyle = c.light; g.fill();
      g.beginPath(); g.moveTo(6, -30); g.lineTo(-18, -62); g.lineTo(6, -62);
      g.closePath(); g.fillStyle = c.dark; g.fill();
      line(g, 6, -88, 6, -30, 2, 'rgba(255,255,255,0.6)');
      g.beginPath(); g.moveTo(6, -30); g.quadraticCurveTo(-8, -16, 4, -2);
      g.lineWidth = 2; g.strokeStyle = '#4a3a28'; g.stroke();
      tri(g, -4, -20, 6, -17, -2, -12, '#d64570');
      tri(g, -2, -10, 8, -8, 2, -3, '#e9b44c');
    }); },
    bench(ctx, o) { shadow(ctx, o, 28); frame(ctx, o, (g, c) => {
      rect(g, -30, -44, 60, 6, c.main); rect(g, -30, -33, 60, 6, c.main);
      rect(g, -30, -44, 60, 2.4, c.light);
      rect(g, -32, -20, 64, 7, c.dark); rect(g, -32, -20, 64, 2.6, c.main);
      rect(g, -27, -44, 5, 44, '#4a3a28'); rect(g, 22, -44, 5, 44, '#4a3a28');
      rect(g, -27, -13, 5, 13, '#33304a'); rect(g, 22, -13, 5, 13, '#33304a');
      rr(g, 8, -30, 17, 10, 2, '#2f6fd0'); rect(g, 11, -28, 11, 2, '#fdf6e0'); // forgotten book
      circ(g, -20, -50, 4.5, '#33304a'); tri(g, -24, -51, -31, -49, -24, -47, '#e9b44c');
    }); },
    well(ctx, o) { shadow(ctx, o, 26); frame(ctx, o, (g, c) => {
      rect(g, -24, -26, 48, 26, '#9aa0a8');
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++)
        rect(g, -22 + i * 12 + (r % 2) * 5, -24 + r * 8, 9, 5.5, r % 2 ? '#7d838d' : '#b4bac2');
      ell(g, 0, -27, 25, 7, '#5d646e'); ell(g, 0, -27, 18, 4.6, '#173d5c');
      rect(g, -26, -66, 5, 42, '#6b4630'); rect(g, 21, -66, 5, 42, '#6b4630');
      tri(g, -32, -64, 32, -64, 0, -84, c.main);
      tri(g, -32, -64, 0, -64, 0, -84, c.light);
      line(g, 0, -64, 0, -44, 2.4, '#4a3a28');
      g.beginPath(); g.moveTo(-8, -44); g.lineTo(8, -44); g.lineTo(5, -30); g.lineTo(-5, -30);
      g.closePath(); g.fillStyle = c.dark; g.fill();
      circ(g, 30, -6, 6, '#e4572e'); // dropped bucket ball, one side
    }); },
    starfish(ctx, o) { shadow(ctx, o, 20); frame(ctx, o, (g, c) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5 + 0.3;
        const r = i % 2 ? 13 : 30;
        const x = Math.cos(a) * r, y = -16 + Math.sin(a) * r * 0.82;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.closePath(); g.fillStyle = c.main; g.fill();
      circ(g, 0, -16, 8, c.light);
      [[-16, -26], [14, -30], [20, -8], [-20, -6], [2, -38]].forEach(([x, y]) => circ(g, x, y, 2.8, '#fdf6e0'));
      circ(g, 30, -4, 5, '#f2ead8'); circ(g, 36, -2, 3.4, c.dark);
    }); },
  };

  SL.MOTIFS = Object.keys(PAINTERS);
  SL.drawMotif = function (ctx, object) {
    const painter = PAINTERS[object.motif];
    if (painter) painter(ctx, object);
  };
  SL.motifRadius = function (object) {
    const tall = { pine: 40, oak: 42, house: 36, clock: 34, lamppost: 38, windmill: 44,
                   telescope: 36, arch: 36, tent: 38, well: 36, kite: 34, balloon: 34 };
    return (tall[object.motif] || 30) * object.s;
  };
})();
