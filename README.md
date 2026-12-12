# Lansui Tea Atelier · 岚穗茶序

English version: [README.en.md](README.en.md)

虚构茶品牌岚穗的网站——「源于山野，归于日常」。一个品牌站点：品牌故事、产品线、日志、可下载的指南和合作联系方式，用服务端渲染的 Next.js 构建。

**在线演示**：https://tea.lazysudo.cn

![Lansui Tea Atelier](images/og.png)

## 内容

- **首页**——品牌故事、招牌产品、茶仪式、日志精选
- **关于**——起源、工艺和品牌背后的人
- **产品**——四款茶，各有独立页面（绿茶、红茶、乌龙风味冷泡、茉莉花茶），外加礼盒套装
- **日志**——品牌故事和时令笔记，可按分类筛选
- **下载**——产品指南和合作伙伴指南（PDF）
- **联系**——合作与零售咨询
- **隐私 / 条款**——常规政策页面

## 仓库内容

- `source/`——站点的 Next.js 源码（App Router 前端、管理后台、API 路由、鉴权和 SQLite 数据层）。在 `source/` 里运行 `npm install && npm run dev` 即可。管理员账号在首次启动时初始化：设置 `ADMIN_PASSWORD` 可指定初始密码，不设置则随机生成并在服务器日志里只打印一次；首次登录强制改密。没有写死的演示凭据。
- 仓库根目录是线上站点的生产构建镜像：

  - 每个公开路由的页面 HTML（`index.html`、`about/`、`products/`、`news/`、`downloads/`、`contact/`、`privacy/`、`terms/`）
  - `_next/static/`——构建出的 CSS 和 JavaScript 分块
  - `images/`——品牌的 SVG 图稿和社交分享图
  - `downloads/`——站点提供的两份 PDF 指南

构建的字体子集文件未包含在内；线上站点提供完整体验。导出使用绝对路径 `/_next/…` 引用资源，所以双击打开 `index.html` 无法正确渲染——请看在线演示，或在本地托管这个文件夹（例如 `npx serve .`）后通过 HTTP 打开。

## 技术栈

Next.js (App Router, server-rendered) · React · Noto Serif SC

## 免责声明

作品集演示项目。「Lansui Tea Atelier」是虚构品牌；全部产品、故事和数据均为演示而虚构。
