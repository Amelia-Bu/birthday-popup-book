// 生日立体书 · 四幕纸上世界
// 幕一 照片回忆 / 幕二 生日快乐 / 幕三 远方的话 / 幕四 眼前祝福 / 终章 落款
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createHarness } from './harness.js';
import { PHOTOS } from './photos.js';
import { demoPhoto, artURL } from './demo-art.js';

// ---- 0. 可替换的内容：改这里就行 -------------------------------------------------------------------------
const NAME = '小满';                       // 寿星的名字
const STORY = {
  to: '致  小满',
  short: ['生日快乐哟，小满。', '愿你想做的事都有回应，', '想见的人都能相见。'],
  lines: [
    '亲爱的小满：',
    '生日快乐呀~',
    '愿新的一岁，有人懂你的快乐，也有人接住你的疲惫。',
    '去听风、看雨、听歌，做自己喜欢的事情。',
    '想做的事都有回应，想见的人都能相见。',
    '愿你继续做那个热烈又真诚的自己。',
    '生日快乐。',
  ],
  sign: '—— 你的朋友',
};
const SIGN_OFF = ['To  ' + NAME, 'from 阿澜'];

// ---- 1. 这个世界唯一的配色：奶油地面托底，珊瑚红为主色，芥黄与鼠尾草绿作强调 ------------------------------
const C = {
  ground: '#e3d7c0', washA: '#d6c6a6', washB: '#eee2c8', washC: '#cdb894',
  path: '#f9f0d8', pathEdge: '#c7ae86',
  coral: '#d24a34', coralDeep: '#a5311f', coralPale: '#ee9070',
  mustard: '#e8a832', mustardDeep: '#b47814',
  cream: '#fdf6e4', creamDeep: '#ecdfbd',
  sage: '#7f9558', sageDeep: '#5c6f3a',
  blue: '#6f93a6', blueDeep: '#4b6b7a',
  plum: '#9a7fa6',
  ink: '#33200f', inkSoft: '#7a5c3a',
  tape: '#e8d9b6', wood: '#a9814f', stone: '#b9ab92',
  screenDark: '#2a3a3c',
};
const D = P2.draw2;
const shade = P2.shade;
const FONT = "'KaiTi', 'STKaiti', 'Songti SC', serif";
const SANS = "'Georgia', 'Times New Roman', serif";

// ---- 2. 骨架 ---------------------------------------------------------------------------------------------
const H = createHarness({
  ground: C.ground,
  view: { pitch: 30, dist: 35, target: [0, 4.2, 14], closer: 1.33 },
  bounds: { x0: -44, x1: 44, z0: -92, z1: 30 },
  stock: '#fbf5e8',
  lens: { exposure: 0.96, contrast: 1.1, focusBand: 0.56, ramp: 0.52, maxBlur: 7, nearGain: 1.15 },
  light: { keyIntensity: 3.3, fillIntensity: 0.95 },
  roam: false,
  autoOpen: false,
});
const { THREE, scene, camera, renderer, walk, flags, view } = H;

const hintEl = document.getElementById('hint');
if (hintEl) hintEl.textContent = '正在洗照片 …';

// ---- 3. 素材：先把照片读进来，印上去的那一刻必须是已加载的 ------------------------------------------------
// 演示版：仓库里不含真人照片，卡片上的「照片」由 demo-art.js 在浏览器里现画
const CARD_IMG = await Promise.all(PHOTOS.map((p, i) => demoPhoto(i, p.aspect)));
if (hintEl) hintEl.textContent = '点一下 · 让这座纸世界立起来';

// ---- 4. 印刷地面：一条纸做的路，穿过四场 ---------------------------------------------------------------
const lane = (z) => Math.sin(z * 0.055) * 2.6 + Math.sin(z * 0.13 + 1.2) * 1.1;
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.washA, C.washA, C.washB, C.washB, C.washC]);
  for (const [zc, w, d, col] of [[15, 38, 25, '#f2e7cb'], [-14, 32, 20, '#f3e6c8'], [-42, 30, 19, '#ecdfc2'], [-70, 32, 24, '#e7dabb']])
    torn([[-w / 2, zc - d / 2], [w / 2, zc - d / 2], [w / 2, zc + d / 2], [-w / 2, zc + d / 2]], col);
  // 三处广场：圆形的纸地毯，把场景锚住
  const disc = (cx, cz, r, col) => {
    const pts = []; for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283; pts.push([cx + Math.cos(a) * r * (0.94 + rnd() * 0.1), cz + Math.sin(a) * r * (0.94 + rnd() * 0.1)]); }
    torn(pts, col);
  };
  disc(0.2, -13.4, 7.4, '#f7ecd0'); disc(-0.6, -40.4, 7.0, '#f4e8ca'); disc(0, -68.6, 8.6, '#f1e5c6');
  torn(band(lane, (z) => 3.6), C.path, 'rgba(255,249,232,0.5)');
  ribbon(lane, 2.3, P2.rgba('#fdf6e6', 0.55), undefined, undefined, 0.3);
  for (const sd of [-1, 1]) ribbon((z) => lane(z) + sd * 1.92, 0.34, P2.rgba(C.pathEdge, 0.4), undefined, undefined, 0.16);
  const conf = [C.coral, C.mustard, C.sage, C.blue, C.coralPale];
  drifts((x, y) => {
    const k = rnd();
    g.save(); g.translate(x, y); g.rotate(rnd() * 3.14);
    g.fillStyle = P2.rgba(conf[Math.floor(rnd() * conf.length)], 0.5 + rnd() * 0.32);
    g.fillRect(-1.7, -0.9, 3.4 + k * 1.6, 1.8 + k);
    g.restore();
  });
});

// ---- 5. 画字的两个小工具：画布 Y 轴是翻的，字必须先翻回来 ------------------------------------------------
const stampText = (P, txt, x, y, size, { color = C.ink, weight = 400, family = FONT, align = 'center' } = {}) => {
  P.draw(() => {
    const { g } = P;
    g.save(); g.translate(x, y); g.scale(1, -1);
    g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
    g.font = `${weight} ${size}px ${family}`;
    g.fillText(txt, 0, 0);
    g.restore();
  });
};
const label = (P, txt, { rel = 0.5, size = 0.1, color = C.ink, weight = 400, family = FONT } = {}) => {
  const { box } = P;
  stampText(P, txt, (box.x0 + box.x1) / 2, box.y0 + rel * box.h, size * box.h, { color, weight, family });
};

// ---- 6. 幕一：真正的照片，印在卡纸上 ---------------------------------------------------------------------
const taping = (P, x, y, rot, w = 0.92, h = 0.34) => {
  P.draw(() => {
    const { g } = P;
    g.save(); g.globalAlpha = 0.62; g.translate(x, y); g.rotate(rot);
    g.fillStyle = C.tape;
    g.beginPath();
    g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2 - 0.05, -h / 2 + 0.02); g.lineTo(w / 2, h / 2 - 0.02); g.lineTo(-w / 2 + 0.04, h / 2);
    g.closePath(); g.fill();
    g.globalAlpha = 0.35; g.strokeStyle = '#b79a6a'; g.lineWidth = Math.max(1, P.px * 1.2); g.stroke();
    g.restore();
  });
};

const photoCard = (i) => {
  const p = PHOTOS[i], img = CARD_IMG[i];
  const cw = 3.05, padX = 0.18, padTop = 0.18, padBot = 0.74;
  const iw = cw - padX * 2, ih = iw / p.aspect, ch = ih + padTop + padBot;
  const pts = P2.roughen(P2.shape.rect(cw, ch), P2.rng(700 + i));
  const paint = (P) => {
    P.fill(C.cream);
    const { g, box } = P;
    const x = box.x0 + padX, y = box.y0 + padBot, w = iw, h = ih;
    P.draw(() => {
      g.save();
      g.beginPath(); g.rect(x, y, w, h); g.clip();
      if (img) { g.translate(x, y + h); g.scale(1, -1); g.drawImage(img, 0, 0, w, h); }
      else { g.fillStyle = '#c8756a'; g.fillRect(x, y, w, h); }
      g.restore();
      g.save();                                   // 照片压印的细边
      g.strokeStyle = P2.rgba(C.inkSoft, 0.4); g.lineWidth = Math.max(1, P.px * 1.6);
      g.strokeRect(x, y, w, h);
      g.restore();
    });
    stampText(P, p.name, 0, box.y0 + 0.36, 0.22, { color: C.inkSoft });
    taping(P, x + 0.1, y + h - 0.12, 0.62);
    taping(P, x + w - 0.06, y + h - 0.16, -0.55);
    P.innerShade('#3a2010', { alpha: 0.17, blurPx: 7 });
  };
  return { pts, paint, cw, ch };
};

// ---- 7. 装饰件：一律“实心剪纸”，不留透明窟窿 ------------------------------------------------------------
const stampCache = new Map();
const stampOf = (key, pts, paint) => {
  if (!stampCache.has(key)) stampCache.set(key, H.printed(pts, paint, { res: 0.68 }));
  return stampCache.get(key);
};

// 彩旗：上缘是下垂的绳，下缘是连成一排的三角旗（旗尖相接，不留空洞）
const buntingCard = ({ w = 10.4, sag = 0.95, n = 9, top = 2.7, drop = 0.95 }) => {
  const topY = (t) => top - sag * (1 - Math.pow(2 * t - 1, 2));
  const pts = [];
  for (let i = 0; i <= 26; i++) { const t = i / 26; pts.push([-w / 2 + w * t, topY(t)]); }
  for (let i = n - 1; i >= 0; i--) {
    const t1 = i / n, t2 = (i + 1) / n, tm = (t1 + t2) / 2;
    pts.push([-w / 2 + w * tm, topY(tm) - drop]);
    pts.push([-w / 2 + w * t1, topY(t1)]);
  }
  const cols = [C.coral, C.mustard, C.sage, C.blue, C.coralPale, C.plum];
  const paint = (P) => {
    const ink = (c) => c;
    P.fill(C.cream);
    P.draw(() => {
      const { g } = P;
      for (let i = 0; i < n; i++) {
        const t1 = i / n, t2 = (i + 1) / n, tm = (t1 + t2) / 2;
        const x1 = -w / 2 + w * t1, x2 = -w / 2 + w * t2, xm = -w / 2 + w * tm;
        const y1 = topY(t1), y2 = topY(t2), ym = topY(tm);
        const col = cols[i % cols.length];
        g.fillStyle = ink(col); D.poly(g, [[x1, y1 + 0.04], [x2, y2 + 0.04], [xm, ym - drop]]);
        g.fillStyle = ink(shade(col, -0.34), 'print'); D.poly(g, [[x1, y1 + 0.04], [xm, ym - drop], [xm, ym - drop + 0.16]]);
      }
      g.strokeStyle = ink(shade(C.inkSoft, 0.1)); g.lineWidth = 0.06; g.beginPath();
      for (let i = 0; i <= 26; i++) { const t = i / 26; const yy = topY(t) + 0.02; (i ? g.lineTo : g.moveTo).call(g, -w / 2 + w * t, yy); }
      g.stroke();
    });
    P.marks('dot', { color: '#2a1608', alpha: 0.08, size: 0.016, density: 0.3 });
    P.innerShade('#3a2010', { alpha: 0.22, blurPx: 7 });
  };
  return [P2.roughen(pts, P2.rng(41)), paint];
};

const polePiece = (h = 3.0, col = C.wood) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col); D.rect(g, -0.11, 0, 0.22, h, 0.05);
  g.fillStyle = ink(shade(col, -0.28), 'print'); D.rect(g, -0.11, 0, 0.08, h);
  g.fillStyle = ink(shade(col, 0.3)); D.ell(g, 0, h + 0.09, 0.17, 0.17);
}, { w: 0.6, h: h + 0.4, name: 'pole' });

const tuftPiece = (col, seed) => {
  const r = P2.rng(seed);
  const pts = P2.roughen(P2.shape.mound(r, { w: 1.9, h: 1.25, lobes: 6, depth: 0.34 }), P2.rng(seed + 91));
  return [pts, (P) => {
    P.gradient(shade(col, 0.16), shade(col, -0.22), 0.5);
    P.felt(0.5);
    P.marks('tick', { color: shade(col, -0.45), alpha: 0.28, size: 0.09, angle: 0.4 });
    P.innerShade(shade(col, -0.6), { alpha: 0.3, blurPx: 7 });
  }];
};

const flowerPiece = (col) => P2.drawnPiece((g, ink) => {
  const bloom = (x, y, r) => {
    g.fillStyle = ink(col);
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + 0.4; D.ell(g, x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, r * 0.72, r * 0.72); }
    g.fillStyle = ink(C.mustard); D.ell(g, x, y, r * 0.5, r * 0.5);
    g.fillStyle = ink(shade(C.mustard, -0.35), 'print'); D.ell(g, x, y, r * 0.2, r * 0.2);
  };
  // 三枝一丛：单枝加长茎会读成棒棒糖
  g.fillStyle = ink(C.sageDeep);
  D.rect(g, -0.26, 0, 0.11, 0.52, 0.03); D.rect(g, 0.1, 0, 0.11, 0.72, 0.03); D.rect(g, -0.06, 0, 0.11, 0.36, 0.03);
  g.fillStyle = ink(shade(C.sage, 0.1));
  D.ell(g, -0.3, 0.34, 0.16, 0.07, -0.5); D.ell(g, 0.24, 0.5, 0.16, 0.07, 0.5);
  bloom(-0.22, 0.62, 0.19); bloom(0.16, 0.86, 0.21); bloom(-0.02, 0.44, 0.16);
}, { w: 1.0, h: 1.12, name: 'flower' });

const petalPiece = (col) => {
  const pts = P2.roughen(P2.shape.mound(P2.rng(7), { w: 1.0, h: 0.6, lobes: 5, depth: 0.28 }), P2.rng(53));
  return [pts, (P) => { P.gradient(shade(col, 0.18), shade(col, -0.16), 0.5); P.felt(0.4); P.innerShade(shade(col, -0.5), { alpha: 0.28, blurPx: 5 }); }];
};

const mushroomPiece = (cap) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.cream); D.rect(g, -0.16, 0, 0.32, 0.66, 0.1);
  g.fillStyle = ink(shade(cap, -0.1)); D.ell(g, 0, 0.72, 0.52, 0.36);
  g.fillStyle = ink(shade(cap, -0.3), 'print'); D.rect(g, -0.52, 0.6, 1.04, 0.12, 0.06);
  g.fillStyle = ink(C.cream, 'print'); D.ell(g, -0.20, 0.82, 0.09, 0.07); D.ell(g, 0.16, 0.88, 0.07, 0.06);
}, { w: 1.1, h: 1.1, name: 'mushroom' });

const pebblePiece = (seed) => {
  const pts = P2.roughen(P2.shape.mound(P2.rng(seed), { w: 1.5, h: 0.7, lobes: 4, depth: 0.24 }), P2.rng(seed + 5));
  return [pts, (P) => { P.gradient(shade(C.stone, 0.14), shade(C.stone, -0.26), 0.5); P.marks('dab', { color: shade(C.stone, -0.4), alpha: 0.22, size: 0.05 }); P.innerShade('#4a3a22', { alpha: 0.28, blurPx: 5 }); }];
};

