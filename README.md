## 深夜氛围、细密松针与双手烟花（2026-12-04）

- 背景换成深蓝雪夜，保留教堂暖色窗灯与雪地细节；降低泛光，突出树灯和细粒子。
- 原有粒子引擎保留。绿色方块缩为原尺寸约四分之一，装饰球与灯带光点也缩小；聚拢时叠加细密松针枝叶，散开时枝叶淡出。
- 补上树干和覆盖枝叶投影范围的柔和落地阴影。枝叶底端保持在雪地高度以上。
- 单手 ✌ 仍然触发樱花；双手同时 ✌ 保持约 0.45 秒触发三组烟花，约 4 秒后结束，握拳可提前收回。先触发樱花后再补上另一只手，也能切到烟花。现有排版与四张引导卡不变。
- 松针与雪夜素材由内置 image_gen 制作，提示见 [素材说明](assets/evergreen-night-assets.md)。手机使用较少的枝叶片和烟花光点；实体手机识别和录屏性能仍需真机试拍。

## 明亮雪夜教堂与樱花彩蛋（2026-12-04）

- 背景改为参考哈尔滨圣索菲亚大教堂建筑制作的明亮雪夜图。它是生成的氛围画面，不是现场实拍。直接渲染在 WebGL 中，随窗口裁切并包含在录制成片中。
- 绿色树身为主，红色、金黄色、银色和白色装饰点缀。保留现有页面排版、四张手势引导卡和所有原有交互。
- 单手剪刀手 ✌：食指、中指伸直分开，无名指、小指收拢，保持约 0.45 秒。粉白樱花从树身渐渐绽开，花瓣飘落，3 秒后回到树形；握拳可以提前收回。持续保持剪刀手不会重复播放，收手后可再次触发。
- 手机使用 24 朵花和 36 片花瓣；电脑使用 36 朵花和 64 片花瓣，复用花朵纹理。
- [背景生成提示与素材署名](assets/sophia-snow-night.prompt.md)：建筑参考照片摄影 江上清风1961，CC BY 3.0；调整了天气、光线、机位与前景。

## 蓝粉银白配色更新（2026-12-04）

树身改为银白与冰蓝，粉色装饰和侧光点缀；常驻灯带、星星、下拉流光及雪花统一冷色光晕。爱心使用淡金到蜜桃粉、玫粉的渐变，与树身形成冷暖区别。标题与引导改为浅蓝银白；保留自定义文字颜色，旧默认金色自动更新。手势、粒子数量与动画时长不变。

## 短视频手势版（2026-12-04）

保留原有粒子系统、照片、音乐与 1080p 录制；不新增按钮。以下规则替代旧版“摊手全部散开”。

- 开场是零散漂浮星光。握拳保持约 0.35 秒，聚成完整圣诞树并点亮树顶星星。
- 摊开手掌静止约 0.45 秒，树形保留，粒子与灯带轻轻外浮。
- 面向镜头快速横向挥动摊开的手掌，充分横移约一个掌宽，完全散开；停住后不会马上自动收回。
- 双手在脸前或胸前组成大爱心：两食指弯成上方圆弧、指尖相接，两拇指在下方相接。保持约 0.65 秒，星光聚成树，中央红金爱心呼吸发光 2.5 秒后回到树形等待。明确握拳可提前收拢，其余手势不会打断定格。
- 暖金流动灯带在散开时碎成独立光点；低透明度雪花始终飘落。手机默认 500 个装饰、450 个星尘、90 片雪花，识别频率上限 10Hz。
- 画面、录制和摄像头预览都显示双手线稿。原有捏合抓照片、食指轻点亮星、下拉短流光与触摸操作保留。
- 手机需要在手机浏览器上传照片；照片不会从电脑自动同步。

验证：36 项 Node 测试；桌面及手机尺寸的模拟手部坐标流程、照片轮换和触摸回归；1080p 成片解码并检出音轨。浏览器模拟不能替代实体手机的摄像头识别与录屏性能测试。

# Grand Luxury Tree v17.6.5 · 飞书文档代码抓取与运行记录

- 仓库：https://github.com/Hwescon/christmas-tree-v17.6
- 在线直接玩（GitHub Pages，需允许摄像头 + 能访问 jsdelivr）：https://hwescon.github.io/christmas-tree-v17.6/

来源：https://my.feishu.cn/wiki/XJlawBeOOiBFStk7yAfcYYcXngk
文档标题：**12.13号圣诞树代码🎄V17.6版本**
文档 token：`TFkzdvKKxowu8cxJUWBcsEranVf`（wiki 空间 `7551390496917176348`）

## 怎么拿到的

1. 该文档对匿名访客开放（`isPermitted: true`），但正文不在 SSR 首屏里，需要执行页面 JS 才会渲染。
2. 正文实际藏在页面里的 `window.DATA = Object.assign({}, window.DATA, { clientVars: Object({...}) })` 中：
   `clientVars.data.block_map`（59 个块）+ `block_sequence`（块顺序）。
