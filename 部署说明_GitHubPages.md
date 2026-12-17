# GitHub Pages 上线说明

本工程是纯静态站点，零后端、零构建，存档在本机浏览器。上传后即可通过网址在线访问。

## 一、会上传什么 / 不会上传什么

**上传（游戏本体）**：`index.html`、`js/`、`css/`、`assets/`、`.nojekyll`、本说明文件。

**不会上传（`.gitignore` 已排除）**：
- `玩法说明_管理员.md` —— 含明文管理员密码，绝不公开
- `.workbuddy/` —— 工作区内部数据
- `*.zip`、`系统文件` —— 本地打包产物

> 提醒：`README.md` 是项目修订日志，其中提到了若干密码/线索明文（如管理员密钥、软流层密匙）。它会随仓库公开。若你不想公开这些，推之前告诉我，我给它做一份"遮盖版"。

## 二、一次性准备（已完成）

- `.nojekyll` 空文件：阻止 GitHub 用 Jekyll 处理，保证 `js/`、`assets/` 原样发布。
- 资源全部相对路径（`js/...`、`assets/...`），在 `用户名.github.io/仓库名/` 子路径下也能正常加载。
- 数据内联在 `js/` 中，`data/*.json` 只是源档案、运行时不加载，不上传也不影响运行。

## 三、上线步骤（等你发话才执行推送）

**第 1 步（本地）** — 已由助手完成：`git init` + 首次提交。

**第 2 步（建仓库）** — 你确认要推时，二选一：
- 助手用已连接的 GitHub 账号 `davidwood4553-art` 直接建公开仓库（推荐，省事）；
- 或你在 GitHub 网页手动 `New repository` 建一个空仓库（不要勾选初始化 README）。

**第 3 步（推送）** — 你明确说"推"之后，助手执行：
```
git remote add origin https://github.com/davidwood4553-art/Shefaism_World_Terminal.git
git branch -M main
git push -u origin main
```

**第 4 步（开 Pages）** — 仓库 `Settings → Pages → Source` 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`，保存。等待 1-2 分钟生成网址：
```
https://davidwood4553-art.github.io/Shefaism_World_Terminal/
```

**第 5 步（可选·自定义域名 + 国内加速）** — 买域名 → 托管到 Cloudflare → CNAME 指向 `davidwood4553-art.github.io` 并开代理 → 在仓库 `Settings → Pages → Custom domain` 填域名。国内访问走 Cloudflare 代理会明显更稳。

## 四、以后更新

每次改完版本，本地 `git add -A && git commit -m "5.xx 说明"`，你说"推"我再 `git push`。GitHub Pages 会自动重新发布。

## 五、提醒

- 存档在本机 `localStorage`：玩家换设备/清缓存会丢档——这与你"身份存档不值钱、不值当上云"的定位一致，无需后端。
- 免费公开仓库的源码人人可见：游戏里的密钥/线索本就是让玩家在游戏内挖的，源码可见不影响单机玩法；但**明文管理员密码所在文件不会上传**。
