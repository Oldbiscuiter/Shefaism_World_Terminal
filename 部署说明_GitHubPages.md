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

## 五、典籍语音 MP3（5.63 起）

- **在线朗读**：典籍语音面板用浏览器内置语音，音色随访客设备变化，支持音色库试听、全文高亮、可拖动进度、上一段/下一段。这部分零文件、纯前端。
- **离线下载**：每篇典籍面板里有「下载 MP3」按钮，指向 GitHub Releases 的 `scriptures-audio` 发行版附件（男声 YunxiNeural，语速 -8%）。下载到本机后用系统播放器播放，可熄屏、可后台、可反复听。
- **来源文件**：MP3 源在 `assets/audio/scriptures/01.mp3`–`33.mp3`（本机生成，已加入 `.gitignore`，不进仓库、不撑大 Pages 站点）；网站端下载统一走 Releases 附件。重新生成/上传音频见下方命令。
- **重新生成音频**（需 edge-tts）：`python3 /tmp/gen_audio.py`；**重新上传 Releases**：`/tmp/upload_release.sh`（内含从会话历史读取的临时 token，用完请吊销）。

## 六、提醒

- 存档在本机 `localStorage`：玩家换设备/清缓存会丢档——这与你"身份存档不值钱、不值当上云"的定位一致，无需后端。
- 免费公开仓库的源码人人可见：游戏里的密钥/线索本就是让玩家在游戏内挖的，源码可见不影响单机玩法；按用户授权，明文管理员密码文件也一并公开。
