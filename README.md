# 健康指标实验室 · Health Metrics Lab

一个用 **Vue 3 + Vite** 写的纯前端健康计算站：输入身高、体重、年龄和静息心率，算出 BMI、基础代谢、每日热量消耗和五档训练心率区间，并把每次结果存在浏览器本地。

> Web 前端课程项目 · 选题：生物医学工程 / 个人健康数据可视化
> 演示地址（本地）：`http://127.0.0.1:8000`

## 0. 先看这里：三种获取方式

| 方式 | 入口 | 说明 |
| --- | --- | --- |
| 源码仓库 | <https://github.com/ming-shisan/health-metrics-lab> | 本仓库，clone 后按第 4 节运行 |
| Windows 便携版 exe | [Releases · v1.0.0](https://github.com/ming-shisan/health-metrics-lab/releases/tag/v1.0.0) | 72 MB，双击即用，不需要装 Node / Python |
| 网页版 | 本地 `python serve.py` | 见第 4.5 节 |

exe 直链：<https://github.com/ming-shisan/health-metrics-lab/releases/download/v1.0.0/HealthMetricsLab-1.0.0-portable.exe>

---

## 1. 功能一览

| 页面 | 路由 | 做什么 |
| --- | --- | --- |
| 首页 | `/#/` | 项目介绍、功能入口、最近一条记录 |
| BMI 体质指数 | `/#/bmi` | 中国成人标准分级 + WHO 对照 + 正常体重区间 + 位置刻度条 |
| 基础代谢与热量 | `/#/metabolism` | Mifflin-St Jeor 算 BMR → 活动系数得 TDEE → 减脂/维持/增肌三档 → 三大营养素克数 |
| 心率训练区间 | `/#/heart` | Karvonen 心率储备法算 Z1–Z5 区间，支持 Tanaka / 220−年龄 两种最大心率公式 |
| 我的记录 | `/#/records` | localStorage 记录列表、分类筛选、单条删除、清空、导出 JSON |
| 关于 | `/#/about` | 技术栈、公式出处、本地运行命令、免责声明 |

几个实现细节：

- **表单校验**：身高、体重、年龄、静息心率超出合理范围时输入框变红并提示，结果区不计算，避免除以零或荒谬数值。
- **响应式**：900px 以下导航折叠成汉堡菜单，860px 以下双栏变单栏。
- **路由懒加载**：除首页外每个页面都是 `import()` 动态引入，构建后自动分包。
- **无后端**：没有数据库、没有接口、没有账号，所有数据留在浏览器 localStorage（上限 200 条）。

## 2. 技术栈

- **Vue 3.5**（Composition API + `<script setup>`）
- **Vite 6**（开发服务器 + 生产构建）
- **Vue Router 4**（Hash 模式）
- **原生 CSS**（CSS 变量做设计令牌，没有引入 UI 框架，样式文件 `src/style.css`）
- **Python 3**（`http.server` 托管 dist）
- **Electron + electron-builder**（选做，打包便携版 exe）

## 3. 目录结构

```
health-metrics-lab/
├─ index.html                # 唯一的 HTML 入口
├─ vite.config.js            # base: './' 让产物可在子目录 / file:// 下运行
├─ package.json
├─ serve.py                  # 用 Python 托管 dist 的脚本
├─ 启动本地预览.bat           # 双击即可：构建 + 托管
├─ electron/
│  └─ main.cjs               # Electron 主进程，加载 dist/index.html
├─ public/
│  └─ favicon.svg
└─ src/
   ├─ main.js                # createApp + router
   ├─ App.vue                # 导航 + 路由出口 + 页脚
   ├─ style.css              # 全局样式与设计变量
   ├─ router/index.js        # 6 个路由，hash 模式
   ├─ components/
   │  ├─ AppNav.vue
   │  ├─ AppFooter.vue
   │  └─ GaugeBar.vue        # 可复用刻度条组件（props 驱动）
   ├─ composables/
   │  └─ useRecords.js       # localStorage 读写 + 增删 + 导出
   ├─ utils/
   │  ├─ health.js           # 所有计算公式（纯函数）
   │  └─ format.js           # 时间格式化、记录类型配置
   └─ views/
      ├─ HomeView.vue
      ├─ BmiView.vue
      ├─ MetabolismView.vue
      ├─ HeartView.vue
      ├─ RecordsView.vue
      └─ AboutView.vue
```

## 4. 从零跑起来（Windows）

### 4.1 安装 Node.js

1. 打开 <https://nodejs.org/zh-cn>，下载 **LTS 版本**的 Windows 安装包（`.msi`）。
2. 一路下一步安装，勾选 “Add to PATH”。
3. 装完**重新打开** PowerShell，验证：

```powershell
node -v    # 应输出 v20.x 或更高
npm -v     # 应输出 10.x 左右
```

> 小白提示：Node 是 JavaScript 运行环境，npm 是它的包管理器，装 Node 就自带 npm，不需要单独装。

### 4.2 安装依赖

```powershell
cd D:\豆包工作区\health-metrics-lab
npm install
```

国内网络慢的话先换镜像源（本项目已默认使用 npmmirror）：

```powershell
npm config set registry https://registry.npmmirror.com
```

### 4.3 开发调试（可选）

```powershell
npm run dev
```

浏览器打开 <http://localhost:5173>，改代码会自动热更新。
**注意：`npm run dev` 只是调试服务器，不是最终交付形态。**

### 4.4 生产构建

```powershell
npm run build
```

构建完成后项目根目录会多出一个 `dist/` 文件夹：

```
dist/
├─ index.html
├─ favicon.svg
└─ assets/
   ├─ index-xxxx.js      # 主包
   ├─ BmiView-xxxx.js    # 各页面分包
   └─ index-xxxx.css
```

`dist/` 就是可以直接部署到任何静态服务器的成品，**它和 `node_modules/` 一样不进 Git**。

### 4.5 用 Python 托管 dist（提交要求）

不要用开发服务器，改用 Python 标准库起一个静态服务器：

```powershell
cd D:\豆包工作区\health-metrics-lab
python serve.py
```

看到下面这段就成功了：

```
========================================================
  健康指标实验室 · 静态托管（Python http.server）
   服务目录 : D:\豆包工作区\health-metrics-lab\dist
   访问地址 : http://127.0.0.1:8000
   停止服务 : Ctrl + C
========================================================
```

浏览器访问 <http://127.0.0.1:8000> 即可。停止服务按 `Ctrl + C`。

也可以直接用一条命令（不依赖 `serve.py`）：

```powershell
cd dist
python -m http.server 8000
```

`serve.py` 相比裸 `http.server` 多做三件事：

1. 自动定位到 `dist` 目录，不用先 `cd`；
2. 找不到的路径回退到 `index.html`（SPA 兜底），子页面刷新不会 404；
3. 端口被占用时自动往后找（8000 → 8001 → …）。

> 也提供了 `启动本地预览.bat`，双击它会先检查 `dist`（没有就自动构建）再启动服务，适合演示时用。

## 5. 推到 GitHub（源码不含 node_modules）

### 5.1 .gitignore 里忽略了什么

```
node_modules/    # 依赖库，几百 MB，用 npm install 就能还原
dist/            # 构建产物，用 npm run build 就能重新生成
release/         # Electron 打包产物
.env             # 密钥
*.log
```

**为什么不提交 node_modules？**
一是体积巨大（本项目 440 个包约 200MB+），二是里面有平台相关的二进制文件，别人在 Mac 上 `npm install` 会报错。仓库里只要保留 `package.json` 和 `package-lock.json`，别人 clone 下来执行 `npm install` 就能得到一模一样的依赖树。

### 5.2 第一次提交

```powershell
cd D:\豆包工作区\health-metrics-lab

git init
git add .
git status            # 确认列表里没有 node_modules、dist
git commit -m "feat: 健康指标实验室 - Vue3 + Vite 健康计算站"
```

如果 `git status` 里仍然出现 `node_modules`，说明 `.gitignore` 没生效，检查：

```powershell
git check-ignore -v node_modules   # 应输出 .gitignore:2:node_modules/
```

（已经误提交过的话：`git rm -r --cached node_modules` 再提交一次。）

### 5.3 关联远程仓库并推送

先在 GitHub 网页端新建一个**空仓库**（不要勾选 README / .gitignore，避免冲突），然后：

```powershell
git branch -M main
git remote add origin https://github.com/<你的用户名>/health-metrics-lab.git
git push -u origin main
```

第一次 push 会弹出浏览器让你登录 GitHub 授权，授权一次以后就记住了。
也可以直接用 **GitHub Desktop**：Add local repository → 选这个文件夹 → Publish repository（记得取消勾选 “Keep this code private” 如果要公开）。

### 5.4 可选：用 GitHub Pages 上线

仓库 Settings → Pages → Source 选 **GitHub Actions**，新建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
    steps:
      - uses: actions/deploy-pages@v4
```

因为 `vite.config.js` 里设了 `base: './'`，部署在 `https://<用户名>.github.io/health-metrics-lab/` 这种子路径下也能正常加载资源；配合 hash 路由，刷新子页面也不会 404。

## 6. 选做：打包成 Windows 便携版 exe

项目已内置 Electron 配置（`electron/main.cjs` + `package.json` 里的 `build` 字段）：

```powershell
# 1. 安装 Electron 相关依赖（如果之前跳过了二进制下载）
npm install --save-dev electron electron-builder

# 2. 打包便携版 exe
npm run electron:build
```

产物在 `release/HealthMetricsLab-1.0.0-portable.exe`（约 72 MB），双击即用，不需要安装。

打包好的这个 exe 已经上传到仓库的 [Release v1.0.0](https://github.com/ming-shisan/health-metrics-lab/releases/tag/v1.0.0) 作为附件（`release/` 目录本身被 `.gitignore` 忽略，不进代码历史，避免仓库臃肿）。

打包时的两个坑（本项目已处理）：

1. **`Cannot create symbolic link`**：electron-builder 解压 `winCodeSign` 时要把 macOS 的 `.dylib` 软链接建到 Windows 上，普通用户没权限就会报错。
   解决：`package.json` 里设置 `"win": { "signAndEditExecutable": false }`，跳过签名与图标改写（代价是 exe 用 Electron 默认图标）。
2. **Windows 智能应用控制（Smart App Control）拦截**：未签名的自建 exe 首次运行可能被提示「应用程序控制策略已阻止此文件」。
   解决：设置 → 隐私和安全性 → Windows 安全中心 → 应用和浏览器控制 → 智能应用控制，把它关掉；或右键 exe → 属性 → 勾选「解除锁定」。签名需要代码签名证书，课程项目不必。

国内网络建议打包前先设置镜像，否则会卡在下载 Electron：

```powershell
$env:ELECTRON_MIRROR = "https://npmmirror.com/mirrors/electron/"
$env:ELECTRON_BUILDER_BINARIES_MIRROR = "https://npmmirror.com/mirrors/electron-builder-binaries/"
```

开发时想在 Electron 窗口里调页面：

```powershell
# 终端 A
npm run dev
# 终端 B
$env:ELECTRON_DEV=1; npx electron .
```

## 7. 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| `npm : 无法将“npm”项识别为 cmdlet…` | Node 没装好或没加进 PATH，重装 Node 后**重开**终端 |
| `npm install` 卡在 `sill idealTree` | 网络问题，`npm config set registry https://registry.npmmirror.com` |
| 访问 `http://127.0.0.1:8000` 显示目录列表 | 在项目根目录启动，或先 `cd dist` 再 `python -m http.server` |
| 端口被占用 `OSError: [WinError 10048]` | `serve.py` 会自动换端口；或手动 `python serve.py 8081` |
| 页面白屏、控制台报 `Failed to load module script` | 直接用 `file://` 双击打开了 `dist/index.html` 的旧版本，请用 `serve.py` 通过 http 访问 |
| 刷新子页面 404 | 用了 history 路由 + 裸 `http.server`。本项目使用 hash 路由 + SPA 兜底，正常不会出现 |
| `git push` 提示 `Authentication failed` | 用 GitHub Desktop 登录一次，或用 Personal Access Token 作为密码 |
| 推上去发现带了 node_modules | `git rm -r --cached node_modules` → commit → push |

## 8. 公式与数据来源

| 指标 | 公式 | 出处 |
| --- | --- | --- |
| BMI | 体重(kg) ÷ 身高(m)² | 《中国成人超重和肥胖症预防控制指南》分级：18.5 / 24 / 28 |
| BMR | 10W + 6.25H − 5A + (男 +5 / 女 −161) | Mifflin & St Jeor, 1990 |
| TDEE | BMR × 活动系数（1.2 / 1.375 / 1.55 / 1.725 / 1.9） | 通用运动营养估算 |
| 最大心率 | 208 − 0.7 × 年龄 | Tanaka et al., 2001 |
| 目标心率 | 静息心率 + 强度% ×（最大心率 − 静息心率） | Karvonen 心率储备法 |
| 营养素热量 | 蛋白质 4 kcal/g、碳水 4 kcal/g、脂肪 9 kcal/g | 通用换算 |

> **免责声明**：本项目为课程作业，所有结果基于人群平均公式估算，不构成医疗诊断、治疗或营养处方建议。身体指标异常请及时就医。

## 9. 许可

MIT License，随便用，注明出处即可。
