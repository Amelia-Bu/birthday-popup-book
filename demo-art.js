// 演示版专用：用 Canvas 现画"纸艺拼贴"占位图，替掉真实照片。
// 公开仓库里不含任何真人照片，这一页的所有画面都在浏览器里当场生成。

const rngOf = (seed) => {
  let s = (seed * 2654435761) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

// 四套纸色，对应"晴山 / 海风 / 雪原 / 花田"四种小景
const PAL = [
  { bg: '#f7eed9', sky: '#fbe6c4', sun: '#e8a832', back: '#dfcda6', mid: '#b8a878', front: '#7f9558', ink: '#5c6f3a' },
  { bg: '#eef0e6', sky: '#dbe6e8', sun: '#ee9070', back: '#c6d3d2', mid: '#8fadb4', front: '#4b6b7a', ink: '#33454f' },
  { bg: '#f4f6f4', sky: '#e8eef2', sun: '#cdd9dd', back: '#dce3e2', mid: '#c2cdcc', front: '#9fb0b0', ink: '#6a7c7c' },
  { bg: '#f8efdd', sky: '#fbeadd', sun: '#d24a34', back: '#e8d3b0', mid: '#c2a877', front: '#8f9d6d', ink: '#7a5c3a' },
];

// 一条撕边：上沿抖动的纸块
const tornBand = (g, w, h, baseY, amp, rnd, fill, alpha = 1) => {
  g.save();
  g.globalAlpha = alpha;
  g.beginPath();
  g.moveTo(-6, h + 6);
  g.lineTo(-6, baseY);
  let x = -6;
  while (x < w + 12) {
    const nx = x + 14 + rnd() * 22;
    g.lineTo(nx, baseY + (rnd() - 0.5) * amp);
    x = nx;
  }
  g.lineTo(w + 6, h + 6);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.restore();
};

// 稍微不圆的圆（剪出来的太阳/月亮）
const paperCircle = (g, cx, cy, rad, rnd, fill) => {
  g.beginPath();
  const n = 46;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = rad * (1 + (rnd() - 0.5) * 0.05);
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
  g.fillStyle = fill;
  g.fill();
};

const paintArt = (i, w, h) => {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  const rnd = rngOf(i + 7);
  const P = PAL[i % PAL.length];
  const kind = i % 4;                      // 0 晴山 / 1 海风 / 2 雪原 / 3 花田

  // 底纸
  const bgGrad = g.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, P.sky);
  bgGrad.addColorStop(1, P.bg);
  g.fillStyle = bgGrad;
  g.fillRect(0, 0, w, h);

  // 太阳 / 月亮
  paperCircle(g, w * (0.68 + rnd() * 0.12), h * (0.18 + rnd() * 0.06), Math.min(w, h) * 0.11, rnd, P.sun);
  g.globalAlpha = 0.18;
  paperCircle(g, w * (0.68 + rnd() * 0.12), h * (0.18 + rnd() * 0.06), Math.min(w, h) * 0.17, rnd, P.sun);
  g.globalAlpha = 1;

  // 远山 / 浪 / 雪坡：三层纸，一层比一层近
  const layers = kind === 1
    ? [[0.62, 0.06, P.back], [0.72, 0.07, P.mid], [0.84, 0.09, P.front]]
    : [[0.55, 0.07, P.back], [0.68, 0.09, P.mid], [0.82, 0.11, P.front]];

  layers.forEach(([ry, amp, col], k) => {
    if (kind === 1) {
      // 海：横向的纸条，边缘平缓
      tornBand(g, w, h, h * ry, h * amp * 0.55, rnd, col, 0.95);
      g.save();
      g.globalAlpha = 0.16;
      g.strokeStyle = '#ffffff';
      g.lineWidth = Math.max(2, h * 0.004);
      for (let m = 0; m < 5; m++) {
        const y = h * (ry + 0.03 + m * 0.035);
        g.beginPath();
        g.moveTo(w * 0.08, y);
        g.lineTo(w * (0.3 + rnd() * 0.3), y);
        g.stroke();
      }
      g.restore();
    } else {
      tornBand(g, w, h, h * ry, h * amp, rnd, col, 0.96);
    }
    // 每层纸的一点点立体影子
    g.save();
    g.globalAlpha = 0.12;
    g.fillStyle = '#2a1a08';
    g.fillRect(0, h * ry, w, Math.max(2, h * 0.006));
    g.restore();
  });

  // 前景的小东西：雪点是白点，花田是彩色小圆，晴山是几棵小树
  if (kind === 2) {
    g.fillStyle = 'rgba(255,255,255,.9)';
    for (let m = 0; m < 90; m++) {
      const x = rnd() * w, y = h * (0.05 + rnd() * 0.72), r = 1 + rnd() * 2.6;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  } else if (kind === 3) {
    const dots = ['#d24a34', '#e8a832', '#eef0e6', '#9a7fa6'];
    for (let m = 0; m < 40; m++) {
      const x = rnd() * w, y = h * (0.62 + rnd() * 0.34), r = 3 + rnd() * 5;
      g.fillStyle = dots[m % dots.length];
      g.globalAlpha = 0.85;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  } else if (kind === 0) {
    for (let m = 0; m < 7; m++) {
      const x = w * (0.08 + rnd() * 0.84), y = h * (0.78 + rnd() * 0.12), s = h * (0.03 + rnd() * 0.02);
      g.fillStyle = P.ink;
      g.globalAlpha = 0.55;
      g.beginPath();
      g.moveTo(x, y - s * 2); g.lineTo(x - s, y); g.lineTo(x + s, y);
      g.closePath(); g.fill();
    }
    g.globalAlpha = 1;
  }

  // 纸纹：细颗粒 + 边缘压暗，像一张真纸
  const grain = g.createImageData(w, h);
  for (let p = 0; p < grain.data.length; p += 4) {
    const v = 120 + Math.random() * 135;
    grain.data[p] = grain.data[p + 1] = grain.data[p + 2] = v;
    grain.data[p + 3] = Math.random() * 16;
  }
  const tmp = document.createElement('canvas');
  tmp.width = w; tmp.height = h;
  tmp.getContext('2d').putImageData(grain, 0, 0);
  g.save();
  g.globalAlpha = 0.55;
  g.drawImage(tmp, 0, 0);
  g.restore();

  const vig = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(60,36,12,.16)');
  g.fillStyle = vig;
  g.fillRect(0, 0, w, h);

  // 一圈内白边：读起来像一张贴上去的照片
  g.strokeStyle = 'rgba(255,250,236,.75)';
  g.lineWidth = Math.max(3, w * 0.012);
  g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth);

  return cv;
};

const CACHE = new Map();
export const artURL = (i, aspect) => {
  const key = `${i}:${aspect}`;
  if (CACHE.has(key)) return CACHE.get(key);
  const w = 560;
  const h = Math.round(w / (aspect || 0.6667));
  const url = paintArt(i, w, h).toDataURL('image/jpeg', 0.86);
  CACHE.set(key, url);
  return url;
};

export const demoPhoto = (i, aspect) => new Promise((res) => {
  const im = new Image();
  im.onload = () => res(im);
  im.onerror = () => res(null);
  im.src = artURL(i, aspect);
});