const butterflyPiece = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col);
  D.ell(g, -0.3, 0.86, 0.32, 0.26, -0.5); D.ell(g, 0.3, 0.86, 0.32, 0.26, 0.5);
  D.ell(g, -0.24, 0.48, 0.22, 0.18, 0.4); D.ell(g, 0.24, 0.48, 0.22, 0.18, -0.4);
  g.fillStyle = ink(shade(col, -0.4)); D.rect(g, -0.05, 0.4, 0.1, 0.62, 0.05);
  g.fillStyle = ink(shade(col, 0.34), 'print'); D.ell(g, -0.32, 0.9, 0.11, 0.08); D.ell(g, 0.32, 0.9, 0.11, 0.08);
}, { w: 1.4, h: 1.15, name: 'butterfly' });

const starPiece = (col) => {
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.26 : 0.6; pts.push([Math.cos(a) * r, Math.sin(a) * r + 0.6]); }
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(col); D.poly(g, pts);
    g.fillStyle = ink(shade(col, 0.4), 'print'); D.ell(g, -0.1, 0.78, 0.1, 0.1);
  }, { w: 1.3, h: 1.3, name: 'star' });
};

const pinwheelPiece = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.rect(g, -0.06, 0, 0.12, 2.2, 0.04);
  g.fillStyle = ink(C.cream); D.ell(g, 0, 2.34, 0.62, 0.62);
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + 0.3;
    g.fillStyle = ink(k % 2 ? shade(col, 0.22) : col);
    D.poly(g, [[0, 2.34], [Math.cos(a) * 0.62, 2.34 + Math.sin(a) * 0.62], [Math.cos(a + 0.8) * 0.62, 2.34 + Math.sin(a + 0.8) * 0.62]]);
  }
  g.fillStyle = ink(shade(C.mustard, -0.1)); D.ell(g, 0, 2.34, 0.11, 0.11);
}, { w: 1.4, h: 3.0, name: 'pinwheel' });

// ---- 8. 幕二：蛋糕（点亮 / 吹灭 两版）-------------------------------------------------------------------
const cakeCandle = (g, ink, x, y, h, lit, stripe) => {
  g.fillStyle = ink(stripe ? C.coralPale : C.cream); D.rect(g, x - 0.12, y, 0.24, h, 0.06);
  g.fillStyle = ink(stripe ? C.cream : C.mustard, 'print');
  for (let k = 0; k < 4; k++) D.rect(g, x - 0.12, y + 0.14 + k * (h - 0.18) / 4, 0.24, 0.09);
  g.fillStyle = ink(shade(C.inkSoft, -0.25), 'print'); D.rect(g, x - 0.02, y + h, 0.04, 0.12);
  if (lit) {
    g.fillStyle = ink(P2.rgba('#ffcf7a', 0.42)); D.ell(g, x, y + h + 0.34, 0.34, 0.42);   // 暖光晕
    g.fillStyle = ink('#ef8f20'); D.ell(g, x, y + h + 0.28, 0.17, 0.27);
    g.fillStyle = ink('#f8b93c'); D.ell(g, x, y + h + 0.25, 0.1, 0.17);
    g.fillStyle = ink('#fff3cd'); D.ell(g, x, y + h + 0.23, 0.045, 0.09);
  } else {
    g.strokeStyle = ink(P2.rgba(C.inkSoft, 0.6)); g.lineWidth = 0.05; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y + h + 0.02); g.quadraticCurveTo(x + 0.13, y + h + 0.16, x + 0.02, y + h + 0.27); g.stroke();
    g.strokeStyle = ink(P2.rgba(C.inkSoft, 0.3)); g.lineWidth = 0.08;
    g.beginPath(); g.moveTo(x + 0.02, y + h + 0.34);
    g.bezierCurveTo(x + 0.22, y + h + 0.54, x - 0.18, y + h + 0.66, x + 0.06, y + h + 0.92); g.stroke();
  }
};

const CAKE_W = 7.6, CAKE_H = 9.0;
// 蛋糕的轮廓是“剪”出来的：碟、台、三层、蜡烛连成一张纸片，火苗也从纸里出来
const cakePts = (lit) => P2.shape.fromDrawing((g) => {
  g.fillStyle = '#000';
  D.ell(g, 0, 0.48, 3.5, 0.4);
  D.rect(g, -1.5, 0.48, 3.0, 0.74);
  D.rect(g, -3.12, 1.1, 6.24, 2.5);
  D.rect(g, -2.24, 3.5, 4.48, 2.16);
  D.rect(g, -1.48, 5.56, 2.96, 1.54);
  for (let k = 0; k < 7; k++) {
    const x = -1.14 + k * 0.38, hh = 0.98 + (k % 3) * 0.08;
    D.rect(g, x - 0.12, 6.96, 0.24, hh);
    if (lit) D.ell(g, x, 6.96 + hh + 0.27, 0.17, 0.28);
  }
  for (const x of [-1.86, 1.86]) {
    D.rect(g, x - 0.12, 5.44, 0.24, 0.82);
    if (lit) D.ell(g, x, 6.52, 0.15, 0.24);
  }
}, { w: CAKE_W, h: CAKE_H, res: 56, name: 'cake' });

const cakePaint = (lit) => (P) => {
  const g = P.g;
  const ink = (c) => c;                      // 轮廓已由 pts 定好，画什么色就上什么色
  P.fill(shade(C.cream, -0.02));
  P.draw(() => {
    // 碟与花边垫纸
    g.fillStyle = ink(P2.rgba(C.inkSoft, 0.22), 'print'); D.ell(g, 0, 0.26, 3.44, 0.28);
    g.fillStyle = ink('#cfbb94'); D.ell(g, 0, 0.48, 3.5, 0.4);
    g.fillStyle = ink(shade('#cfbb94', 0.3)); D.ell(g, 0, 0.58, 3.16, 0.32);
    g.fillStyle = ink(C.cream); D.ell(g, 0, 0.66, 2.7, 0.24);
    // 台座
    g.fillStyle = ink(shade('#cfbb94', -0.18)); D.rect(g, -1.5, 0.5, 3.0, 0.72, 0.08);
    g.fillStyle = ink(shade('#cfbb94', 0.16)); D.rect(g, -1.5, 1.06, 3.0, 0.16, 0.05);
    g.fillStyle = ink(shade('#cfbb94', -0.34), 'print'); D.rect(g, -1.5, 0.62, 3.0, 0.1);

    // 下层：珊瑚红 + 竖褶
    g.fillStyle = ink(shade(C.coral, -0.16)); D.rect(g, -3.05, 1.1, 6.1, 2.4);
    for (let k = 0; k < 12; k++) { g.fillStyle = ink(shade(C.coral, k % 2 ? 0.02 : 0.14), 'print'); D.rect(g, -3.05 + k * 0.508, 1.1, 0.27, 2.4); }
    g.fillStyle = ink(shade(C.coralDeep, 0.16), 'print'); D.rect(g, -3.05, 1.1, 6.1, 0.2);
    // 下层的奶油字
    stampText(P, 'HAPPY  BIRTHDAY', 0, 2.42, 0.4, { color: '#fff6de', weight: 700, family: SANS });
    // 奶油挂边
    g.fillStyle = ink(C.cream); D.rect(g, -3.12, 3.3, 6.24, 0.3);
    for (let k = 0; k < 12; k++) { g.fillStyle = ink(C.cream); D.ell(g, -2.86 + k * 0.52, 3.3, 0.27, 0.24); }
    g.fillStyle = ink(shade(C.creamDeep, -0.06), 'print'); D.rect(g, -3.12, 3.52, 6.24, 0.08);

    // 中层：奶油 + 芥黄缎带
    g.fillStyle = ink(C.cream); D.rect(g, -2.2, 3.5, 4.4, 2.1);
    g.fillStyle = ink(shade(C.creamDeep, -0.1), 'print'); D.rect(g, -2.2, 3.5, 4.4, 0.14);
    g.fillStyle = ink(C.mustard, 'print'); D.rect(g, -2.2, 3.8, 4.4, 0.1);
    for (let k = 0; k < 7; k++) { g.fillStyle = ink(C.coral, 'print'); D.ell(g, -1.8 + k * 0.6, 5.05, 0.1, 0.1); }
    stampText(P, '生 日 快 乐', 0, 4.5, 0.44, { color: shade(C.coralDeep, 0.05), weight: 500 });
    g.fillStyle = ink(C.coralPale); D.rect(g, -2.28, 5.38, 4.56, 0.24);
    for (let k = 0; k < 9; k++) { g.fillStyle = ink(C.coralPale); D.ell(g, -2.06 + k * 0.52, 5.38, 0.24, 0.2); }
    // 中层上的两枝蜡烛
    cakeCandle(g, ink, -1.86, 5.44, 0.82, lit, true);
    cakeCandle(g, ink, 1.86, 5.44, 0.82, lit, false);

    // 上层
    g.fillStyle = ink(C.coralPale); D.rect(g, -1.42, 5.56, 2.84, 1.5);
    for (let k = 0; k < 7; k++) { g.fillStyle = ink(shade(C.coralPale, k % 2 ? 0.05 : 0.16), 'print'); D.rect(g, -1.42 + k * 0.406, 5.56, 0.2, 1.5); }
    g.fillStyle = ink(C.cream); D.rect(g, -1.48, 6.86, 2.96, 0.24);
    for (let k = 0; k < 7; k++) { g.fillStyle = ink(C.cream); D.ell(g, -1.24 + k * 0.414, 6.86, 0.21, 0.19); }
    stampText(P, NAME, 0, 6.14, 0.5, { color: shade(C.coralDeep, -0.06), weight: 500 });

    // 顶上的七枝蜡烛
    for (let k = 0; k < 7; k++) cakeCandle(g, ink, -1.14 + k * 0.38, 6.96, 0.98 + (k % 3) * 0.08, lit, k % 2 === 0);

    // 樱桃与糖珠
    for (const [cx, cy] of [[-2.55, 3.58], [2.55, 3.58]]) {
      g.fillStyle = ink(C.coralDeep); D.ell(g, cx, cy, 0.15, 0.15);
      g.fillStyle = ink(shade(C.coral, 0.42), 'print'); D.ell(g, cx - 0.05, cy + 0.05, 0.05, 0.05);
    }
    const sp = [C.mustard, C.sage, C.blue, C.coral, C.cream];
    for (let k = 0; k < 20; k++) {
      g.save(); g.translate(-2.5 + (k * 1.13) % 5.0, 1.45 + (k * 0.77) % 1.6); g.rotate(k * 1.1);
      g.fillStyle = ink(sp[k % sp.length], 'print'); g.fillRect(-0.1, -0.03, 0.2, 0.06); g.restore();
    }
  });
  P.innerShade('#3a2010', { alpha: 0.2, blurPx: 9 });
};

const giftPiece = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col); D.rect(g, -1.2, 0, 2.4, 2.0, 0.05);
  g.fillStyle = ink(shade(col, 0.4)); D.rect(g, -0.2, 0, 0.4, 2.0);
  g.fillStyle = ink(shade(col, 0.4)); D.rect(g, -1.32, 1.82, 2.64, 0.42, 0.05);
  g.fillStyle = ink(C.mustard); D.ell(g, -0.3, 2.36, 0.3, 0.2); D.ell(g, 0.3, 2.36, 0.3, 0.2);
  g.fillStyle = ink(shade(col, -0.3), 'print'); D.rect(g, -1.2, 0, 2.4, 0.14);
}, { w: 2.7, h: 2.6, name: 'gift' });

const balloonPiece = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col); D.ell(g, 0, 3.2, 1.02, 1.2);
  g.fillStyle = ink(shade(col, 0.34), 'print'); D.ell(g, -0.34, 3.6, 0.2, 0.28);
  g.fillStyle = ink(col); D.poly(g, [[-0.15, 2.0], [0.15, 2.0], [0, 2.3]]);
  g.fillStyle = ink(P2.rgba(C.inkSoft, 0.7), 'print'); D.rect(g, -0.04, 0.14, 0.08, 1.9);
}, { w: 2.2, h: 4.5, name: 'balloon' });