3. 按 `block_sequence` 顺序、用 `data.text.initialAttributedTexts.text` 拼回每个块的纯文本，
   唯一的 `type: "code"` 块（id `J2Ixd8Y0MouQQexUf8Vc8rMLnrd`，47593 字符）就是完整代码。
4. 文档其余部分（源提示词 / 功能介绍 / Win-Mac 运行流程 / 已知问题）见 `full_doc.txt`。

## 修复了 5 处被飞书吞掉的换行

飞书文本导出会把「行注释 `// ...` 结尾的那一行」的下一个换行吃掉，导致注释把下一行代码一起注释掉，
其中 `// Clean Database Name` 后面的 `const DB_NAME` 被打包进注释，直接导致整段 module 脚本语法错误（白屏/一直转圈）。

| 位置 | 修前 | 修后 |
| --- | --- | --- |
| DB 初始化 | `// Clean Database Nameconst DB_NAME = ...` | 拆成两行 |
| setupEvents | `// ==== V17.6.5: UI + Keyboard ====window.setupEvents = function() {` | 拆成两行 |
| 键盘控制 | `// --- Keyboard Controls ---window.addEventListener('keydown', ...)` | 拆成两行 |
| 键盘交互 | `// 键盘交互window.addEventListener('keydown', ...)` | 拆成两行 |
| 旋转逻辑 | `// Updated Rotation Logicif(manualRotateState.x!==0 ...)` | 拆成两行 |

修复后 `node --check` 通过（0 error），页面正常进入渲染。

## 怎么跑

```powershell
# 任意静态服务器都行，必须走 http（MediaPipe 取摄像头需要安全上下文，file:// 不给摄像头）
cd christmas_tree
python -m http.server 8123 --bind 127.0.0.1
# 浏览器打开
start http://127.0.0.1:8123/index.html
```

- 依赖外网：three@0.160（jsdelivr）、@mediapipe/tasks-vision@0.10.3（jsdelivr + googleapis 模型）、Google Fonts。
- 手势需要摄像头权限（距离 20–30cm、手倾斜约 45°、光线充足）。
- 键盘：`空格` 聚合 / `Z` 散开 / `X` 抓照片 / 方向键旋转；鼠标拖标题、滑块调密度与雪花。

## 照片色彩修复（v17.6.5-c）

**症状**：上传的照片人脸发白、白衣服糊成一片、整体发灰发粉（原版把照片和整个画面一起过了 bloom + Reinhard）。

**原因**：照片用 `MeshBasicMaterial` 但 `toneMapped` 默认 true，会吃 `ReinhardToneMapping + exposure 2.2`；
再加上 bloom 阈值只有 0.7，照片里的亮部直接进泛光，双重推爆高光。

**改法**：

1. 解码统一走 sRGB 画布：`<img>` → 2D canvas（`colorSpace:'srgb'`，最长边缩到 1024）→ `CanvasTexture`；
   P3 / 带 ICC / 超大图先规整成 sRGB 像素再进 WebGL，避免不同来源图片偏色。
2. 照片材质 `toneMapped = false`，色调映射不再作用于照片。
3. 照片线性增益 0.85（`pm.color.setRGB(0.85,0.85,0.85)`），峰值压到 bloom 阈值以下。
4. bloom 阈值 0.7 → 0.86、强度 0.45 → 0.55：只有金饰高光继续发光，照片不再被泛光糊掉。
5. 纹理 8x 各向异性 + mipmap，斜视也清晰。

**效果**（同一张 2048×2048 照片、聚焦态）：高光裁切像素 13.9% → 0.9%，
对比图见 `shots/photo_color_before.png` / `shots/photo_color_after.png`，场景内效果 `shots/photo_in_scene_after.png`。

## 手机端改造（v17.6.5-m）

同一个 `index.html`，桌面/手机自适应，**手机上直接开网址就能用**：

- **判定**：`(max-width: 760px)` 或 `(hover: none) and (pointer: coarse)`，外加移动端 UA 兜底 → 手机横屏也算移动端。
- **触控**：单指在画面上拖动 = 旋转（直接推 `STATE.rotation`），双指捏合 = 拉近拉远（`camera.position.z` 26–88）；
  方向键、标题拖动全部改用 Pointer Events，触摸/鼠标同一套代码。
- **布局**：左侧长面板改成底部抽屉（`58dvh`，可滚动，收起时 `translateY` 移出屏幕）；
  底部新增 5 键工具条：`聚合 / 散开 / 抓图 / 镜头 / 设置`；摄像头预览缩到 96×72 放左上角；
  按钮/滑杆提升到 38–44px 触摸目标，输入框 16px 防 iOS 聚焦缩放；适配 `env(safe-area-inset-*)` 刘海与小白条。
- **性能**：粒子 1500→700、星尘 2500→1000、雪花 1500→600；`devicePixelRatio` 封顶 1.6、关掉 MSAA、
  bloom 减弱；`dt` 限幅 0.05（顺带修掉了低帧率下粒子指数飞散的问题）。
- **AI 与摄像头**：`facingMode:'user'` + 640×480 约束；MediaPipe 先试 GPU，失败自动回落 CPU；
  检测帧率在手机上限到约 14fps。
