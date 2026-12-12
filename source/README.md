# 岚穗茶序 · 站点源码

茶品牌演示站点的 Next.js 源码（App Router）：公开页面、内容管理后台、API 路由、鉴权与 SQLite 数据层。品牌、产品与数据均为虚构，仅做演示用途。

## 本地运行

```
npm ci
npm run dev
```

打开 http://127.0.0.1:3000 。

## 管理员账号

首次启动时初始化：设置环境变量 `ADMIN_PASSWORD` 可指定初始密码；未设置时随机生成并在服务端日志中打印一次，首次登录后强制改密。仓库内不保存任何演示口令。

**默认演示账号：** 用户名 `admin`，密码为本地环境变量 `ADMIN_PASSWORD` 设置的值（未设置时见启动日志打印的随机初始密码）。

## 常用脚本

- `npm run check` — TypeScript 类型检查（tsc --noEmit）
- `npm run build` — 生产构建
- `npm run test:e2e` — 端到端验收（scripts/verify.mjs，需先启动本地服务；账号取自环境变量或上方演示账号说明）