// ---- 9. 幕三：那封信 ------------------------------------------------------------------------------------
const sheetPts = [[-3.7, 0], [3.7, 0], [3.7, 4.9], [2.7, 5.6], [-3.7, 5.6]];
const letterPaint = (P) => {
  P.gradient(shade(C.cream, 0.05), shade(C.creamDeep, -0.04), 0.5);
  P.felt(0.5);
  P.marks('dot', { color: P2.rgba(C.inkSoft, 0.16), alpha: 0.2, size: 0.02, density: 0.35 });
  P.draw(() => {
    const { box, g } = P;
    g.save();
    g.strokeStyle = P2.rgba(C.inkSoft, 0.18); g.lineWidth = Math.max(1, box.h * 0.004);
    for (let k = 0; k < 6; k++) {
      const y = box.y0 + box.h * (0.3 + k * 0.052);
      g.beginPath(); g.moveTo(box.x0 + box.w * 0.12, y); g.lineTo(box.x1 - box.w * (0.12 + (k % 3) * 0.08), y); g.stroke();
    }
    // 邮戳
    g.strokeStyle = P2.rgba(C.coralDeep, 0.5); g.lineWidth = Math.max(1, box.h * 0.006);
    g.beginPath(); g.arc(box.x1 - box.w * 0.16, box.y1 - box.h * 0.12, box.w * 0.075, 0, 7); g.stroke();
    g.fillStyle = P2.rgba(C.coral, 0.75); g.beginPath(); g.arc(box.x1 - box.w * 0.16, box.y1 - box.h * 0.12, box.w * 0.048, 0, 7); g.fill();
    // 火漆印
    g.fillStyle = P2.rgba(C.coralDeep, 0.85); g.beginPath(); g.arc(box.x1 - box.w * 0.19, box.y0 + box.h * 0.16, box.w * 0.055, 0, 7); g.fill();
    g.fillStyle = P2.rgba('#000000', 0.12); g.beginPath(); g.arc(box.x1 - box.w * 0.19, box.y0 + box.h * 0.16, box.w * 0.028, 0, 7); g.fill();
    g.restore();
  });
  stampText(P, STORY.to, P.box.x0 + P.box.w * 0.17, P.box.y0 + P.box.h * 0.87, P.box.h * 0.095, { color: C.ink, weight: 500, align: 'left' });
  STORY.short.forEach((ln, k) => {
    stampText(P, ln, P.box.x0 + P.box.w * 0.1, P.box.y0 + P.box.h * (0.66 - k * 0.105), P.box.h * 0.082, { color: C.ink, align: 'left' });
  });
  stampText(P, '点开 · 读这封信', P.box.x0 + P.box.w * 0.1, P.box.y0 + P.box.h * 0.16, P.box.h * 0.056, { color: C.coralDeep, align: 'left' });
  P.innerShade(shade(C.inkSoft, 0.2), { alpha: 0.26, blurPx: 12 });
};
const letterSmall = (P) => {
  P.gradient(shade(C.cream, 0.1), shade(C.creamDeep, -0.08), 0.5);
  P.marks('dot', { color: P2.rgba(C.inkSoft, 0.18), alpha: 0.25, size: 0.024, density: 0.4 });
  P.innerShade(shade(C.inkSoft, 0.2), { alpha: 0.3, blurPx: 10 });
  P.draw(() => {
    const { box, g } = P;
    g.save(); g.strokeStyle = P2.rgba(C.inkSoft, 0.14); g.lineWidth = Math.max(1, box.h * 0.006);
    for (let k = 0; k < 4; k++) { const y = box.y0 + box.h * (0.4 + k * 0.16); g.beginPath(); g.moveTo(box.x0 + box.w * 0.2, y); g.lineTo(box.x1 - box.w * (0.22 + (k % 2) * 0.14), y); g.stroke(); }
    g.fillStyle = P2.rgba(C.coral, 0.85); g.beginPath(); g.arc(box.x1 - box.w * 0.26, box.y0 + box.h * 0.17, box.w * 0.07, 0, 7); g.fill();
    g.restore();
  });
};
const mailboxPiece = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(shade('#8a6a45', -0.3)); D.rect(g, -0.62, 0, 1.24, 0.18, 0.05);      // 底板
  g.fillStyle = ink('#8a6a45'); D.rect(g, -0.19, 0.1, 0.38, 1.9, 0.06);                   // 柱子
  g.fillStyle = ink(shade('#8a6a45', 0.18), 'print'); D.rect(g, -0.19, 0.1, 0.12, 1.9);
  g.fillStyle = ink(C.blue); D.rect(g, -1.18, 1.98, 2.36, 1.06, 0.08);                     // 箱体
  g.fillStyle = ink(shade(C.blue, 0.1)); D.ell(g, 0, 3.02, 1.18, 0.42);                    // 圆顶
  g.fillStyle = ink(shade(C.blue, -0.34), 'print'); D.rect(g, -1.18, 1.98, 2.36, 0.16, 0.06);
  g.fillStyle = ink(shade(C.blue, 0.34), 'print'); D.ell(g, -0.36, 3.2, 0.34, 0.1);        // 高光
  g.fillStyle = ink(shade(C.blue, -0.5), 'print'); D.rect(g, -0.86, 2.42, 1.72, 0.12, 0.05); // 投信口
  g.fillStyle = ink(C.cream, 'print'); D.rect(g, -0.42, 2.62, 0.84, 0.26, 0.04);            // 标签
  g.fillStyle = ink(shade(C.inkSoft, -0.1), 'print'); D.rect(g, -0.3, 2.7, 0.6, 0.1, 0.03);
  g.fillStyle = ink(C.coral); D.rect(g, 1.16, 2.34, 0.12, 0.98, 0.04);                      // 旗杆
  g.fillStyle = ink(C.coral); D.poly(g, [[1.28, 3.24], [1.9, 3.02], [1.28, 2.8]]);          // 小红旗
  g.fillStyle = ink(shade(C.coral, 0.3), 'print'); D.poly(g, [[1.28, 3.24], [1.55, 3.13], [1.28, 3.02]]);
}, { w: 3.4, h: 3.5, name: 'mailbox' });

const planePiece = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col); D.poly(g, [[0, 1.85], [0.82, 0.12], [0, 0.56], [-0.82, 0.12]]);
  g.fillStyle = ink(shade(col, -0.28)); D.poly(g, [[0, 0.56], [0.82, 0.12], [0, 0.3]]);
  g.fillStyle = ink(shade(col, 0.3), 'print'); D.poly(g, [[0, 1.85], [0.3, 0.62], [0, 0.9]]);
}, { w: 1.9, h: 2.1, name: 'plane' });

const parcelPiece = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col); D.rect(g, -1.0, 0, 2.0, 1.5, 0.04);
  g.fillStyle = ink(shade(col, 0.42)); D.rect(g, -0.14, 0, 0.28, 1.5);
  g.fillStyle = ink(shade(col, 0.42), 'print'); D.rect(g, -1.0, 0.68, 2.0, 0.22);
  g.fillStyle = ink(C.cream, 'print'); D.rect(g, -0.72, 0.16, 0.5, 0.4, 0.02);
}, { w: 2.2, h: 1.7, name: 'parcel' });

const lanternPiece = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.rect(g, -0.09, 0, 0.18, 2.5, 0.04);
  g.fillStyle = ink(shade(C.inkSoft, 0.2)); D.rect(g, -0.34, 2.5, 0.68, 0.14, 0.05);
  g.fillStyle = ink(col); D.rect(g, -0.36, 2.66, 0.72, 1.0, 0.18);
  g.fillStyle = ink(shade(col, 0.4), 'print'); D.rect(g, -0.36, 2.66, 0.18, 1.0);
  g.fillStyle = ink(shade(col, -0.4), 'print'); for (let k = 0; k < 3; k++) D.rect(g, -0.24 + k * 0.24, 2.7, 0.04, 0.92);
  g.fillStyle = ink(shade(C.inkSoft, 0.2)); D.rect(g, -0.2, 3.64, 0.4, 0.1, 0.04);
}, { w: 1.0, h: 3.9, name: 'lantern' });

// ---- 10. 幕四：纸露天影院 --------------------------------------------------------------------------------
const screenPts = [[-3.55, 0], [3.55, 0], [3.55, 10.4], [-3.55, 10.4]];
const screenPaint = (P) => {
  const ink = (c) => c;
  P.fill(shade(C.creamDeep, 0.12));
  P.draw(() => {
    const { box, g } = P;
    // 外框
    g.fillStyle = ink(shade(C.wood, 0.1)); g.fillRect(box.x0, box.y0, box.w, box.h);
    g.fillStyle = ink(shade(C.cream, 0.02)); g.fillRect(box.x0 + box.w * 0.045, box.y0 + box.h * 0.03, box.w * 0.91, box.h * 0.94);
    // 幕布（暗）
    const ix = box.x0 + box.w * 0.12, iy = box.y0 + box.h * 0.075, iw = box.w * 0.76, ih = box.h * 0.79;
    g.fillStyle = ink(C.screenDark); g.fillRect(ix, iy, iw, ih);
    g.fillStyle = ink(P2.rgba('#7ea79c', 0.14)); g.fillRect(ix + iw * 0.08, iy + ih * 0.08, iw * 0.84, ih * 0.6);
    // 播放符号
    const cx = ix + iw * 0.5, cy = iy + ih * 0.48, r = box.w * 0.13;
    g.fillStyle = ink(P2.rgba('#f6ecd2', 0.9)); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.fillStyle = ink(C.screenDark); g.beginPath(); g.moveTo(cx - r * 0.3, cy - r * 0.45); g.lineTo(cx + r * 0.55, cy); g.lineTo(cx - r * 0.3, cy + r * 0.45); g.closePath(); g.fill();
    // 灯泡边框
    for (let k = 0; k < 11; k++) {
      const t = k / 10, bx = box.x0 + box.w * (0.06 + 0.88 * t);
      for (const by of [box.y0 + box.h * 0.045, box.y0 + box.h * 0.958]) {
        g.fillStyle = ink(C.mustard); g.beginPath(); g.arc(bx, by, box.w * 0.016, 0, 7); g.fill();
      }
    }
    for (let k = 1; k < 6; k++) {
      const by = box.y0 + box.h * (0.06 + 0.88 * k / 5.6);
      for (const bx of [box.x0 + box.w * 0.06, box.x0 + box.w * 0.94]) { g.fillStyle = ink(C.mustard); g.beginPath(); g.arc(bx, by, box.w * 0.016, 0, 7); g.fill(); }
    }
  });
  P.marks('dot', { color: '#2a1608', alpha: 0.1, size: 0.012, density: 0.5 });
  P.innerShade(shade(C.mustardDeep, -0.2), { alpha: 0.26, blurPx: 14 });
  stampText(P, '点开看视频', 0, P.box.y0 + P.box.h * 0.02, P.box.h * 0.026, { color: P2.rgba(C.inkSoft, 0.95) });
};
const curtainPts = [[-1.12, 0], [1.12, 0], [1.12, 9.6], [0.52, 10.15], [-1.12, 9.6]];
const curtainPaint = (col) => (P) => {
  const ink = (c) => c;
  P.gradient(shade(col, 0.12), shade(col, -0.34), 0.5);
  P.marks('stripe', { color: P2.rgba('#3a1a10', 0.16), alpha: 0.5, size: 0.11 });
  P.innerShade(shade(col, -0.6), { alpha: 0.34, blurPx: 10 });
  P.draw(() => {
    const { box, g } = P;
    g.fillStyle = ink(shade(C.mustard, 0.1));
    g.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.36, box.w + 0.2, box.h * 0.05);
    g.fillStyle = ink(P2.rgba(C.ink, 0.18), 'print');
    for (let k = 0; k < 5; k++) g.fillRect(box.x0 + box.w * (0.12 + k * 0.18), box.y0, box.w * 0.05, box.h * 0.36);
  });
};
const legPaint = (P) => { P.gradient(shade(C.creamDeep, 0.12), shade(C.creamDeep, -0.24), 0.5); P.marks('stripe', { color: P2.rgba(C.inkSoft, 0.16), alpha: 0.3, size: 0.05 }); };
const audiencePiece = (i) => {
  const cols = [C.sage, C.coralPale, C.blue, C.mustard, C.sageDeep, C.coral, C.mustardDeep, C.plum];
  const c = cols[i % cols.length], up = i === 2 || i === 9 || i === 12;
  return P2.drawnPiece((g, ink) => {
    // 纸椅：靠背、两条腿
    g.fillStyle = ink(shade(C.wood, -0.02)); D.rect(g, -0.68, 0.6, 1.36, 0.88, 0.14);
    g.fillStyle = ink(shade(C.wood, -0.34), 'print'); D.rect(g, -0.68, 0.6, 1.36, 0.14);
    g.fillStyle = ink(shade(C.wood, -0.44)); D.rect(g, -0.6, 0, 0.17, 0.74); D.rect(g, 0.43, 0, 0.17, 0.74);
    // 人
    g.fillStyle = ink(c); D.rect(g, -0.52, 0.68, 1.04, 1.0, 0.32);
    g.fillStyle = ink(shade(c, 0.14)); D.ell(g, 0, 1.94, 0.48, 0.52);
    g.fillStyle = ink(shade(c, -0.52), 'print'); D.ell(g, 0, 2.06, 0.39, 0.4);
    g.fillStyle = ink(P2.rgba(C.cream, 0.55), 'print'); D.ell(g, -0.13, 1.86, 0.06, 0.06); D.ell(g, 0.13, 1.86, 0.06, 0.06);
    if (up) { g.fillStyle = ink(shade(c, -0.04)); D.rect(g, 0.5, 1.2, 0.3, 1.15, 0.15); }
  }, { w: 1.95, h: 2.9, name: 'audience' });
};
const speakerPiece = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col); D.rect(g, -0.62, 0, 1.24, 2.3, 0.06);
  g.fillStyle = ink(shade(col, -0.4), 'print'); D.ell(g, 0, 1.62, 0.36, 0.36); D.ell(g, 0, 0.72, 0.44, 0.44);
  g.fillStyle = ink(shade(col, 0.2), 'print'); D.ell(g, 0, 1.62, 0.14, 0.14); D.ell(g, 0, 0.72, 0.18, 0.18);
}, { w: 1.5, h: 2.4, name: 'speaker' });
const boothPiece = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(shade(C.coral, -0.2)); D.rect(g, -1.7, 0, 3.4, 2.2, 0.04);
  g.fillStyle = ink(C.cream); D.rect(g, -1.25, 1.1, 2.5, 0.85, 0.05);
  g.fillStyle = ink(shade(C.blueDeep, 0.2), 'print'); D.rect(g, -1.15, 1.18, 2.3, 0.68, 0.03);
  g.fillStyle = ink(C.mustard); D.rect(g, -1.9, 2.2, 3.8, 0.5, 0.06);
  for (let k = 0; k < 6; k++) { g.fillStyle = ink(k % 2 ? C.cream : C.coral, 'print'); D.rect(g, -1.9 + k * 0.64, 2.2, 0.32, 0.5); }
  g.fillStyle = ink(C.cream, 'print'); D.rect(g, -0.75, 2.84, 1.5, 0.42, 0.04);
  g.fillStyle = ink(C.coralDeep, 'print'); D.rect(g, -0.55, 2.94, 1.1, 0.08); D.rect(g, -0.55, 3.08, 0.8, 0.06);
}, { w: 3.9, h: 3.3, name: 'booth' });
const popcornPiece = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.cream); D.poly(g, [[-0.42, 0], [0.42, 0], [0.55, 1.05], [-0.55, 1.05]]);
  for (let k = 0; k < 4; k++) { g.fillStyle = ink(k % 2 ? C.coral : C.cream, 'print'); D.poly(g, [[-0.42 + k * 0.235, 0], [-0.19 + k * 0.235, 0], [-0.16 + k * 0.26, 1.05], [-0.4 + k * 0.26, 1.05]]); }
  g.fillStyle = ink(shade(C.mustard, 0.2)); for (let k = 0; k < 5; k++) D.ell(g, -0.4 + k * 0.2, 1.12 + (k % 2) * 0.1, 0.13, 0.13);
}, { w: 1.2, h: 1.4, name: 'popcorn' });
const reelPiece = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.rect(g, -0.07, 0, 0.14, 1.5);
  g.fillStyle = ink(shade(C.wood, -0.3)); D.rect(g, -0.4, 0, 0.8, 0.12, 0.05);
  g.fillStyle = ink(shade(C.inkSoft, 0.1)); D.ell(g, 0, 1.62, 0.66, 0.66);
  g.fillStyle = ink(C.screenDark, 'print'); D.ell(g, 0, 1.62, 0.5, 0.5);
  for (let k = 0; k < 4; k++) { const a = k * 1.57; g.fillStyle = ink(C.inkSoft, 'print'); D.ell(g, Math.cos(a) * 0.34, 1.62 + Math.sin(a) * 0.34, 0.13, 0.13); }
}, { w: 1.5, h: 2.4, name: 'reel' });


const moonPiece = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.rect(g, -0.07, 0, 0.14, 3.0);
  g.fillStyle = ink(shade(C.mustard, 0.3)); D.ell(g, 0, 3.6, 0.92, 0.92);
  g.fillStyle = ink(shade(C.mustard, 0.05), 'print');
  for (let k = 0; k < 5; k++) D.rect(g, -0.8 + k * 0.4, 2.72, 0.05, 1.76);
  g.fillStyle = ink(shade(C.cream, 0.02), 'print'); D.ell(g, -0.28, 3.86, 0.16, 0.12);
  g.fillStyle = ink(shade(C.mustard, -0.35)); D.rect(g, -0.2, 4.46, 0.4, 0.14, 0.05);
  g.fillStyle = ink(shade(C.mustard, -0.5)); D.rect(g, -0.1, 4.58, 0.2, 0.12, 0.04);
}, { w: 2.0, h: 4.8, name: 'lantern' });

