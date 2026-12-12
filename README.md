# Pogo 个人主页 (`pogo.gay`)

一个零框架依赖、采用 **iOS 悬浮磨砂玻璃（Glassmorphism）** 风格的静态个人主页与高三/高考成绩复盘博客，托管于 GitHub Pages（`tf-pogo/tf-pogo.github.io`）。

## ✨ 项目特色

- **iOS 悬浮玻璃视觉**：柔和极光动态背景（支持 `prefers-reduced-motion` 自动降级）+ `backdrop-filter` 磨砂玻璃卡片，桌面端双栏固定侧边栏、移动端单栏自适应布局。
- **无闪烁深色模式**：`<head>` 内联防闪脚本在首屏渲染前同步 `html.dark`；点击头像支持基于 View Transitions API 的圆形扩散切换动效，并持久化到 `localStorage`。
- **零外链图标与轻量资源**：内联 SVG Sprite（`assets/sprite.svg`），不依赖外部图标 CDN；头像与封面使用 WebP 压缩（头像仅 4.3 KB），配有独立 `favicon.ico` 与 PWA 图标集。
- **可交互成绩轨迹弹窗**：`scripts/db.js` 维护历次考试各科成绩，点击文章表格中的学科按钮可弹出历史轨迹与涨跌趋势，完整支持 `Esc` 关闭、遮罩点击关闭与 `Tab` 键盘焦点循环。
- **零依赖构建与发布自检**：纯 Node.js（原生 ESM，无 `node_modules`）完成全站元信息注入、归档/标签/RSS/Sitemap 生成、发布前死链体检，以及基于 GitHub REST API 的增量推送。

## 📁 目录结构

```text
.
├── index.html                  # 首页（文章列表区间由构建脚本自动更新）
├── 404.html                    # 自定义 404 页面
├── archives/                   # 文章归档页（构建生成）
├── tags/                       # 标签分类页（构建生成）
├── post/
│   ├── about/                  # 关于页（pogo:kind="page"，不计入文章列表）
│   ├── gao-kao/                # 高考成绩复盘
│   ├── wu-yue-mo-kao/          # 五月模考复盘
│   ├── cheng-du-san-zhen/      # 成都三诊复盘
│   ├── mian-yang-er-zhen/      # 绵阳二诊复盘
│   └── gao-san-san-zhen/       # 德阳三诊复盘
├── styles/
│   └── main.css                # 全站设计令牌、玻璃态样式、深色主题与响应式规则
├── scripts/
│   ├── theme.js                # 主题切换与 View Transitions 圆形过渡动画
│   ├── db.js                   # 全站成绩数据库与学科轨迹弹窗逻辑
│   └── posts.js                # 构建生成的文章索引数据（window.articleList）
├── assets/
│   └── sprite.svg              # 内联 SVG 图标雪碧图
├── images/                     # 头像、PWA 图标与 OG 分享封面图
├── tools/
│   ├── build.mjs               # 零依赖静态构建脚本
│   ├── check.mjs               # 发布前 SEO / 死链 / 无障碍自检脚本
│   ├── push-api.mjs            # 通过 GitHub REST API 增量推送的部署脚本
│   └── templates/              # HTML / Atom / Sitemap 模板片段
├── atom.xml                    # Atom RSS 订阅源（构建生成）
├── sitemap.xml                 # 站点地图（构建生成）
├── robots.txt                  # 爬虫协议（构建生成）
├── site.webmanifest            # PWA 清单文件（构建生成）
├── CNAME                       # GitHub Pages 自定义域名（pogo.gay）
└── .nojekyll                   # 禁用 GitHub Pages 默认 Jekyll 处理
```

## 🚀 本地预览

站点内资源统一采用根路径（如 `/styles/main.css`），需通过本地 HTTP 服务器访问（避免直接双击打开 HTML 导致路径失效）：

```bash
# 方式一：Node.js
npx serve .

# 方式二：Python 3
python -m http.server 8000
```

启动后在浏览器访问 `http://localhost:8000`（或 `npx serve` 输出的地址）。

## ✍️ 新增文章与构建流程

### 1. 新建文章页面

在 `post/<slug>/index.html` 创建页面，并在 `<head>` 中声明文章元数据：

```html
<meta name="description" content="文章一句话摘要（建议 10 字以上）" />
<title>文章标题 - Pogo个人主页</title>
<meta name="pogo:kind" content="post">
<meta name="pogo:date" content="2026-06-08">
<meta name="pogo:tags" content="成绩复盘,高考,数据分析">
```

> 若页面属于独立非博文页面（如「关于」），设置 `<meta name="pogo:kind" content="page">` 即可排除在首页文章流、归档与 RSS 之外。
> 若需临时隐藏某篇文章（保留源文件但不展示在首页、归档、标签、RSS 与 Sitemap 中），添加 `<meta name="pogo:hidden" content="true">` 及 `<meta name="robots" content="noindex, nofollow">` 后重新构建即可。
> 如需更新学科历史成绩曲线，请同步修改 `scripts/db.js` 中的 `scoreDB`。

### 2. 运行构建

需要 Node.js 18+（零第三方依赖）：

```bash
node tools/build.mjs
```

构建脚本会自动完成以下工作：

1. 扫描 `post/*/index.html` 的 `pogo:*` 元信息并按日期倒序排列；
2. 向全站页面注入 `canonical`、Open Graph、Twitter Card、JSON-LD、`theme-color` 及防闪烁深色主题脚本；
3. 向页面注入内联 SVG Sprite，自动补全外链 `rel="noopener noreferrer"`；
4. 重新生成首页文章列表（`<!--posts:start-->` 区间）、`archives/`、`tags/`、`sitemap.xml`、`atom.xml`、`robots.txt`、`site.webmanifest` 与 `scripts/posts.js`。

### 3. 发布前自检

```bash
node tools/check.mjs
```

自动校验全站 HTML 的 `<title>`、`description`、`canonical`、OG/Twitter/JSON-LD 元信息、绝对资源路径、占位符残留、外链 `rel="noopener"`、图片 `alt` 与尺寸属性、站内死链、`<h1>` 唯一性及站点级必备文件。

## 📦 部署发布

### 方式一：常规 Git 推送

```bash
node tools/build.mjs
node tools/check.mjs
git add .
git commit -m "update: 更新站点内容"
git push origin main
```

### 方式二：通过 GitHub REST API 推送

适用于本地直连 `github.com:443` 受限、但 `api.github.com` 可达的环境：

```bash
# 预览差异（不实际上传）
node tools/push-api.mjs --dry

# 使用具有 Contents: Read and write 权限的 Token 推送
GITHUB_TOKEN=ghp_你的token node tools/push-api.mjs
```

推送至 `main` 分支后，GitHub Pages 通常会在 1～2 分钟内自动更新线上站点 `https://pogo.gay/`。

## 📄 License

© 2026 Pogo. All rights reserved.
