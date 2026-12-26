# 本地查看 / Local viewing

使用 Chrome 或 Edge 直接打开此目录中的 `index.html`，无需启动服务。
Open `index.html` directly in Chrome or Edge. No server is required.

图片、脚本、样式和完整视频都在此目录中。移动或分享时，请保留整个目录及其相对路径，不要只复制 HTML 文件。
Keep this entire folder when moving or sharing it, including its relative paths.

`assets/videos/` 包含 9 段完整影片，合计约 433.24 MB。首页展示静态封面，点播时才会请求影片。Fishing Frenzy 的 A1 和 A2 归入同一个作品，Tower Bloxx 包含六个章节。
`assets/videos/` contains nine full recordings totalling 433.24 MB. The home page uses static covers and loads video on demand. Fishing Frenzy includes both A1 and A2 in one case study. Tower Bloxx has six chapters.

## 内容维护 / Updating the site

- `projects.js` stores game, 3D and animation entries. `case-studies.js` contains the English and Traditional Chinese case studies.
- `common.js` lists the games with title covers in `titleGameIds`. The default grid shows those games followed by VisBIM. Expanding it reveals the remaining games, 3D scenes and animations. The hero carousel uses the `data-slide` entries in `index.html`.
- `assets/assembly.webp` is a concept illustration. `assets/ifc-viewer.webp` shows the real application.
- The site works from disk or a static host with no build command. The CV opens in a new tab using `assets/Shimin_Li_Resume_ZH.pdf` for Traditional Chinese or `assets/Shimin_Li_Resume_EN.pdf` for English.

## 视频优化 / Video optimisation

| Video | Original MB | Web MB | Web resolution |
| --- | ---: | ---: | --- |
| Alien Invasion | 176.94 | 18.27 | 1280 x 720 |
| Branching Narrative | 411.50 | 55.57 | 1280 x 720 |
| Turn-based Adventure | 630.62 | 71.87 | 1280 x 720 |
| Run & Shoot | 1001.64 | 84.09 | 540 x 1280 |
| Temple Display | 408.09 | 25.54 | 1280 x 720 |
| Base Defence | 24.82 | 24.91 | 1152 x 480 |
| Tower Bloxx | 1386.56 | 87.87 | 480 x 1120 |
| Fishing Frenzy (A2) | 725.96 | 45.04 | 548 x 1280 |
| Fishing Frenzy (A1) | 429.67 | 20.08 | 480 x 1122 |

MB uses decimal units (1 MB = 1,000,000 bytes).

五个高码率视频使用 H.264、30 fps、原比例缩放；音轨直接复制，不重新编码。基地防卫已经是低码率视频，因此仅重新封装，保留原视频画质与帧时间。所有文件均启用 MP4 faststart，方便浏览器边下载边播放。
Five high-bitrate recordings use H.264 at 30 fps with proportional scaling. Audio streams are copied without re-encoding. Base Defence was already low bitrate and was only remuxed, preserving its video and frame timing. Every MP4 uses faststart for progressive playback.

新增三段直向游戏录屏保留完整时长，按 30 fps 编码为 H.264 和 AAC。Tower Bloxx 已去除录屏两侧的黑边。原片均未修改。
The three portrait recordings use H.264 at 30 fps and re-encoded AAC audio. The black side bars were removed from Tower Bloxx. The originals are unchanged.

已检查完整解码和时长。每个网页视频均小于 100 MiB。
Full decoding and durations have been checked. Every web video is below 100 MiB.