const potPiece = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.sage); D.ell(g, -0.32, 0.98, 0.3, 0.24); D.ell(g, 0.3, 1.02, 0.3, 0.24); D.ell(g, 0, 1.16, 0.28, 0.26);
  g.fillStyle = ink(shade(col, -0.06)); D.poly(g, [[-0.44, 0], [0.44, 0], [0.56, 0.86], [-0.56, 0.86]]);
  g.fillStyle = ink(shade(col, 0.28), 'print'); D.rect(g, -0.56, 0.72, 1.12, 0.18, 0.04);
  g.fillStyle = ink(shade(col, -0.3), 'print'); D.rect(g, -0.44, 0.06, 0.88, 0.1);
}, { w: 1.3, h: 1.5, name: 'pot' });

const envelopePts = [[-4.6, 0], [4.6, 0], [4.6, 3.4], [-4.6, 3.4]];
const envelopePaint = (P) => {
  P.gradient(shade(C.cream, 0.06), shade(C.creamDeep, -0.12), 0.5);
  P.felt(0.5);
  P.draw(() => {
    const { box, g } = P;
    g.save(); g.fillStyle = P2.rgba(C.coral, 0.16);
    g.beginPath(); g.moveTo(box.x0, box.y1); g.lineTo(box.x1, box.y1); g.lineTo(box.x0 + box.w * 0.5, box.y1 - box.h * 0.5); g.closePath(); g.fill();
    g.restore();
  });
  label(P, SIGN_OFF[0], { rel: 0.66, size: 0.2, color: C.ink, weight: 500 });
  label(P, SIGN_OFF[1], { rel: 0.86, size: 0.085, color: P2.rgba(C.inkSoft, 0.95) });
};

// ---- 11. 布景 -------------------------------------------------------------------------------------------
let rnd = P2.rng(11);
const pickMeshes = [];
const picks = [];
const tagPick = (h, data) => { h.group.traverse((o) => { if (o.isMesh) { o.userData.pick = data; pickMeshes.push(o); } }); picks.push({ h, data }); };

// —— 幕一：照片小径（八簇，前后错落）——
let pi = 0;
const CLUSTERS = [
  { z: 22.6, side: 1, n: 3 }, { z: 19.4, side: -1, n: 3 }, { z: 16.2, side: 1, n: 3 }, { z: 12.8, side: -1, n: 3 },
  { z: 9.6, side: 1, n: 3 }, { z: 6.4, side: -1, n: 3 }, { z: 3.2, side: 1, n: 3 }, { z: 0.2, side: -1, n: 2 },
];
const OFFS = { 3: [[0, 0, 1.0, 0], [-1.66, 0.66, 0.72, 0.3], [1.55, 1.18, 0.8, -0.26]], 2: [[0, 0, 1.02, 0.02], [1.6, 0.98, 0.74, -0.24]] };
const rp = P2.rng(77);
for (const cl of CLUSTERS) {
  for (const [dx, dz, sc, dyaw] of OFFS[cl.n]) {
    if (pi >= PHOTOS.length) break;
    const z = cl.z + dz + (rp() - 0.5) * 0.45;
    const x = lane(z) + cl.side * (4.55 + dx) + (rp() - 0.5) * 0.24;
    const card = photoCard(pi);
    const h = H.popup(card.pts, card.paint, {
      x, z, yaw: -cl.side * 0.46 + dyaw + (rp() - 0.5) * 0.14,
      scale: sc * (0.92 + rp() * 0.2), sway: 0.07 - 0.02, rest: (rp() - 0.5) * 0.05,
    });
    tagPick(h, { kind: 'photo', i: pi });
    pi++;
  }
}

// 彩旗 + 旗杆：把两簇之间连起来；中间两道挂高一点，像真的拉在半空
const raise = (h, y) => { h.group.position.y += y; return h; };
for (const [bz, hi] of [[17.8, 0], [11.2, 4.1], [4.8, 0]]) {
  const [bp, bpaint] = buntingCard({ w: 10.4, sag: 1.0, n: 9 });
  const h = raise(H.popup(bp, bpaint, { x: lane(bz), z: bz, yaw: 0, scale: 0.92 }), hi);
  h.swayAmp = hi ? 0.16 : 0;
  const top = 2.75 + hi;
  for (const sd of [-1, 1]) H.popup(...polePiece(top), { x: lane(bz) + sd * 5.25, z: bz + 0.1, yaw: 0, scale: 1.0 });
}

// —— 幕二：广场 ——
const hCakeLit = H.popup(cakePts(true), cakePaint(true), { x: 0.4, z: -13.2, scale: 1.22 });
const hCakeBlown = H.popup(cakePts(false), cakePaint(false), { x: 0.4, z: -13.2, scale: 1.22 });
hCakeBlown.group.visible = false;
tagPick(hCakeLit, { kind: 'cake' });
tagPick(hCakeBlown, { kind: 'cake' });

// 广场上方拉一道高彩旗，从蛋糕两侧探出来
{
  const [bp2, bp2paint] = buntingCard({ w: 13.4, sag: 1.15, n: 11, top: 3.1, drop: 1.0 });
  const hb = raise(H.popup(bp2, bp2paint, { x: 0.2, z: -18.6, yaw: 0.02, scale: 1.0 }), 3.0);
  hb.swayAmp = 0.12;
  for (const sd of [-1, 1]) H.popup(...polePiece(5.6, shade(C.wood, -0.08)), { x: 0.2 + sd * 7.0, z: -18.4, yaw: 0, scale: 1.0 });
}

for (const [gx, gz, col, sc, yaw] of [[-5.4, -15.4, C.coral, 1.0, 0.6], [6.0, -16.2, C.sage, 0.86, -0.55], [-7.4, -11.6, C.blue, 0.8, 0.3], [7.8, -12.4, C.mustard, 0.92, -0.34]])
  H.popup(...giftPiece(col), { x: gx, z: gz, yaw, scale: sc });

for (const [bx, bz, col] of [[-8.4, -17.8, C.mustard], [-6.6, -20.6, C.coralPale], [7.6, -18.4, C.blue], [9.0, -20.8, C.sage], [-9.6, -14.2, C.coral], [10.2, -15.0, C.mustardDeep], [-10.6, -19.6, C.plum], [8.8, -11.0, C.coralPale]])
  H.popup(...balloonPiece(col), { x: bx, z: bz, yaw: (bx > 0 ? -1 : 1) * 0.3, scale: 0.78 + rp() * 0.24, sway: 0.55 });

// 广场上的纸星与彩屑
for (let k = 0; k < 12; k++) {
  const a = rp() * 6.283, r = 4.4 + rp() * 4.6;
  H.popup(...starPiece([C.mustard, C.coral, C.blue, C.sage][k % 4]), { x: 0.2 + Math.cos(a) * r, z: -13.4 + Math.sin(a) * r * 0.72, yaw: rp() * 2, scale: 0.5 + rp() * 0.4, sway: 0.3 });
}
H.lamp(-1.4, 7.4, -12.6, 0.5, 9);
H.lamp(2.2, 7.4, -12.6, 0.5, 9);

// —— 幕三：信与邮筒 ——
const hLetter = H.popup(sheetPts, letterPaint, { x: -0.6, z: -39.8, yaw: 0, scale: 1.18 });
tagPick(hLetter, { kind: 'letter' });
H.popup([[-2.3, 0], [2.3, 0], [2.3, 3.2], [-2.3, 3.2]], letterSmall, { x: 6.4, z: -43.2, yaw: -0.45, scale: 0.95 });
H.popup([[-2.3, 0], [2.3, 0], [2.3, 3.2], [-2.3, 3.2]], letterSmall, { x: -7.3, z: -44.0, yaw: 0.48, scale: 0.86 });
H.popup([[-2.0, 0], [2.0, 0], [2.0, 2.8], [-2.0, 2.8]], letterSmall, { x: 3.4, z: -37.2, yaw: -0.22, scale: 0.78 });
H.popup([[-2.0, 0], [2.0, 0], [2.0, 2.8], [-2.0, 2.8]], letterSmall, { x: -8.6, z: -38.0, yaw: 0.3, scale: 0.72 });
H.popup([[-2.0, 0], [2.0, 0], [2.0, 2.8], [-2.0, 2.8]], letterSmall, { x: -8.9, z: -36.4, yaw: 0.28, scale: 0.62 });
H.popup(...mailboxPiece(), { x: 8.6, z: -39.0, yaw: -0.62, scale: 1.25 });
for (const [px, pz, col, sc] of [[5.2, -38.4, C.coral, 0.9], [6.6, -40.2, C.mustard, 0.78], [-6.4, -41.0, C.blue, 0.84], [-2.6, -43.4, C.sage, 0.72]])
  H.popup(...parcelPiece(col), { x: px, z: pz, yaw: (px > 0 ? -1 : 1) * 0.4, scale: sc });
for (const [px, pz, sc, yaw] of [[3.6, -42.6, 0.9, 0.5], [-4.2, -38.6, 0.8, -0.4], [-8.0, -35.2, 0.66, 0.8], [0.8, -35.4, 0.62, -0.6]])
  H.popup(...planePiece([C.cream, C.blue, C.coralPale][Math.floor(rp() * 3)]), { x: px, z: pz, yaw, scale: sc, sway: 0.22 });
for (const [lx, lz, col] of [[-10.2, -37.4, C.coral], [10.4, -43.6, C.mustard], [-9.0, -44.8, C.blue], [9.2, -36.2, C.coralPale]])
  H.popup(...lanternPiece(col), { x: lx, z: lz, yaw: (lx > 0 ? -1 : 1) * 0.28, scale: 0.95 });
const [b3p, b3paint] = buntingCard({ w: 9.4, sag: 0.8, n: 8, top: 2.5, drop: 0.85 });
H.popup(b3p, b3paint, { x: -6.2, z: -46.6, yaw: 0.1, scale: 0.86 });

// 幕三加料：高彩旗、更多的信、邮包与两盏地灯
{
  const [bp4, bp4paint] = buntingCard({ w: 11.0, sag: 1.05, n: 10 });
  const h4 = raise(H.popup(bp4, bp4paint, { x: -0.6, z: -45.0, yaw: 0.04, scale: 1.0 }), 4.4);
  h4.swayAmp = 0.14;
  for (const sd of [-1, 1]) H.popup(...polePiece(7.2, shade(C.wood, -0.06)), { x: -0.6 + sd * 5.6, z: -44.8, yaw: 0, scale: 1.0 });
  H.popup([[-1.9, 0], [1.9, 0], [1.9, 2.7], [-1.9, 2.7]], letterSmall, { x: 9.9, z: -48.6, yaw: -0.42, scale: 0.6 });
  H.popup([[-1.9, 0], [1.9, 0], [1.9, 2.7], [-1.9, 2.7]], letterSmall, { x: -9.4, z: -45.6, yaw: 0.34, scale: 0.56 });
  for (const [px, pz, col, sc] of [[7.8, -42.4, C.plum, 0.68], [-3.8, -34.6, C.mustard, 0.62], [-9.4, -42.0, C.coralPale, 0.6]])
    H.popup(...parcelPiece(col), { x: px, z: pz, yaw: (px > 0 ? -1 : 1) * 0.35, scale: sc });
  H.lamp(-4.0, 4.6, -41.6, 0.34, 7);
  H.lamp(5.4, 4.6, -43.4, 0.34, 7);
}


