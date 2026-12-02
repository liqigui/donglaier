# Donglaier Intelligent Technology — 国际站代码说明与部署指南

本项目为 **深圳市东莱尔智能科技有限公司** 的全栈国际化展示与产品选型平台，采用 **React + TypeScript + Tailwind CSS v4** 构建前端，**Express + SQLite (`better-sqlite3`)** 构建后端，并内置原站爬虫与本地资源同步引擎，支持 **English / 中文 / Deutsch / 日本語** 四语切换、RFQ 客户询盘和轻量管理后台。

---

## 一、核心目录与代码结构说明

### 1. 服务端与数据层
- **`server.ts`**：Express 主入口与全栈服务。
  - 托管本地静态资源（`/uploads` 映射本地下载与上传的图片及 PDF 附件，`/src/assets` 映射高清工程摄影素材）。
  - 提供公开接口：站点基础配置与统计（`GET /api/site`）、多维条件筛选与分页产品列表（`GET /api/products`）、产品规格详情（`GET /api/products/:slug`）、行业方案（`GET /api/industries`）、新闻动态（`GET /api/news`）、附件检索与安全下载（`GET /api/attachments`、`GET /api/attachments/:id/download`）以及 RFQ 询盘提交（`POST /api/rfq`）。
  - 提供管理后台认证与保护接口：基于 `scrypt` 加盐哈希与 HMAC-SHA256 `Bearer Token` 验证（`ADMIN_PASSCODE` 环境变量优先；未配置时支持首登初始化认领），涵盖 RFQ 状态更新、产品/新闻增删改、本地图片/PDF 上传（`multer`）及增量爬虫同步触发。
  - 开发环境挂载 Vite 中间件热服务，生产环境直接托管 `dist/` 编译产物。
- **`server/db.ts`**：SQLite 连接与表结构初始化（存储于 `data/donglaier.db`，开启 WAL 模式与外键约束）。
  - 核心数据表：`categories`（产品分类）、`products`（产品型号、四语简介、特性与工程参数 JSON）、`attachments`（本地化附件路径与产品关联）、`industries`（行业应用）、`news`（新闻动态）、`partners`（合作伙伴 Logo）、`site_settings`（品牌/联系/实力指标）、`rfq_inquiries`（客户询盘）、`admin_credentials`（后台管理员密码哈希）。
- **`server/crawler.ts`**：原站数据抓取与本地化同步引擎（`runCrawlSync`）。
  - 仅允许访问白名单域名（`donglaier.geekeyx.com` 与 `de.suncio.com`），解析 Nuxt SSR 结构化数据（`__NUXT_DATA__`）。
  - 自动抓取分类、全部分页产品详情、技术参数表、CE 认证/PDF 附件、8 大行业应用、新闻及合作伙伴 Logo，并按路径安全边界校验下载至 `uploads/images/` 与 `uploads/files/`，数据库只保存本地相对路径。
- **`server/translator.ts`**：工业自动化专业术语四语映射与翻译模块（`en` / `zh` / `de` / `ja`），在入库阶段完成总线协议、I/O 规格、参数名及行业方案的精准本地化。

### 2. 前端应用层（`src/`）
- **`src/App.tsx`**：客户端哈希路由调度中心，管理全局语言状态、站点数据加载、页面路由切换及全局 RFQ 询盘抽屉状态。
- **`src/i18n/translations.ts`**：四语 UI 词典与数据库多语字段读取工具（`pickField`）。
- **`src/types.ts`**：前后端共享数据结构 TypeScript 类型定义。
- **`src/components/`**：
  - `Layout.tsx`：三区单行规范顶栏（保留原站 Logo + 英文全称、5 个主导航链接、1 个主要 CTA）、顶部多语言/资料/后台工具条与工程风格页脚。
  - `RfqDrawer.tsx`：全局滑出式 RFQ 询盘表单，支持从任意产品页自动带入产品型号并生成询盘编号。
  - `MediaBox.tsx`：防裂图媒体容器，加载失败时自动展示工业线框占位图。
- **`src/pages/`**：
  - `HomePage.tsx`：精密工业风首页（首屏展示与 4 项关键规模指标、总线信号与电气联接双体系 Bento 网格、核心模块精选、暗色行业应用矩阵、制造与研发实验室背书、合作伙伴及新闻动态）。
  - `ProductsPage.tsx` & `ProductDetailPage.tsx`：支持按体系、分类、总线协议（EtherCAT / PROFINET / IO-Link 等）、防护等级（IP20 / IP67）及关键字筛选的选型中心与工程规格详情页。
  - `IndustriesPage.tsx`、`AboutPage.tsx`、`NewsPage.tsx`、`DownloadsPage.tsx`、`ContactPage.tsx`：行业解决方案、公司与研发实力、新闻阅读、本地资料下载中心及完整询盘台。
  - `AdminPage.tsx`：轻量级管理后台（首次管理员密码认领或登录、RFQ 询盘管理、产品与新闻增删、本地文件上传与一键触发原站爬虫同步）。

---

## 二、服务器部署指南

### 方式一：Docker Compose 一键部署（推荐）

1. 将整个项目目录（建议连同已抓取的 `data/` 和 `uploads/` 目录一起）上传至具备 Docker 的 Linux 服务器。
2. 在项目根目录创建 `.env` 文件设置后台管理密码与会话密钥：
   ```env
   ADMIN_PASSCODE=请替换为强密码
   SESSION_SECRET=请替换为随机长字符串
   ```
3. 启动容器：
   ```bash
   docker compose up -d --build
   ```
4. 服务将监听 `127.0.0.1:3000`，数据持久化保存在宿主机的 `./data` 和 `./uploads` 目录中。配合 `deploy/nginx.conf.example` 配置您的域名与 HTTPS 证书即可对外提供服务。

### 方式二：Node.js + PM2 直接部署

环境要求：**Node.js >= 20.19**（推荐 Node 22 LTS）。

```bash
# 1. 安装依赖并构建前端
npm install
npm run build

# 2. 配置环境变量并启动生产服务
export NODE_ENV=production
export PORT=3000
export ADMIN_PASSCODE="请替换为强密码"

# 使用 PM2 后台守护运行
pm2 start "node server.ts" --name donglaier-intl
pm2 save
```

> 提示：如果首次部署时服务器上的 `data/donglaier.db` 为空，服务启动后会自动在后台执行一次全量抓取；若已将本地抓取好的 `data/` 与 `uploads/` 一同上传，则会直接秒级加载全部数据。
