# 生日快乐 · 一本会打开的立体书

一本用浏览器渲染的**纸艺立体书**。它不是翻页的电子书，而是一个摊在桌面上的纸世界：纸片会立起来、镜头会往前走、蛋糕上的蜡烛能吹灭、信封会展开，最后一幕整本书自己合上，桌面上只剩封面、一支笔和一张便签。

> **这是一个演示版。** 仓库里不包含任何真实照片、视频和音乐——你看到的每一张"照片"都是浏览器里用 Canvas 现画的纸艺拼贴图（见 [`demo-art.js`](demo-art.js)），文字也全部是虚构的。原版可以换成你自己的照片与信件。

![开场：摊在桌上的纸](docs/01-opening.jpg)

---

## 四幕

| 幕 | 画面 | 能做什么 |
|---|---|---|
| **一 · 照片回忆** | 一排纸相框从桌面立起 | 点任意照片放大、左右翻看 |
| **二 · 生日快乐** | 三层奶油蛋糕、彩旗、礼物 | 点蜡烛把它们吹灭，548 片彩带同时炸开 |
| **三 · 远方的话** | 一封摊开的信，一张手绘纸地图 | 点地图上的三枚图钉，灯依次亮起、浮出说明纸签 |
| **四 · 眼前祝福** | 露天影院：银幕、幕布、观众、爆米花 | 点银幕放出影像（演示版为占位说明） |
| **终章 · 合书** | 所有纸片合上，封面落下 | 点封面，整本复位，从头再看一次 |

<table>
<tr>
<td><img src="docs/02-act1-photos.jpg" width="240" alt="第一幕 照片回忆"></td>
<td><img src="docs/03-act2-cake.jpg" width="240" alt="第二幕 吹蜡烛"></td>
<td><img src="docs/04-act3-map.jpg" width="240" alt="第三幕 纸地图亮灯"></td>
</tr>
<tr>
<td align="center">一 · 照片回忆</td>
<td align="center">二 · 吹灭蜡烛</td>
<td align="center">三 · 地图上的三盏灯</td>
</tr>
</table>

<table>
<tr>
<td><img src="docs/05-act4-cinema.jpg" width="240" alt="第四幕 露天影院"></td>
<td><img src="docs/06-finale.jpg" width="240" alt="终章 合书"></td>
<td><img src="docs/07-letter.jpg" width="240" alt="信件弹层"></td>
</tr>
<tr>
<td align="center">四 · 露天影院</td>
<td align="center">终章 · 合书</td>
<td align="center">信纸弹层</td>
</tr>
</table>

---

## 怎么跑起来

页面用了 ES Modules 和 importmap，**不能直接双击 `index.html`**（`file://` 下浏览器会拦掉模块脚本）。起一个静态服务器就行：

```bash
# 任选一种
python -m http.server 8080
npx serve .
```

然后打开 <http://127.0.0.1:8080>。部署到 GitHub Pages / Vercel / 任意静态托管也可以，不需要后端。

演示链接，已部署在GitHub pages :https://amelia-bu.github.io/birthday-popup-book/

完整版（真实照片、声音与影像）也部署在同一站点，但内容全部以密文存放，需要口令才能打开：

<https://amelia-bu.github.io/birthday-popup-book/real.html>

它用的是一枚很朴素的"门闩"：页面上只有口令派生的 PBKDF2 密钥和一段校验密文，`book/` 目录里全是 `.enc`，口令正确后由 Service Worker 现解现给，磁盘上永远没有明文。

## 操作

- **滚动 / 上下滑动**：镜头沿纸路往前走，每一幕的纸片依次立起来
- **拖动**：转动视角
- **点击**：照片、蛋糕、信纸、银幕、地图上的图钉、终章的封面，都能点
- **键盘**：`↑ ↓` 前进后退，`Esc` 关弹层，`← →` 翻照片

调试用的地址参数（开发时很方便）：

| 参数 | 作用 |
|---|---|
| `?p=2.0` | 直接跳到第 3 幕（0 开场 → 4.35 终章） |
| `?open=photo` / `open=letter` / `open=video` | 直接打开对应弹层 |
| `?pin=1` | 直接弹出地图第 2 枚图钉的说明 |
| `?dbg=2` | 把当前幕、立起的件数写进网页标题 |

---

## 它是怎么做的

整个项目没有一张 PNG 贴图。地面、纸张、木纹、奶油、布纹，全部是**启动时用 Canvas 2D 现画**，再作为纹理贴到几何体上。

```
index.html      版式、弹层、加载动画
scene.js        全部场景：四幕布景、开合状态机、终章、交互
harness.js      舞台骨架：渲染器、灯光、镜头、纸片开合（hinge）、地面印刷
papercraft/     纸艺工具库（2D 印刷 + 3D 折纸 + 运动/声音）
demo-art.js     演示版占位图生成器（真实项目里换成 assets/photos/）
photos.js       照片清单（编号 + 长宽比）
```

**纸片起立的原理**：每件纸都是一个 `THREE.Group`，绕自身底边旋转。`hinge()` 把 `rotation.x` 从 `-π/2`（平躺）推到 `0`（站立），配合错开的延迟就形成"一页页立起来"的波浪感。全书共 **339 件**纸片，按所在幕分组，走到哪一幕就立哪一幕。

**镜头**：不移动相机本体，而是在若干 `STOPS`（沿 z 轴的驻点）之间插值 `prog`，再指数缓动到 `want`。所以是"镜头在推"，不是"页在翻"。

**终章**：走到最后一幕，所有纸片从近到远依次放平（延迟随距离递增），银幕、支脚、侧幕、音箱先躺下再缩没，然后一本**五层书页块 + 封面**从空中落下盖住这一页，落地时笔和便签才出现。点封面会调用 `replayBook()` 把 339 件纸片全部复位。

**地图**：手绘风纸地图，蓝色海面 + 奶油陆块 + 珊瑚色虚线航线。三枚图钉是透明的拾取网格，灯是加法混合的 Sprite，按时间轴依次亮起；点过的图钉可以反复点开说明。

---

## 想换成自己的内容

1. 改 [`scene.js`](scene.js) 顶部的 `NAME` 和 `STORY`（收信人、信件正文、落款）
2. 把照片放进 `assets/photos/t/`（缩略图）和 `assets/photos/f/`（大图），更新 `photos.js` 里的 `id` 与 `aspect`
3. 删掉 `scene.js` 里对 `demo-art.js` 的引用，改回 `loadImg('./assets/photos/t/xxx.jpg')`
4. 视频放 `assets/video/wish.mp4`，音乐放 `assets/audio/bgm.mp3`（`index.html` 里的 `<audio>` 和音乐开关逻辑要一并加回来，演示版删掉了）

## 说明

- 截图里的"照片"由 `demo-art.js` 程序生成，不是真实影像
- 字体依赖系统自带的楷体 / 宋体，在 Windows 和 macOS 上观感略有差别
- 建议竖屏观看，版式是按手机竖屏排的