// —— 幕三加料：摊在信纸前的地图（北城 · 南城）——
// 平摊：local (u, v) → 世界 (x, z)，v 从近边往远处量。
const MAP = { x: 0.2, z: -32.4, a: 0.04, w: 12.8, h: 8.53 };
const mapWorld = (u, v) => {
  const ca = Math.cos(MAP.a), sa = Math.sin(MAP.a);
  return [MAP.x + u * ca - v * sa, MAP.z - u * sa - v * ca];
};
const MAP_K = MAP.w / 15;                       // 设计坐标（15 × 10）→ 实际大小
const MAP_PINS = [
  { u: -4.95, v: 6.05, col: C.coral, city: '北 城', name: '小满', line: '今天的主角，在这一头。' },
  { u: -2.55, v: 5.00, col: C.coralDeep, city: '北 城', name: '阿澜', line: '同一座城，灯挨着灯。' },
  { u: 3.25, v: 2.45, col: C.blue, city: '南 城', name: '江屿', line: '一千二百公里外，也替你亮着一盏。' },
];
const mapPaint = (P) => {
  const { g, box } = P;
  const K = box.w / 15;
  const cx = (box.x0 + box.x1) / 2, W = box.w, H = box.h;
  const px = (u) => cx + u * K, py = (v) => box.y0 + v * K;
  P.gradient(shade('#f7e8c6', 0.03), shade('#e2cea4', -0.02), 0.5);
  P.felt(0.55);
  P.marks('dot', { color: P2.rgba(C.inkSoft, 0.15), alpha: 0.18, size: 0.014 * K * 1.4, density: 0.3 });
  P.draw(() => {
    const inner = [box.x0 + 0.28 * K, box.y0 + 0.28 * K, W - 0.56 * K, H - 0.56 * K];
    // 海：一层淡淡的蓝，让地图一眼认出来
    g.fillStyle = P2.rgba('#5f93a8', 0.86);
    g.fillRect(inner[0], inner[1], inner[2], inner[3]);
    g.save(); g.globalAlpha = 0.4; g.strokeStyle = P2.rgba('#dcecec', 0.85); g.lineWidth = 0.028 * K;
    for (let k = 0; k < 22; k++) {
      const yy = box.y0 + (0.5 + k * 0.45) * K;
      g.beginPath();
      for (let x = inner[0]; x < inner[0] + inner[2]; x += 0.6 * K) g.lineTo(x, yy + Math.sin(x * 0.05 / K) * 0.06 * K);
      g.stroke();
    }
    g.restore();
    // 陆块：奶油色的省界，圆一点，像手绘
    const blob = (pts, fill) => {
      const n = pts.length, mid = (a, b) => [(px(a[0]) + px(b[0])) / 2, (py(a[1]) + py(b[1])) / 2];
      const m0 = mid(pts[n - 1], pts[0]);
      g.beginPath(); g.moveTo(m0[0], m0[1]);
      for (let i = 0; i < n; i++) { const q = pts[i], m = mid(q, pts[(i + 1) % n]); g.quadraticCurveTo(px(q[0]), py(q[1]), m[0], m[1]); }
      g.closePath();
      g.fillStyle = fill; g.fill();
      g.strokeStyle = P2.rgba(C.blueDeep, 0.5); g.lineWidth = 0.07 * K; g.stroke();
    };
    blob([[-7.2, 9.7], [1.4, 9.95], [4.5, 8.7], [3.5, 6.4], [1.1, 5.1], [-1.9, 4.6], [-4.6, 4.1], [-6.7, 4.9], [-7.5, 7.5]], '#f9edcd');
    blob([[-1.2, 4.0], [2.0, 4.7], [5.1, 4.2], [7.1, 2.9], [6.7, 0.9], [3.4, 0.0], [0.5, 0.9], [-0.9, 2.4]], '#f7e9c6');
    // 陆上的浅色斑：盆地与山
    g.save(); g.globalAlpha = 0.5;
    blob([[-5.6, 8.4], [-2.4, 8.9], [0.4, 8.2], [0.2, 6.6], [-2.6, 6.0], [-5.2, 6.7]], P2.rgba(C.mustard, 0.3));
    blob([[1.0, 3.4], [3.8, 3.6], [5.6, 2.7], [4.4, 1.4], [1.6, 1.6], [0.6, 2.4]], P2.rgba(C.sage, 0.34));
    g.restore();

    // 河：一条蜿蜒的蓝带，从左上流到右下
    const river = () => {
      g.beginPath();
      g.moveTo(px(-6.8), py(9.2));
      g.bezierCurveTo(px(-3.6), py(8.6), px(-4.6), py(6.4), px(-1.8), py(5.6));
      g.bezierCurveTo(px(1.4), py(4.8), px(1.0), py(3.4), px(3.2), py(2.6));
      g.bezierCurveTo(px(5.0), py(2.0), px(5.6), py(1.4), px(7.6), py(1.2));
    };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    river(); g.strokeStyle = P2.rgba(C.blueDeep, 0.62); g.lineWidth = 0.34 * K; g.stroke();
    river(); g.strokeStyle = P2.rgba('#cfe6ea', 0.95); g.lineWidth = 0.14 * K; g.stroke();
    g.restore();

    // 路：几条虚线，交点就是城
    g.save();
    g.strokeStyle = P2.rgba(C.coralDeep, 0.42); g.lineWidth = 0.05 * K; g.setLineDash([0.26 * K, 0.2 * K]);
    const road = (a, b, c, d) => { g.beginPath(); g.moveTo(px(a), py(b)); g.quadraticCurveTo(px((a + c) / 2 + 0.8), py((b + d) / 2 - 0.4), px(c), py(d)); g.stroke(); };
    road(-6.6, 7.2, -4.3, 5.6); road(-4.3, 5.6, -1.2, 6.4); road(-4.3, 5.6, -3.6, 3.2);
    road(-3.2, 4.9, -0.4, 2.6); road(0.4, 2.2, 3.3, 2.5); road(3.3, 2.5, 6.2, 1.6); road(3.3, 2.5, 4.4, 3.9);
    g.setLineDash([]);
    g.restore();

    // 山：小尖角
    g.save(); g.strokeStyle = P2.rgba(C.sageDeep, 0.72); g.lineWidth = 0.045 * K;
    for (const [mx, my, sz] of [[-6.2, 8.3, 0.42], [-5.5, 8.45, 0.32], [-4.9, 8.1, 0.28], [-6.7, 7.6, 0.3], [4.6, 7.8, 0.3], [5.2, 7.5, 0.24]]) {
      g.beginPath(); g.moveTo(px(mx - sz), py(my)); g.lineTo(px(mx), py(my + sz * 0.85)); g.lineTo(px(mx + sz), py(my)); g.stroke();
    }
    g.restore();

    // 邮戳
    g.save(); g.globalAlpha = 0.45;
    g.strokeStyle = P2.rgba(C.coralDeep, 0.7); g.lineWidth = 0.05 * K;
    g.beginPath(); g.arc(px(5.7), py(8.5), 0.58 * K, 0, 7); g.stroke();
    g.beginPath(); g.arc(px(5.7), py(8.5), 0.42 * K, 0, 7); g.stroke();
    g.restore();

    // 图廓
    g.strokeStyle = P2.rgba(C.inkSoft, 0.6); g.lineWidth = 0.06 * K;
    g.strokeRect(box.x0 + 0.22 * K, box.y0 + 0.22 * K, W - 0.44 * K, H - 0.44 * K);
    g.strokeStyle = P2.rgba(C.inkSoft, 0.3); g.lineWidth = 0.026 * K;
    g.strokeRect(box.x0 + 0.42 * K, box.y0 + 0.42 * K, W - 0.84 * K, H - 0.84 * K);

    // 航线：北城 → 南城，一条虚线弧
    g.save();
    g.strokeStyle = P2.rgba(C.coralDeep, 0.75); g.lineWidth = 0.07 * K; g.setLineDash([0.3 * K, 0.26 * K]);
    g.beginPath(); g.moveTo(px(-3.75), py(5.52));
    g.quadraticCurveTo(px(0.2), py(5.4), px(3.25), py(2.45)); g.stroke();
    g.setLineDash([]);
    g.restore();

    // 两座城的图钉：北城两枚，南城一枚
    for (const p of MAP_PINS) {
      const x = px(p.u), y = py(p.v), r = K * 1.45;
      g.save();
      g.fillStyle = P2.rgba('#3a2210', 0.26);
      g.beginPath(); g.ellipse(x + 0.06 * K, y - 0.06 * K, 0.24 * r, 0.1 * r, 0, 0, 7); g.fill();
      g.fillStyle = p.col;
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 0.3 * r, y + 0.28 * r, x - 0.26 * r, y + 0.74 * r, x, y + 0.74 * r);
      g.bezierCurveTo(x + 0.26 * r, y + 0.74 * r, x + 0.3 * r, y + 0.28 * r, x, y); g.closePath(); g.fill();
      g.fillStyle = P2.rgba('#fff6e0', 0.92);
      g.beginPath(); g.arc(x, y + 0.5 * r, 0.13 * r, 0, 7); g.fill();
      g.restore();
    }
  });
  // 图上的字（尺寸都乘 K）
  stampText(P, '· 一 盏 灯 ·', box.x1 - 1.1 * K, box.y0 + 1.1 * K, 0.3 * K, { color: P2.rgba('#f7e3be', 0.92), weight: 500, align: 'right' });
  // 灯下的名字：小字写城市，大字写人
  for (const p of MAP_PINS) {
    stampText(P, p.city, cx + p.u * K, box.y0 + (p.v - 1.38) * K, 0.26 * K, { color: P2.rgba(C.inkSoft, 0.95), weight: 500 });
    stampText(P, p.name, cx + p.u * K, box.y0 + (p.v - 0.68) * K, 0.72 * K, { color: shade(C.ink, 0.08), weight: 500 });
  }
  stampText(P, 'N', box.x0 + 1.15 * K, box.y0 + 1.4 * K, 0.42 * K, { color: P2.rgba(C.inkSoft, 0.9) });
  P.innerShade(shade(C.inkSoft, 0.15), { alpha: 0.24, blurPx: 14 });
};

const hMap = H.popup(P2.roughen(P2.shape.rect(MAP.w, MAP.h), P2.rng(88)), mapPaint, { x: MAP.x, z: MAP.z, yaw: MAP.a, scale: 1.0, res: 2.4, order: -20 });
hMap.noAct = true;                       // 地图立着，不参与分幕起立

// 三盏小灯 + 一块会移动的说明纸签
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,246,214,1)');
  gr.addColorStop(0.22, 'rgba(255,206,120,0.85)');
  gr.addColorStop(0.55, 'rgba(240,160,60,0.28)');
  gr.addColorStop(1, 'rgba(240,160,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const pinPos = (p) => {
  const [x, z] = mapWorld(p.u * MAP_K, p.v * MAP_K);
  return [x, 0.42, z];
};
const MAP_GLOW = MAP_PINS.map((p) => {
  const [wx, wy, wz] = pinPos(p);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd48a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  sp.position.set(wx, wy, wz); sp.scale.set(1.9, 1.9, 1); sp.visible = false; scene.add(sp);
  return sp;
});
const mkCaption = ({ city, name, line }) => {
  const w = 700, h = 268, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  let s0 = 17; const rnd = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
  const path = new Path2D();
  path.moveTo(16, 15);
  for (let x = 16; x <= w - 16; x += 30) path.lineTo(x, 15 + (rnd() - .5) * 6);
  for (let y = 15; y <= h - 15; y += 30) path.lineTo(w - 16 + (rnd() - .5) * 6, y);
  for (let x = w - 16; x >= 16; x -= 30) path.lineTo(x, h - 15 + (rnd() - .5) * 6);
  for (let y = h - 15; y >= 15; y -= 30) path.lineTo(16 + (rnd() - .5) * 6, y);
  path.closePath();
  g.save();
  g.shadowColor = 'rgba(58,34,16,.42)'; g.shadowBlur = 18; g.shadowOffsetY = 10;
  g.fillStyle = '#f9eecd'; g.fill(path);
  g.restore();
  g.save(); g.clip(path);
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, 'rgba(255,251,236,.75)'); gr.addColorStop(1, 'rgba(240,224,188,.55)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.restore();
  g.strokeStyle = 'rgba(120,90,50,.3)'; g.lineWidth = 2; g.stroke(path);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#a5311f'; g.font = '500 30px "Songti SC","STSong",serif';
  g.fillText(city + '  ·  ' + (city === '太 原' ? 'TAIYUAN' : 'CHANGSHA'), 46, 74);
  g.fillStyle = '#2b1a0c'; g.font = '500 94px "KaiTi","STKaiti",serif';
  g.fillText(name, 44, 168);
  g.strokeStyle = 'rgba(210,74,52,.55)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(46, 186); g.lineTo(46 + 340, 186); g.stroke();
  g.fillStyle = '#4a3320'; g.font = '400 37px "KaiTi","STKaiti",serif';
  g.fillText(line, 46, 234);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
};
const CAP_TEX = MAP_PINS.map(mkCaption);
const capSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAP_TEX[0], transparent: true, depthWrite: false, opacity: 0 }));
capSprite.scale.set(4.3, 1.64, 1); capSprite.visible = false; scene.add(capSprite);

// 三枚图钉各自能点：走到第三幕先自动弹一遍，之后就点谁弹谁
const pinPick = MAP_PINS.map((p, i) => {
  const [wx, , wz] = pinPos(p);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.05), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(wx, 0.46, wz);
  m.userData.pick = { kind: 'pin', n: i };
  m.visible = false;
  scene.add(m); pickMeshes.push(m);
  return m;
});
const CAP_WIN = [[0.9, 2.5], [3.0, 4.6], [5.1, 6.7]];      // 首次自动弹出：弹、停、收
const MAPSEq = { t: 0, cap: -1, capFade: 0, manual: -1, done: false };
const resetMapSeq = () => {
  MAPSEq.t = 0; MAPSEq.cap = -1; MAPSEq.capFade = 0; MAPSEq.manual = -1; MAPSEq.done = false;
  for (const s of MAP_GLOW) { s.visible = false; s.material.opacity = 0; }
  for (const m of pinPick) m.visible = false;
  capSprite.visible = false; capSprite.material.opacity = 0;
};

// —— 幕四：露天影院 ——
// 终章要把这套布景收走：桌上只该剩封面、笔、便签。SWEEP 里的件会在书落下时缩掉。
const SWEEP = [];
const sweep = (h) => { h.sweep = true; SWEEP.push(h); return h; };
const hScreen = sweep(H.popup(screenPts, screenPaint, { x: 0, z: -69.4, scale: 1.0 }));
tagPick(hScreen, { kind: 'video' });
sweep(H.popup([[-0.42, 0], [0.42, 0], [0.42, 5.4], [-0.42, 5.4]], legPaint, { x: -2.7, z: -71.0, yaw: 0.22 }));
sweep(H.popup([[-0.42, 0], [0.42, 0], [0.42, 5.4], [-0.42, 5.4]], legPaint, { x: 2.7, z: -71.0, yaw: -0.22 }));
for (const sd of [-1, 1]) sweep(H.popup(curtainPts, curtainPaint(C.coralDeep), { x: sd * 4.15, z: -68.6, yaw: -sd * 0.16, scale: 0.96 }));
sweep(H.popup(...speakerPiece(shade(C.screenDark, 0.12)), { x: -6.0, z: -67.0, yaw: 0.42 }));
sweep(H.popup(...speakerPiece(shade(C.screenDark, 0.12)), { x: 6.0, z: -67.0, yaw: -0.42 }));
H.popup(...boothPiece(), { x: -9.4, z: -64.2, yaw: 0.5, scale: 1.0 });
H.popup(...reelPiece(), { x: 8.6, z: -64.6, yaw: -0.34, scale: 0.9 });

for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
  const x = -6.2 + i * 3.1 + (row % 2 ? 1.5 : 0), z = -62.4 - row * 2.5 - (i % 2) * 0.25;
  H.popup(...audiencePiece(row * 5 + i), { x, z, yaw: x * 0.02, scale: 1.06 + rp() * 0.16 });
}
for (const [px, pz] of [[-4.6, -59.6], [3.4, -60.0], [-1.2, -57.4], [5.6, -57.8]])
  H.popup(...popcornPiece(), { x: px, z: pz, yaw: rp() * 0.8 - 0.4, scale: 0.9 });
for (let k = 0; k < 10; k++) {
  const a = rp() * 6.283, r = 5.6 + rp() * 4.4;
  H.popup(...starPiece([C.mustard, C.coral, C.blue][k % 3]), { x: Math.cos(a) * r, z: -68.6 + Math.sin(a) * r * 0.7, yaw: rp() * 2, scale: 0.45 + rp() * 0.35, sway: 0.3 });
}
H.lamp(0, 8.2, -70.4, 0.65, 12);
H.lamp(-8.0, 6.0, -64.6, 0.4, 8);
H.lamp(8.0, 6.0, -64.6, 0.4, 8);
for (let k = 0; k < 10; k++) {
  const x = -7.4 + rp() * 14.8;
  H.popup(...petalPiece([C.coral, C.mustard, C.blue, C.coralPale][k % 4]), { x, z: -60.4 - rp() * 1.6, yaw: rp() * 3, scale: 1.1 + rp() * 0.4 });
}

// 幕四加料：纸月亮、花盆、更多纸星
{
  H.popup(...moonPiece(), { x: -9.6, z: -71.6, yaw: 0.24, scale: 1.0 });
  H.popup(...moonPiece(), { x: 10.4, z: -73.0, yaw: -0.2, scale: 0.78 });
  for (const [px, pz, col] of [[-5.2, -68.6, C.coral], [5.2, -68.6, C.mustard], [-6.4, -62.0, C.sage], [6.6, -61.4, C.coralPale]])
    H.popup(...potPiece(col), { x: px, z: pz, yaw: (px > 0 ? -1 : 1) * 0.3, scale: 0.9 });
  for (let k = 0; k < 8; k++) {
    const a = rp() * 6.283, r = 4.8 + rp() * 3.6;
    H.popup(...starPiece([C.mustard, C.coral, C.cream][k % 3]), { x: Math.cos(a) * r, z: -66.4 + Math.sin(a) * r * 0.6, yaw: rp() * 2, scale: 0.5 + rp() * 0.3, sway: 0.3 });
  }
}