- **iOS**：全屏 API 缺失时降级为“隐藏界面”；首次触摸解锁音频；禁用双击缩放与页面回弹。

手机端操作：`聚合 / 散开 / 抓图` 点底部按钮，`设置` 拉出抽屉（祝福语、字体、粒子、音乐、照片都在里面），
`镜头` 收起/显示摄像头小窗；手势仍可用（张开手掌=散开、握拳=聚合、捏合=抓照片）。

## 已知坑（实测）

- 软件渲染（headless SwiftShader）下帧间隔 dt 会到 0.3s 以上，`position.lerp(target, 4*dt)` 的系数 >1，
  粒子会指数级飞散、树看不见。现已统一 `dt = Math.min(clock.getDelta(), 0.05)`，软件渲染也不会再炸。
- 首次加载依赖 CDN，网络差会一直停在 `SYSTEM INITIALIZING`；手机上建议 Wi-Fi。
- 手机端为性能考虑默认只生成 700 个装饰，想要更密可在“粒子控制”里把「装饰密度」拉到 1600。

## 文件

- `index.html` —— 修好换行 + 手机适配的完整单文件应用（桌面/手机同一份）
- `raw_text_from_feishu.txt` —— 从飞书块里原样拼出的代码文本（未修复换行，留档）
- `full_doc.txt` —— 整篇文档的纯文本（含源提示词与排障说明）
- `shots/tree_mode2.png` / `shots/scatter_mode.png` —— 桌面：聚合态 / 散开态
- `shots/mobile_portrait.png` —— 手机竖屏（iPhone 尺寸模拟）
- `shots/mobile_landscape.png` —— 手机横屏
- `shots/tablet_portrait.png` —— 平板竖屏
- `shots/mobile_sheet.png` —— 手机端设置抽屉展开
- `shots/mobile_focus.png` —— 手机端散开态
- `shots/mobile_live_pages.png` —— 手机直接访问 GitHub Pages 线上版


## 手势引导与录制版（2026-11-30）

- 手势按掌宽归一化，并稳定保持 180ms 才触发，避免远近变化与瞬时抖动误切换。
- 张开五指散开；握拳成树；拇指食指捏合、其余手指伸开时，首次优先抓取离捏合位置最近的可见照片；退回后依次展示下一张，全部展示后循环，避免连续抓到同一张。照片位于竖屏画面外时也可拉回。张开归还，握拳聚合。
- 下方三张动态线稿示范；右侧实时手部骨架；相机小窗也叠加骨架。相机许可和模型加载仍需要网络与用户授权。
- 点击「播放圣诞音乐」播放内置铃铛器乐，也可沿用上传音乐。内置曲为传统《We Wish You a Merry Christmas》的自制合成编配，由 tools/make-music.py 生成，不是商业歌手录音。
- 点击「开始录制」，3 秒准备后录制；再次点击停止，弹出回放与下载。横屏输出 1920×1080，竖屏 1080×1920，按浏览器支持导出 MP4 或 WebM。视频包含场景、标题、示范线稿、实时骨架和音乐，不录摄像头原始画面及麦克风。
- 录制会提高渲染分辨率；目标采集 30fps，实际流畅度取决于设备性能。录制中切换后台会停止并生成当前片段，避免录到长时间静止画面。
- 运行：在此目录执行 `python3 -m http.server 8123 --bind 127.0.0.1`，打开 http://127.0.0.1:8123/。保留 index.html、gestures.js、interaction.js、interaction.css、assets/christmas-bells.wav 的相对位置。
- 回归检查：`node --test tests/gestures.test.cjs`；浏览器检查需安装 Playwright，运行 `node tests/browser.cjs`。

### 食指星星魔法

初始隐藏树顶五角星。只伸出食指，向下小幅轻点即可立即点亮星星，也可直接轻触场景画面；随后把手抬回起点，只伸食指，在画面中向下拉约半个手掌的距离，触发从树顶沿树身向下的一周金色螺旋流光；不再使用画圈识别。手机还可轻触画面点亮星星，再单指向下滑动启动光带。五角星保持朝向镜头，祝福文字位于星星上方；这两个手势也有动态线稿，并进入录制画面。光效使用柔和粒子与跟随短尾迹，约 1.4 秒绕到树底，末端发散约 0.24 秒后迅速消失，不留下固定光带。播放时底部引导暂时让开，结束后恢复；实时手部线稿保留。原有背景音乐保持不变。

检查：`node --test tests/gestures.test.cjs tests/star-gestures.test.cjs`；安装 Playwright 后可运行 `node tests/star-browser.cjs` 检查完整交互。

照片抓取只使用上传且成功加载的图片，移除默认示例卡；相框正反两面均显示照片。

照片保存在当前设备、当前浏览器的 IndexedDB 中，不会自动从电脑同步到手机。手机需单独上传；空照片库会提示上传。照片聚焦位置跟随当前镜头距离，缩放后也保持在镜头前方。手机触控回归检查：`node tests/mobile-interaction.cjs`（需要 Playwright）。

照片轮换检查：`node --test tests/photo-cycle.test.cjs`，覆盖两张交替、三张循环、删除后继续和单张重复展示。
