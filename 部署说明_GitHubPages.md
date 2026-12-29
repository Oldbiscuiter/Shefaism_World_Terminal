# GitHub Pages 上线说明

本工程是纯静态站点，零后端、零构建，存档在本机浏览器。上传后即可通过网址在线访问。

## 一、会上传什么 / 不会上传什么

**上传（全部公开）**：`index.html`、`js/`、`css/`、`assets/`、`.nojekyll`、`README.md`、`玩法说明_管理员.md`（含明文管理员密码）、`AI_PROMPTS.md`、本说明文件。

**不会上传（`.gitignore` 已排除）**：
- `.workbuddy/` —— 工作区内部数据
- `*.zip`、`系统文件` —— 本地打包产物

> 用户已明确授权：玩法说明、管理员密码、提示词工具箱、`README.md` 里的密码/线索明文均可公开，不作遮盖。

## 二、一次性准备（已完成）

- `.nojekyll` 空文件：阻止 GitHub 用 Jekyll 处理，保证 `js/`、`assets/` 原样发布。
- 资源全部相对路径（`js/...`、`assets/...`），在 `用户名.github.io/仓库名/` 子路径下也能正常加载。
- 数据内联在 `js/` 中，`data/*.json` 只是源档案、运行时不加载，不上传也不影响运行。

## 三、上线步骤（等你发话才执行推送）

**第 1 步（本地）** — 已由助手完成：`git init` + 首次提交。

**第 2 步（建仓库）** — 你确认要推时，二选一：
- 助手用已连接的 GitHub 账号 `Oldbiscuiter` 直接建公开仓库（推荐，省事）；
- 或你在 GitHub 网页手动 `New repository` 建一个空仓库（不要勾选初始化 README）。

**第 3 步（推送）** — 你明确说"推"之后，助手执行：
```
git remote add origin https://github.com/Oldbiscuiter/Shefaism_World_Terminal.git
git branch -M main
git push -u origin main
```

**第 4 步（开 Pages）** — 仓库 `Settings → Pages → Source` 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`，保存。等待 1-2 分钟生成网址：
```
https://oldbiscuiter.github.io/Shefaism_World_Terminal/
```

**第 5 步（可选·自定义域名 + 国内加速）** — 买域名 → 托管到 Cloudflare → CNAME 指向 `oldbiscuiter.github.io` 并开代理 → 在仓库 `Settings → Pages → Custom domain` 填域名。国内访问走 Cloudflare 代理会明显更稳。

## 四、以后更新

每次改完版本，本地 `git add -A && git commit -m "5.xx 说明"`，你说"推"我再 `git push`。GitHub Pages 会自动重新发布。

## 五、语音朗读与 MP3（5.63 典籍 / 5.64 人物志）

- **在线朗读**：语音面板顶部可切换「📜 佘辉典籍」与「🏛️ 官方人物志」两个栏目。用浏览器内置语音朗读，音色随访客设备变化，支持音色库试听、全文逐句高亮、可拖动进度、上一段/下一段、语速调节。这部分零文件、纯前端。
- **离线下载**：每篇面板里有「下载 MP3」按钮，指向 GitHub Releases 附件（男声 YunxiNeural，语速 -8%）。下载后本机播放器可熄屏、后台收听。典籍用 tag `scriptures-audio`，人物志用 tag `biographies-audio`。
- **来源文件**：典籍 MP3 在 `assets/audio/scriptures/01.mp3`–`33.mp3`，人物志 MP3 在 `assets/audio/biographies/sv01.mp3`–`sv30.mp3`（本机生成，已加入 `.gitignore`，不进仓库、不撑大 Pages 站点）。

### 以后新增篇章 / 更新音频（重要：只改清单，不改代码）

播放器的篇章数据全部来自 **`assets/audio/manifest.json`**（此文件会进仓库、随网站发布）。结构：
```
{ "columns": {
    "scriptures":  { "name":"佘辉典籍",   "items":[ {key,title,file,tag,url}, ... ] },
    "biographies": { "name":"官方人物志", "items":[ {key,title,file,tag,url}, ... ] }
} }
```
- **音频发布路径**：MP3 直接放在 `assets/audio/scriptures/` 或 `assets/audio/biographies/` 随 Pages 仓库同源发布。原因：GitHub Releases 附件会静默删掉中文字符，且下载响应缺少 CORS 头，无法保留中文标题文件名；同源 + `download` 属性才能在线上/离线都保存为完整中文名。
- **新增一篇**：① 生成 MP3（音色 YunxiNeural、语速 -8%，两遍 loudnorm 到 -16 LUFS / -1 dBTP + alimiter 限幅，写 ID3 标题/专辑/演唱者），按 `序号_标题.mp3` 命名放到对应目录；② 在 manifest 对应栏目 `items` 加一行，`file` 与 `url` 均填 `assets/audio/<栏目>/<序号_标题.mp3>`。网页下拉、本地/线上下载按钮自动识别文件名，无需改 JS。
- **更新某篇音频**：重新生成该篇 MP3，覆盖同名文件并推送即可，中文文件名不变时 manifest 无需改动。
- **人物志注意**：正文取自 `js/biographies.js` 的 `window.BIOGRAPHIES`，播放器自动去掉 `=== METADATA ===` 头块。新增人物志时也要在该对象里加正文，并把标题写进 manifest。加密区 `hv` 视角不属于官方人物志，不要加入。
- **降级**：清单加载失败时，播放器自动回退到内置典籍数组，不会白屏。
- 重新生成音频需 edge-tts，响度归一化需 ffmpeg；音频随仓库推送即可，不再依赖 Releases 附件，也不需要额外上传凭证。

## 六、提醒

- 存档在本机 `localStorage`：玩家换设备/清缓存会丢档——这与你"身份存档不值钱、不值当上云"的定位一致，无需后端。
- 免费公开仓库的源码人人可见：游戏里的密钥/线索本就是让玩家在游戏内挖的，源码可见不影响单机玩法；按用户授权，明文管理员密码文件也一并公开。