// 终章：合上的书 · 一支笔 · 一张便签（这三件不参与分幕起立）
const COVER = { w: 8.8, h: 12.6, x: 0, z: -68.4 };
const coverPts = P2.shape.fromDrawing((g) => {
  g.fillStyle = '#000';
  D.rect(g, -COVER.w / 2, 0, COVER.w, COVER.h, 0.44);
}, { w: COVER.w, h: COVER.h, res: 50, name: 'cover' });
const coverPaint = (P) => {
  const { g, box } = P;
  const ix = box.x0, iy = box.y0, iw = box.w, ih = box.h;
  P.gradient(shade(C.coralDeep, 0.1), shade(C.coralDeep, -0.34), 0.55);
  P.felt(0.55);
  P.marks('stripe', { color: P2.rgba('#5c1408', 0.16), alpha: 0.45, size: 0.085 });
  P.draw(() => {
    g.save();
    g.strokeStyle = P2.rgba('#f6cba8', 0.07); g.lineWidth = 0.025;
    for (let y = iy + 0.2; y < iy + ih - 0.2; y += 0.17) { g.beginPath(); g.moveTo(ix + 0.18, y); g.lineTo(ix + iw - 0.18, y); g.stroke(); }
    g.restore();
    // 压印双线
    g.strokeStyle = P2.rgba('#f7dcb0', 0.46); g.lineWidth = 0.045;
    g.strokeRect(ix + 0.46, iy + 0.46, iw - 0.92, ih - 0.92);
    g.strokeStyle = P2.rgba('#f7dcb0', 0.24); g.lineWidth = 0.022;
    g.strokeRect(ix + 0.62, iy + 0.62, iw - 1.24, ih - 1.24);
    // 书脊：压出一道圆脊，两侧各留一条沟
    const sg = g.createLinearGradient(ix, 0, ix + 1.05, 0);
    sg.addColorStop(0, 'rgba(58,8,2,.62)');
    sg.addColorStop(0.35, 'rgba(96,20,8,.44)');
    sg.addColorStop(0.72, 'rgba(150,42,20,.14)');
    sg.addColorStop(1, 'rgba(150,42,20,0)');
    g.fillStyle = sg; g.fillRect(ix, iy, 1.05, ih);
    g.strokeStyle = P2.rgba('#f7dcb0', 0.3); g.lineWidth = 0.035;
    g.beginPath(); g.moveTo(ix + 0.72, iy + 0.1); g.lineTo(ix + 0.72, iy + ih - 0.1); g.stroke();
    g.strokeStyle = P2.rgba('#2e0500', 0.3); g.lineWidth = 0.03;
    g.beginPath(); g.moveTo(ix + 0.86, iy + 0.1); g.lineTo(ix + 0.86, iy + ih - 0.1); g.stroke();
  });
  // 奶油纸标签（贴上去的一张卡纸，带投影，边缘压一条红线）
  const lw = 5.9, lh = 3.5, lx = (box.x0 + box.x1) / 2, ly = box.y0 + 6.85;
  P.draw(() => {
    g.save();
    g.shadowColor = 'rgba(46,14,4,.5)'; g.shadowBlur = 16; g.shadowOffsetY = -7;
    g.fillStyle = '#fbf0d6'; g.fillRect(lx - lw / 2, ly - lh / 2, lw, lh);
    g.restore();
    g.strokeStyle = P2.rgba('#b4341c', 0.42); g.lineWidth = 0.045;
    g.strokeRect(lx - lw / 2 + 0.17, ly - lh / 2 + 0.17, lw - 0.34, lh - 0.34);
  });
  stampText(P, '致  ' + NAME, lx, ly + 1.06, 0.8, { color: C.ink, weight: 500 });
  stampText(P, '生 日 快 乐', lx, ly + 0.04, 0.52, { color: P2.rgba('#b4341c', 0.95) });
  stampText(P, '阿澜 · 二〇二六', lx, ly - 0.92, 0.3, { color: P2.rgba(C.inkSoft, 0.95) });
  // 书签带：从标签下缘垂下来，末端剪一个 V
  P.draw(() => {
    g.fillStyle = P2.rgba(C.mustard, 0.95);
    D.rect(g, lx - 0.28, box.y0 + 3.0, 0.56, 1.9);
    D.poly(g, [[lx - 0.28, box.y0 + 3.0], [lx + 0.28, box.y0 + 3.0], [lx, box.y0 + 2.5]]);
    g.fillStyle = P2.rgba('#7a4a10', 0.3); g.fillRect(lx + 0.14, box.y0 + 3.0, 0.14, 1.9);
  });
  // 压在角上的小花
  P.draw(() => {
    const fx = box.x0 + 1.15, fy = box.y0 + 1.35;
    g.fillStyle = P2.rgba(C.sageDeep, 0.8);
    D.ell(g, fx + 0.16, fy - 0.34, 0.3, 0.1, 0.5); D.ell(g, fx - 0.16, fy - 0.3, 0.3, 0.1, -0.5);
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 - 1.2; g.fillStyle = P2.rgba('#f7d9a8', 0.95); D.ell(g, fx + Math.cos(a) * 0.2, fy + Math.sin(a) * 0.2, 0.17, 0.17); }
    g.fillStyle = P2.rgba(C.coral, 0.9); D.ell(g, fx, fy, 0.1, 0.1);
  });
  P.innerShade('#2a0c04', { alpha: 0.3, blurPx: 12 });
};
const hCover = H.popup(coverPts, coverPaint, { x: COVER.x, z: COVER.z, yaw: 0, scale: 1.0, res: 1.0, order: 999 });
hCover.noAct = true; hCover.book = true;
hCover.group.visible = false;
const COVER_Y = hCover.group.position.y + 0.12;   // 落到合起来的那一叠纸上面
tagPick(hCover, { kind: 'replay' });

// 封面底下那一叠书页：一层层摞起来，侧面能看见纸边——不然平躺的红封面只是一块红布
const PAGE_W = COVER.w + 1.16, PAGE_H = COVER.h + 0.86;   // 书脊那头只露 0.16，书口露 1.0
const mkPagePts = (w, h, tag) => P2.shape.fromDrawing((g) => {
  g.fillStyle = '#000';
  D.rect(g, -w / 2, 0, w, h, 0.5);
}, { w, h, res: 40, name: tag });
const pagePaint = (fine, tone = 0) => (P) => {
  const { g, box } = P;
  P.gradient(shade('#f6ebd1', tone), shade('#cfbb97', tone), 0.5);
  P.felt(0.42);
  P.draw(() => {
    if (fine) {
      // 书口那一层层的纸边：短横线，一路排到封面底下
      const x0 = box.x1 - 1.04;
      for (let y = box.y0 + 0.3, k = 0; y < box.y1 - 0.24; y += 0.17, k++) {
        g.strokeStyle = P2.rgba('#6b5030', k % 3 ? 0.5 : 0.72); g.lineWidth = 0.055;
        g.beginPath(); g.moveTo(x0 + (k % 2 ? 0.06 : 0), y); g.lineTo(box.x1 - 0.07, y); g.stroke();
      }
      // 天头与地脚也露出一层纸边
      g.strokeStyle = P2.rgba('#6b5030', 0.42); g.lineWidth = 0.05;
      for (let x = box.x0 + 0.42; x < box.x1 - 1.16; x += 0.19) {
        g.beginPath(); g.moveTo(x, box.y0 + 0.05); g.lineTo(x, box.y0 + 0.38); g.stroke();
        g.beginPath(); g.moveTo(x, box.y1 - 0.38); g.lineTo(x, box.y1 - 0.05); g.stroke();
      }
      // 封面压在这一叠纸上，边上留一道暗缝
      g.fillStyle = P2.rgba('#3f2c16', 0.55); g.fillRect(x0 - 0.03, box.y0 + 0.12, 0.07, box.h - 0.24);
    }
    g.fillStyle = P2.rgba('#5b4526', 0.4); g.fillRect(box.x0, box.y0, 0.46, box.h);   // 书脊那头压深
    // 最外圈再压一道边，免得和桌面糊在一起
    g.strokeStyle = P2.rgba('#6d5638', 0.4); g.lineWidth = 0.05;
    g.strokeRect(box.x0 + 0.04, box.y0 + 0.04, box.w - 0.08, box.h - 0.08);
  });
  P.innerShade('#3a2a14', { alpha: 0.46, blurPx: 14 });
};
const PAGES = [];
for (let i = 0; i < 5; i++) {
  const w = PAGE_W + i * 0.035, h = PAGE_H + i * 0.035;
  const hp = H.popup(mkPagePts(w, h, 'bookpages' + i), pagePaint(i === 0, -i * 0.02), {
    x: COVER.x + 0.42 + i * 0.012, z: COVER.z, yaw: 0, scale: 1.0, res: i === 0 ? 1.0 : 0.55, order: 998 - i,
  });
  hp.noAct = true; hp.book = true; hp.group.visible = false;
  const y = COVER_Y - 0.09 - i * 0.088;
  hp.group.position.y = y;
  PAGES.push({ h: hp, y });
}

const penPiece = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(shade(C.screenDark, 0.16)); D.rect(g, -2.05, 0.16, 3.66, 0.5, 0.22);      // 笔杆
  g.fillStyle = ink(shade(C.screenDark, 0.42), 'print'); D.rect(g, -1.95, 0.52, 3.4, 0.1, 0.05);
  g.fillStyle = ink(C.mustard); D.poly(g, [[1.6, 0.44], [2.5, 0.32], [1.6, 0.12]]);              // 笔尖
  g.fillStyle = ink(shade(C.inkSoft, -0.15), 'print'); D.rect(g, 2.44, 0.35, 0.16, 0.05, 0.02);
  g.fillStyle = ink(C.mustard); D.rect(g, -1.88, 0.3, 0.17, 0.62, 0.08);                          // 笔夹
  g.fillStyle = ink(shade(C.coral, 0.05)); D.rect(g, -0.82, 0.16, 0.24, 0.5);                     // 金环
  g.fillStyle = ink(shade(C.screenDark, -0.35), 'print'); D.rect(g, -2.05, 0.16, 3.66, 0.08);
}, { w: 5.3, h: 1.0, name: 'pen' });
const hPen = H.popup(...penPiece(), { x: -2.15, z: -71.7, yaw: 0.66, scale: 1.0, order: 1002 });
hPen.noAct = true; hPen.book = true;
hPen.group.position.y = COVER_Y + 0.04;      // 笔搁在合起来的封面上
hPen.group.visible = false;                  // 书合上之前桌上没有它

const notePts = P2.roughen([[-1.75, 0], [1.75, 0], [1.75, 2.2], [1.05, 2.72], [-1.75, 2.72]], P2.rng(14));
const notePaint = (P) => {
  const { g, box } = P;
  P.gradient(shade('#fff7dd', 0.03), shade('#eddcb4', -0.03), 0.5);
  P.felt(0.4);
  P.marks('dot', { color: P2.rgba(C.inkSoft, 0.13), alpha: 0.2, size: 0.018, density: 0.35 });
  P.draw(() => {
    g.save(); g.globalAlpha = 0.66; g.translate(box.x0 + 0.7, box.y1 - 0.22); g.rotate(0.34);
    g.fillStyle = C.tape; g.fillRect(-0.62, -0.2, 1.24, 0.4);
    g.restore();
    g.fillStyle = P2.rgba(C.coral, 0.9);
    // 小心心
    const hx = box.x1 - 0.62, hy = box.y0 + 0.62;
    D.ell(g, hx - 0.1, hy + 0.08, 0.14, 0.14); D.ell(g, hx + 0.1, hy + 0.08, 0.14, 0.14);
    D.poly(g, [[hx - 0.235, hy + 0.03], [hx + 0.235, hy + 0.03], [hx, hy - 0.3]]);
  });
  stampText(P, '明年还要', 0, box.y0 + 1.86, 0.3, { color: C.ink, align: 'left' });
  stampText(P, '一起过生日', 0, box.y0 + 1.4, 0.3, { color: C.ink, align: 'left' });
  stampText(P, '—— 阿澜', 0, box.y0 + 0.62, 0.22, { color: P2.rgba(C.inkSoft, 0.95), align: 'left' });
  P.innerShade('#3a2010', { alpha: 0.22, blurPx: 8 });
};
const hNote = H.popup(notePts, notePaint, { x: 2.95, z: -71.2, yaw: -0.36, scale: 1.0, order: 1001 });
hNote.noAct = true; hNote.book = true;
hNote.group.position.y = COVER_Y + 0.04;     // 便签压在封面右下角
hNote.group.visible = false;

// —— 地里长的、路上撒的：一律用“印一次、盖多次”，省一半构建时间 ——
rnd = P2.rng(31);
const tuftCols = [C.sage, C.sageDeep, shade(C.sage, 0.3)];
const tuftKeys = tuftCols.map((c, k) => { const [p, pt] = tuftPiece(c, 200 + k); return { p, pt, key: 'tuft' + k, c }; });
for (let k = 0; k < 62; k++) {
  const z = 38 - rnd() * 126, side = rnd() < 0.5 ? -1 : 1;
  const x = lane(z) + side * (3.2 + rnd() * 13);
  if (Math.abs(x) > 32) continue;
  const t = tuftKeys[k % 3];
  H.popup(t.p, t.pt, { x, z, yaw: (rnd() - 0.5) * 0.7, scale: 0.72 + rnd() * 0.72, sway: 0.55, materials: stampOf(t.key, t.p, t.pt) });
}
const flowerCols = [C.coral, C.mustard, C.coralPale, C.cream, C.blue];
const flowerKeys = flowerCols.map((c, k) => { const [p, pt] = flowerPiece(c); return { p, pt, key: 'fl' + k }; });
for (let k = 0; k < 46; k++) {
  const z = 38 - rnd() * 126, side = rnd() < 0.5 ? -1 : 1;
  const x = lane(z) + side * (2.9 + rnd() * 8.2);
  const f = flowerKeys[k % 5];
  H.popup(f.p, f.pt, { x, z, yaw: (rnd() - 0.5) * 0.9, scale: 0.7 + rnd() * 0.45, materials: stampOf(f.key, f.p, f.pt) });
}
const petalCols = [C.coral, C.mustard, C.coralPale, C.blue];
const petalKeys = petalCols.map((c, k) => { const [p, pt] = petalPiece(c); return { p, pt, key: 'pt' + k }; });
for (let k = 0; k < 36; k++) {
  const z = 38 - rnd() * 126;
  const x = lane(z) + (rnd() - 0.5) * 4.8;
  const t = petalKeys[k % 4];
  H.popup(t.p, t.pt, { x, z, yaw: rnd() * 3.14, scale: 0.9 + rnd() * 0.8, materials: stampOf(t.key, t.p, t.pt) });
}
const mushCols = [C.coral, C.coralPale, C.mustard];
for (let k = 0; k < 12; k++) {
  const z = 38 - rnd() * 126, side = rnd() < 0.5 ? -1 : 1;
  const x = lane(z) + side * (3.0 + rnd() * 5.0);
  const [p, pt] = mushroomPiece(mushCols[k % 3]);
  H.popup(p, pt, { x, z, yaw: (rnd() - 0.5) * 0.8, scale: 0.7 + rnd() * 0.5, materials: stampOf('mush' + (k % 3), p, pt) });
}
for (let k = 0; k < 10; k++) {
  const z = 38 - rnd() * 126, side = rnd() < 0.5 ? -1 : 1;
  const x = lane(z) + side * (2.8 + rnd() * 7.0);
  const [p, pt] = pebblePiece(500 + (k % 3));
  H.popup(p, pt, { x, z, yaw: rnd() * 3, scale: 0.7 + rnd() * 0.7, materials: stampOf('peb' + (k % 3), p, pt) });
}
for (let k = 0; k < 10; k++) {
  const z = 38 - rnd() * 126, side = rnd() < 0.5 ? -1 : 1;
  const x = lane(z) + side * (3.4 + rnd() * 6.4);
  const [p, pt] = butterflyPiece([C.coral, C.mustard, C.blue, C.plum][k % 4]);
  H.popup(p, pt, { x, z, yaw: rp() * 0.6 - 0.3, scale: 0.8 + rnd() * 0.4, sway: 0.4, materials: stampOf('bf' + (k % 4), p, pt) });
}
for (let k = 0; k < 8; k++) {
  const z = 38 - rnd() * 126, side = rnd() < 0.5 ? -1 : 1;
  const x = lane(z) + side * (3.3 + rnd() * 7.5);
  H.popup(...pinwheelPiece([C.coral, C.mustard, C.blue, C.sage][k % 4]), { x, z, yaw: (rnd() - 0.5) * 0.6, scale: 0.75 + rnd() * 0.4, sway: 0.35 });
}

// ---- 12. 交互：点照片 / 点蛋糕 / 点信纸 / 点银幕 -----------------------------------------------------------
const $ = (id) => document.getElementById(id);
const modal = $('modal'), photoView = $('photoView'), letterView = $('letterView'), videoView = $('videoView');
const photoImg = $('photoImg'), photoCap = $('photoCap'), photoIdx = $('photoIdx');
const wishVideo = $('wishVideo'), videoMiss = $('videoMiss');
let photoAt = 0, openKind = null;

$('letterTo').textContent = STORY.to;
$('letterSign').textContent = STORY.sign;
$('letterBody').innerHTML = STORY.lines.map((ln) => (ln ? `<p>${ln.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>` : '<p class="gap"></p>')).join('');

const showView = (kind) => {
  photoView.hidden = kind !== 'photo';
  letterView.hidden = kind !== 'letter';
  videoView.hidden = kind !== 'video';
};
const openModal = (kind) => {
  openKind = kind; showView(kind); modal.hidden = false;
  document.getElementById('hint')?.classList.add('gone');
  document.getElementById('act')?.classList.add('gone');
};
const closeModal = () => {
  openKind = null; modal.hidden = true;
  if (wishVideo) { wishVideo.pause(); }
  document.getElementById('act')?.classList.remove('gone');
  document.getElementById('hint')?.classList.remove('gone');
};

const showPhoto = (i) => {
  photoAt = (i + PHOTOS.length) % PHOTOS.length;
  const p = PHOTOS[photoAt];
  photoImg.classList.remove('on');
  photoImg.onload = () => photoImg.classList.add('on');
  photoImg.src = artURL(photoAt, p.aspect);
  if (photoImg.complete) photoImg.classList.add('on');
  photoCap.textContent = p.name;
  photoIdx.textContent = `${photoAt + 1} / ${PHOTOS.length}`;
};
const openPhoto = (i) => { showPhoto(i); openModal('photo'); };
$('prevBtn').onclick = (e) => { e.stopPropagation(); showPhoto(photoAt - 1); };
$('nextBtn').onclick = (e) => { e.stopPropagation(); showPhoto(photoAt + 1); };

const openLetter = () => openModal('letter');
const openVideo = () => {
  openModal('video');
  if (!wishVideo) return;
  // 演示版不含真实影像：这里给一句说明，而不是去请求一个不存在的文件
  wishVideo.style.display = 'none';
  videoMiss.style.display = 'block';
};
modal.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closeModal));
addEventListener('keydown', (e) => {
  if (!openKind) return;
  if (e.key === 'Escape') closeModal();
  if (openKind === 'photo' && e.key === 'ArrowLeft') showPhoto(photoAt - 1);
  if (openKind === 'photo' && e.key === 'ArrowRight') showPhoto(photoAt + 1);
});
// ?open=photo|letter|video：直接打开某一层（截帧、验收用）
{
  const dbg = new URLSearchParams(location.search).get('open');
  if (dbg === 'photo') openPhoto(parseInt(new URLSearchParams(location.search).get('i') || '0', 10));
  else if (dbg === 'letter') openLetter();
  else if (dbg === 'video') openVideo();
}

// —— 彩带：从左右下角同时爆开，一波接一波 ——
const confetti = (() => {
  const cv = $('confetti'), g = cv.getContext('2d');
  let W = 0, Hh = 0, parts = [], raf = 0, last = 0;
  const fit = () => { const d = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; Hh = innerHeight; cv.width = W * d; cv.height = Hh * d; g.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener('resize', fit);
  const COLS = ['#d24a34', '#e8a832', '#7f9558', '#6f93a6', '#ee9070', '#fdf6e4', '#b47814', '#9a7fa6', '#a5311f', '#f4d58a'];
  const pick = () => COLS[(Math.random() * COLS.length) | 0];
  const spawn = (x, y, dir, n, delay = 0) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + dir * (0.04 + Math.random() * 1.34);
      const sp = 520 + Math.random() * 1520;
      const r = Math.random();
      const kind = r < 0.26 ? 'ribbon' : r < 0.56 ? 'chip' : 'dot';
      parts.push({
        kind, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        len: 54 + Math.random() * 108, w: 4 + Math.random() * 6,
        wob: 0.3 + Math.random() * 0.85, phase: Math.random() * 6.28, spin: (Math.random() - 0.5) * 9,
        rot: Math.random() * 6.28, col: pick(), life: 2.9 + Math.random() * 2.2, age: -delay * (0.85 + Math.random() * 0.3),
        sw: 6 + Math.random() * 10, sh: 5 + Math.random() * 8,
      });
    }
  };
  const step = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    g.clearRect(0, 0, W, Hh);
    for (const p of parts) {
      p.age += dt;
      if (p.age < 0) continue;
      const drag = p.kind === 'ribbon' ? 2.0 : 1.3;
      p.vy += (p.kind === 'ribbon' ? 660 : 1010) * dt;
      p.vx -= p.vx * drag * dt; p.vy -= p.vy * (p.kind === 'ribbon' ? 1.0 : 0.7) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += p.spin * dt;
      const fade = Math.min(1, (p.life - p.age) / 0.7, p.age / 0.12);
      if (fade <= 0) continue;
      g.save(); g.globalAlpha = fade * 0.97;
      if (p.kind === 'ribbon') {
        g.translate(p.x, p.y); g.rotate(p.rot);
        g.strokeStyle = p.col; g.lineWidth = p.w; g.lineCap = 'round';
        g.beginPath();
        for (let i = 0; i <= 7; i++) {
          const t = i / 7, yy = t * p.len, xx = Math.sin(p.phase + t * 5.2) * p.wob * 11;
          (i ? g.lineTo : g.moveTo).call(g, xx, yy);
        }
        g.stroke();
      } else if (p.kind === 'dot') {
        g.translate(p.x, p.y);
        g.fillStyle = p.col;
        const r = p.sw * 0.34;
        g.beginPath(); g.ellipse(0, 0, r, r * Math.abs(Math.cos(p.phase + p.age * 5)), p.rot, 0, 7); g.fill();
      } else {
        g.translate(p.x, p.y); g.rotate(p.rot);
        const sy = Math.abs(Math.cos(p.phase + p.age * 7));
        g.fillStyle = p.col; g.fillRect(-p.sw / 2, -p.sh / 2, p.sw, Math.max(1.4, p.sh * sy));
        g.globalAlpha = fade * 0.22; g.fillStyle = '#3a2210';
        g.fillRect(-p.sw / 2, p.sh * sy / 2 - 1, p.sw, 1);
      }
      g.restore();
    }
    parts = parts.filter((p) => p.age < p.life);
    if (parts.length) raf = requestAnimationFrame(step);
    else { raf = 0; last = 0; g.clearRect(0, 0, W, Hh); }
  };
  return {
    burst() {
      parts = [];
      spawn(-8, Hh + 6, 1, 130, 0); spawn(W + 8, Hh + 6, -1, 130, 0);
      spawn(-8, Hh + 6, 1, 86, 0.24); spawn(W + 8, Hh + 6, -1, 86, 0.24);
      spawn(-8, Hh + 6, 1, 58, 0.52); spawn(W + 8, Hh + 6, -1, 58, 0.52);
      if (!raf) raf = requestAnimationFrame(step);
    },
  };
})();

const toastEl = $('toast');
let toastT = 0;
const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2800); };

let blown = false;
const blow = () => {
  if (blown) return;
  blown = true;
  hCakeLit.group.visible = false;
  hCakeBlown.group.visible = true;
  confetti.burst();
  toast('愿望已许下 · 生日快乐');
  hintEl?.classList.add('gone');
};
if (new URLSearchParams(location.search).get('blown') === '1') blow();

// —— 拾取 ——
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const hitAt = (cx, cy) => {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(pickMeshes, false);
  for (const h of hits) {
    let o = h.object, vis = true;
    while (o) { if (o.visible === false) { vis = false; break; } o = o.parent; }
    if (vis) return h.object.userData.pick || null;
  }
  return null;
};
// 每一幕各自开合：走到哪一幕、点一下，那一幕的纸片才立起来，其余仍平躺在地上
const ACT_Z = [-6, -26, -56];                                // 幕与幕之间的分界（沿纸路的 z）
const actOfZ = (z) => (z > ACT_Z[0] ? 0 : z > ACT_Z[1] ? 1 : z > ACT_Z[2] ? 2 : 3);
const FIN = { on: false, t: 0, cover: false, landed: false, sweepList: [] };  // 终章：合书
const actHinges = [[], [], [], []];
for (const h of H.hinges) if (!h.noAct) actHinges[actOfZ(h.group.position.z)].push(h);
const raisedActs = new Set();
let curAct = 0;
const actList = (a) => actHinges[a].slice().sort((p, q) => p.order - q.order);
const raiseAct = (a, quiet) => {
  if (raisedActs.has(a)) return;
  raisedActs.add(a);
  actList(a).forEach((h, k) => H.fold(h, true, (quiet ? 0.02 : 0.06) + k * 0.05 + (h.jit || 0)));
  syncHint();
};
const foldAct = (a) => {
  if (!raisedActs.has(a)) return;
  raisedActs.delete(a);
  const list = actList(a);
  list.forEach((h, k) => H.fold(h, false, 0.02 + (list.length - k) * 0.018));
  syncHint();
};
const actOn = (data) => {
  if (!data) return;
  if (data.kind === 'replay') { replayBook(); return; }
  if (FIN.on) return;
  if (data.kind === 'pin') { if (MAPSEq.manual === data.n) closePin(); else openPin(data.n); return; }
  if (MAPSEq.manual >= 0) closePin();                       // 点了别的东西：纸签先收起来
  if (!raisedActs.has(curAct)) { raiseAct(curAct); syncHint(); return; }
  if (data.kind === 'photo') openPhoto(data.i);
  else if (data.kind === 'cake') blow();
  else if (data.kind === 'letter') openLetter();
  else if (data.kind === 'video') openVideo();
};

let press = null;
addEventListener('pointerdown', (e) => {
  if (openKind) return;
  if (e.button !== undefined && e.button !== 0) return;
  const hit = hitAt(e.clientX, e.clientY);
  if (!hit) return;
  press = { x: e.clientX, y: e.clientY, hit };
  e.stopPropagation(); e.stopImmediatePropagation();
  renderer.domElement.style.cursor = 'pointer';
}, true);
addEventListener('pointerup', (e) => {
  if (!press) return;
  const moved = Math.hypot(e.clientX - press.x, e.clientY - press.y);
  const hit = press.hit; press = null;
  e.stopPropagation(); e.stopImmediatePropagation();
  if (moved < 12) actOn(hit);
}, true);
addEventListener('pointercancel', () => { press = null; }, true);

let hoverT = 0;
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' || press) return;
  const now = performance.now();
  if (now - hoverT < 110) return;
  hoverT = now;
  renderer.domElement.style.cursor = hitAt(e.clientX, e.clientY) ? 'pointer' : 'grab';
}, { passive: true });


// ---- 12.6 可点提示：一枚撕边纸条，别在能被点的地方 ---------------------------------------------------------
const mkTag = (text, seed = 5) => {
  const fs = 60;
  const m = document.createElement('canvas').getContext('2d');
  m.font = `500 ${fs}px "KaiTi","STKaiti","Songti SC",serif`;
  const tw = Math.ceil(m.measureText(text).width);
  const w = Math.min(640, tw + 104), h = 152;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pad = 11, j = 7, path = new Path2D();
  path.moveTo(pad, pad + rnd() * j);
  for (let x = pad; x <= w - pad; x += 22) path.lineTo(x, pad + rnd() * j);
  for (let y = pad; y <= h - pad; y += 22) path.lineTo(w - pad - rnd() * j, y);
  for (let x = w - pad; x >= pad; x -= 22) path.lineTo(x, h - pad - rnd() * j);
  for (let y = h - pad; y >= pad; y -= 22) path.lineTo(pad + rnd() * j, y);
  path.closePath();
  g.save();                                    // 纸片投影
  g.shadowColor = 'rgba(64,38,16,.42)'; g.shadowBlur = 13; g.shadowOffsetY = 7;
  g.fillStyle = '#fdf5e2'; g.fill(path);
  g.restore();
  g.save(); g.clip(path);                      // 纸纹 + 一点渐变
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, 'rgba(255,252,240,.95)'); gr.addColorStop(1, 'rgba(243,229,196,.95)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(150,115,70,${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  g.restore();
  g.strokeStyle = 'rgba(150,115,70,.26)'; g.lineWidth = 1.5; g.stroke(path);
  g.fillStyle = '#3a2110'; g.font = `500 ${fs}px "KaiTi","STKaiti","Songti SC",serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 - 5);
  g.strokeStyle = 'rgba(210,74,52,.68)'; g.lineWidth = 4; g.lineCap = 'round';   // 手画的下划线
  g.beginPath(); g.moveTo(w / 2 - tw / 2 + 4, h / 2 + fs * 0.6);
  g.quadraticCurveTo(w / 2, h / 2 + fs * 0.7, w / 2 + tw / 2 - 4, h / 2 + fs * 0.56); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { tex: t, aspect: w / h };
};
const TAG_TEX = { photo: mkTag('点开看', 3), cake: mkTag('吹蜡烛', 7), video: mkTag('放视频', 11) };
const TAGS = [];
for (const { h, data } of picks) {
  if (!h.group.visible || data.kind === 'letter' || data.kind === 'replay') continue;   // 信纸自己印着"点开 · 读这封信"
  const tt = TAG_TEX[data.kind];
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tt.tex, transparent: true, depthWrite: false, opacity: 0.98 }));
  const top = Math.min(1, h.size || 0.3) * 12;                       // 立起来以后的高度
  const bx = h.group.position.x, by = h.group.position.y, bz = h.group.position.z;
  if (data.kind === 'cake') sp.position.set(bx + 3.5, 7.4, bz + 2.4);
  else if (data.kind === 'video') sp.position.set(bx - 3.3, 8.7, bz + 1.2);
  else sp.position.set(bx, by + top + 0.95, bz);
  const hh = data.kind === 'photo' ? 0.62 : 0.72;
  sp.scale.set(hh * tt.aspect, hh, 1);
  sp.material.rotation = (data.kind === 'photo' ? -0.06 : data.kind === 'cake' ? 0.10 : -0.05);
  sp.visible = false;
  scene.add(sp);
  TAGS.push({ sp, act: actOfZ(h.group.position.z), kind: data.kind, x: h.group.position.x, z: h.group.position.z,
    baseY: sp.position.y, radius: data.kind === 'photo' ? 7.0 : 15, phase: (h.id || 0) * 1.7 });
}
const updateTags = (tNow) => {
  const near = [];
  for (const t of TAGS) {
    t.sp.visible = false;
    if (openKind || FIN.on || t.act !== curAct || !raisedActs.has(t.act)) continue;
    if (t.kind === 'cake' && blown) continue;
    const d = Math.hypot(t.x - H.target.x, t.z - H.target.z);
    if (d > t.radius) continue;
    if (t.kind === 'photo') near.push([d, t]);
    else { t.sp.visible = true; t.sp.position.y = t.baseY + Math.sin(tNow * 2.0 + t.phase) * 0.13; }
  }
  near.sort((a, b) => a[0] - b[0]);
  for (const [, t] of near.slice(0, 3)) {
    t.sp.visible = true;
    t.sp.position.y = t.baseY + Math.sin(tNow * 2.0 + t.phase) * 0.13;
  }
};

// ---- 13. 镜头：沿一条路走完四场，最后合书 -----------------------------------------------------------------
const STOPS = [18, -12, -41, -69, -74.8];
const ACT_DIST = [35, 35, 41, 35, 39];
const ACT_PITCH = [30, 30, 36, 30, 50];
const ACT_NAMES = ['一 · 照片回忆', '二 · 生日快乐', '三 · 来自远方的话', '四 · 眼前的祝福', '终章 · 合书'];
const actEl = document.getElementById('act');
let prog = 0, want = 0, touched = false;
const onScroll = (dy) => {
  if (openKind || FIN.on) return;                 // 合上以后只能点封面重来
  want = Math.min(STOPS.length - 1, Math.max(0, want + dy * 0.0016));
  touched = true;
  document.getElementById('hint')?.classList.add('gone');
};
addEventListener('wheel', (e) => onScroll(e.deltaY), { passive: true });
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'PageDown') onScroll(170);
  if (e.key === 'ArrowUp' || e.key === 'PageUp') onScroll(-170);
});
let ty = 0;
addEventListener('touchstart', (e) => { if (!openKind) ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchmove', (e) => { if (openKind) return; const y = e.touches[0].clientY; onScroll((ty - y) * 2.4); ty = y; }, { passive: true });

const ease = (t) => t * t * (3 - 2 * t);
const Q = new URLSearchParams(location.search);
const P0 = parseFloat(Q.get('p') || '0');
if (P0) { prog = want = P0; }
let lastAct = -1;
function syncHint() {
  if (!hintEl || openKind) return;
  if (FIN.on) hintEl.textContent = FIN.landed ? '点一下封面 · 再看一次' : '书正在合上 …';
  else if (!raisedActs.has(curAct)) hintEl.textContent = curAct ? '点一下 · 这一页立起来' : '点一下 · 让这座纸世界立起来';
  else if (curAct === 1 && !blown) hintEl.textContent = '点一下蛋糕 · 吹蜡烛';
  else hintEl.textContent = ['点照片放大看 · 继续往下滚', '继续往下滚 · 还有两幕', '点信纸读信 · 地图的灯一盏盏亮', '点银幕 · 放那段视频', '继续往下滚 · 让这本书合上'][curAct];
  hintEl.classList.remove('gone');
}

// —— 终章：整本合上，只剩封面、一支笔、一张便签 ——
const startFinale = () => {
  if (FIN.on) return;
  FIN.on = true; FIN.t = 0;
  FIN.sweepList = H.hinges.filter((h) => !h.book);      // 除了这本书，整个片场都收走
  const all = H.hinges.filter((h) => !h.noAct);
  all.sort((a, b) => b.group.position.z - a.group.position.z);     // 从眼前往远处，一页页合
  all.forEach((h, k) => H.fold(h, false, h.sweep ? 0.02 : 0.03 + k * 0.009));   // 布景先躺下，免得半空中缩掉
  raisedActs.clear();
  view.tpitch = 50;
  if (actEl) actEl.textContent = ACT_NAMES[4];
  syncHint();
};
const replayBook = () => {
  if (openKind) closeModal();
  FIN.on = false; FIN.cover = false; FIN.landed = false; FIN.t = 0;
  hCover.group.visible = false;
  hCover.group.position.y = COVER_Y;
  hCover.group.rotation.z = 0;
  for (const p of PAGES) { p.h.group.visible = false; p.h.group.position.y = p.y; p.h.group.rotation.z = 0; }
  hPen.group.visible = false; hNote.group.visible = false;
  for (const h of FIN.sweepList) { h.group.scale.setScalar(1); h.group.visible = true; }
  FIN.sweepList = [];
  for (const h of H.hinges) if (!h.noAct) h.reset(0);
  raisedActs.clear();
  resetMapSeq();
  blown = false;
  hCakeLit.group.visible = true;
  hCakeBlown.group.visible = false;
  prog = 0; want = 0; lastAct = -1; curAct = 0;
  view.tpitch = 30;
  if (actEl) actEl.textContent = ACT_NAMES[0];
  syncHint();
  toast('再翻一次 · 从头看');
};

// —— 地图上的灯：走到第三幕，一盏一盏亮起来；说明纸签自动弹一遍，之后就靠手指点 ——
const openPin = (i) => {
  MAPSEq.manual = i; MAPSEq.done = true;      // 手动点过，自动那遍就不放了
  if (MAPSEq.cap !== i) { MAPSEq.cap = i; MAPSEq.capFade = 0; }
  capSprite.material.map = CAP_TEX[i]; capSprite.material.needsUpdate = true;
};
const closePin = () => { MAPSEq.manual = -1; };
const updateMap = (tNow, dt) => {
  const on = raisedActs.has(2) && !openKind && !FIN.on;
  for (const m of pinPick) m.visible = on;
  if (!on) { if (MAPSEq.t > 0 || MAPSEq.cap >= 0) resetMapSeq(); return; }
  MAPSEq.t += dt;
  const DUE = [0.9, 3.0, 5.1];
  MAP_PINS.forEach((p, i) => {
    const k = Math.min(1, Math.max(0, (MAPSEq.t - DUE[i]) / 0.5));
    const e = k * k * (3 - 2 * k);
    MAP_GLOW[i].visible = k > 0;
    MAP_GLOW[i].material.opacity = e * (0.86 + Math.sin(tNow * 2.4 + i * 2) * 0.06);
    MAP_GLOW[i].scale.setScalar(1.95 + e * 0.95);
  });
  // 手动点开的优先；否则按时间窗自动弹一次就收回去
  let idx = MAPSEq.manual;
  if (idx < 0 && !MAPSEq.done) idx = CAP_WIN.findIndex(([a, b]) => MAPSEq.t >= a && MAPSEq.t <= b);
  if (idx !== MAPSEq.cap) {
    MAPSEq.cap = idx; MAPSEq.capFade = 0;
    if (idx >= 0) { capSprite.material.map = CAP_TEX[idx]; capSprite.material.needsUpdate = true; }
  }
  const show = idx >= 0;
  MAPSEq.capFade = Math.max(0, Math.min(1, MAPSEq.capFade + (show ? dt / 0.3 : -dt / 0.26)));
  if (MAPSEq.capFade > 0.004 && MAPSEq.cap >= 0) {
    const e = ease(MAPSEq.capFade), p = MAP_PINS[MAPSEq.cap];
    // 纸签跟着被点的那枚图钉走一点，但不许滑出画面
    const tx = Math.max(-2.2, Math.min(2.2, MAP.x + p.u * 0.42));
    capSprite.visible = true;
    capSprite.material.opacity = e;
    capSprite.position.set(tx, 4.15 + e * 0.26 + Math.sin(tNow * 1.5) * 0.04, MAP.z + 2.8);
  } else {
    capSprite.visible = false;
    capSprite.material.opacity = 0;
  }
};

H.onStep((t, dt) => {
  updateTags(t);
  updateMap(t, dt);
  prog += (want - prog) * (1 - Math.exp(-dt * 2.4));
  const i = Math.min(STOPS.length - 2, Math.floor(prog)), f = ease(Math.min(1, Math.max(0, prog - i)));
  const cl = (v) => Math.min(1, Math.max(0, v));
  // 第三幕把视点压低一点，让摊在桌上的纸地图整张进画；走到终章再压到底、镜头俯看书桌
  const yT = 3.8 - 1.25 * ease(cl(prog - 1.5)) - 1.65 * ease(cl((prog - 3.52) / 0.6));
  H.target.set(0, yT, STOPS[i] + (STOPS[i + 1] - STOPS[i]) * f);
  const ai = Math.round(Math.min(STOPS.length - 1, prog));
  view.dist += (ACT_DIST[ai] - view.dist) * (1 - Math.exp(-dt * 1.0));
  if (ai !== lastAct) {
    lastAct = ai;
    if (!FIN.on) for (let a = 0; a < ai; a++) if (!raisedActs.has(a)) raiseAct(a, true);   // 走过的幕不要留在平躺状态
    curAct = ai;
    if (!FIN.on) {
      view.tpitch = ACT_PITCH[ai];
      if (actEl) actEl.textContent = ACT_NAMES[ai];
    }
    syncHint();
  }
  if (ai === 4 && !FIN.on && want > 3.9) startFinale();
  if (FIN.on) {
    FIN.t += dt;
    if (FIN.t > 2.0) {                                    // 连人带椅子一并收走：桌上只留这本书
      const k = Math.min(1, (FIN.t - 2.0) / 0.5), e = k * k * (3 - 2 * k);
      for (const h of FIN.sweepList) { h.group.scale.setScalar(Math.max(0.001, 1 - e)); h.group.visible = e < 0.995; }
    }
    if (FIN.t > 1.45 && !FIN.cover) {                       // 整本书从桌上落下来，盖住这一页
      FIN.cover = true;
      hCover.group.visible = true;
      for (const p of PAGES) p.h.group.visible = true;
      hCover.group.position.y = COVER_Y + 8.6;
      hCover.group.rotation.z = 0.085;
    }
    if (FIN.cover && !FIN.landed) {
      const k = Math.min(1, (FIN.t - 1.45) / 1.1), e = Math.pow(k, 1.75);
      hCover.group.position.y = COVER_Y + 8.6 * (1 - e);
      hCover.group.rotation.z = 0.085 * (1 - e);
      for (const p of PAGES) { p.h.group.position.y = p.y + 8.6 * (1 - e); p.h.group.rotation.z = 0.085 * (1 - e); }
      if (k >= 1) {
        FIN.landed = true;
        hPen.group.visible = true; hNote.group.visible = true;
        setTimeout(() => { toast('书合上了 · 生日快乐'); }, 120);
        syncHint();
      }
    }
  }
});

// ---- 14. 开场：整本合着躺在桌上，点一下才按顺序立起来 ---------------------------------------------------
let pressAt = null;
addEventListener('pointerdown', (e) => { pressAt = { x: e.clientX, y: e.clientY }; }, false);
addEventListener('pointerup', (e) => {
  if (openKind || FIN.on) { pressAt = null; return; }
  const m = pressAt ? Math.hypot(e.clientX - pressAt.x, e.clientY - pressAt.y) : 999;
  pressAt = null;
  if (m > 12) return;                       // 拖拽转视角不算点击
  if (MAPSEq.manual >= 0) { closePin(); return; }   // 纸签开着时，点别处只收纸签，不折这一页
  if (raisedActs.has(curAct)) foldAct(curAct); else raiseAct(curAct);
  syncHint();
}, false);

H.start();
const loaderEl = document.getElementById('loader');
if (loaderEl) {
  requestAnimationFrame(() => requestAnimationFrame(() => { loaderEl.classList.add('done'); setTimeout(() => loaderEl.remove(), 1100); }));
  setTimeout(() => loaderEl.classList.add('done'), 18000);
}

// ?t=秒：把世界直接推进到那一刻（供无头截帧用）
const T = parseFloat(Q.get('t') || '0');
if (T > 0) setTimeout(() => { if (!FIN.on) for (let a = 0; a < 4; a++) raiseAct(a, true); window.__papercraft.step(T); }, 60);

// ?tap=1：模拟一次点击（验收"点一下立起来"这条链路用）
if (Q.get('tap') === '1') setTimeout(() => {
  const ev = (t) => new PointerEvent(t, { clientX: innerWidth / 2, clientY: innerHeight * 0.75, bubbles: true, button: 0 });
  dispatchEvent(ev('pointerdown')); dispatchEvent(ev('pointerup'));
  setTimeout(() => window.__papercraft.step(3), 40);          // 无头环境没有 rAF，手动推进动画
}, 400);

// ?rep=1：模拟"点一下封面 · 再看一次"（验收终章的回头路）
if (Q.get('rep') === '1') setTimeout(() => { replayBook(); window.__papercraft.step(2.5); }, 900);

// ?pin=n：模拟点第 n 枚图钉（验收"点图钉弹纸签"这条链路）
const PN = parseInt(Q.get('pin') || '-1', 10);
if (PN >= 0) setTimeout(() => { openPin(PN); window.__papercraft.step(0.7); }, 1200);
// ?pinclick=n：把第 n 枚图钉投影到屏幕上，真的点一下（验收拾取）
if (Q.get('pinclick') !== null) setTimeout(() => {
  const i = parseInt(Q.get('pinclick'), 10);
  const [wx, , wz] = pinPos(MAP_PINS[i]);
  const v = new THREE.Vector3(wx, 0.46, wz).project(camera);
  const r = renderer.domElement.getBoundingClientRect();
  const cx = r.left + (v.x * 0.5 + 0.5) * r.width, cy = r.top + (-v.y * 0.5 + 0.5) * r.height;
  const ev = (t) => new PointerEvent(t, { clientX: cx, clientY: cy, bubbles: true, button: 0 });
  dispatchEvent(ev('pointerdown')); dispatchEvent(ev('pointerup'));
  window.__papercraft.step(0.8);
  if (Q.get('pinclose') === '1') {
    const ev2 = (t) => new PointerEvent(t, { clientX: 18, clientY: 18, bubbles: true, button: 0 });
    dispatchEvent(ev2('pointerdown')); dispatchEvent(ev2('pointerup'));
    window.__papercraft.step(0.8);
  }
}, 1200);

// ?dbg=1：把可点件数与总件数写进标题（验收用）
if (Q.get('dbg') === '2') setTimeout(() => { const up = H.hinges.filter((h) => h.p > 0.5).length; document.title = `act=${curAct} lastAct=${lastAct} raised=${[...raisedActs].join(',')} up=${up}/${H.hinges.length} fin=${FIN.on},${FIN.cover},${FIN.landed} blown=${blown} pin=${MAPSEq.manual} cap=${MAPSEq.cap}`; }, 1500);
if (new URLSearchParams(location.search).get('dbg') === '1') setTimeout(() => { const ps = window.__papercraft.printStats(5); document.title = `BUILD ${ps.buildMs}ms PRINT ${ps.printMs}ms ${ps.prints}pcs | ` + ps.top.map((r) => `${r.at} ${r.ms}ms/${r.prints}`).join(' | '); }, 1200);
