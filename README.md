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
- **`server/db.ts`**：SQLite 连接与表结构初始化（存储于 `data/donglaier.db`，启用 `DELETE` 日志模式、`busy_timeout = 5000` 与外键约束）。
  - 核心数据表：`categories`（产品分类）、`products`（产品型号、四语简介、特性与工程参数 JSON）、`attachments`（本地化附件路径与产品关联）、`industries`（行业应用）、`news`（新闻动态）、`partners`（合作伙伴 Logo）、`site_settings`（品牌/联系/实力指标）、`rfq_inquiries`（客户询盘）、`admin_credentials`（后台管理员密码哈希）。
- **`server/seed.ts` & `server/seed-data.json`**：随源码纳入 GitHub 仓库的纯文本 JSON 数据种子机制。
  - `server/seed-data.json` 完整保存了 **98 款产品、13 个分类、8 大行业、6 篇新闻、20 家合作客户及 154 份附件记录**（含完整的英/中/德/日四语译文）。
  - 在管理员后台新增、修改或删除产品/新闻，或执行全量爬虫同步后，系统会自动更新 `server/seed-data.json`；在全新服务器上从 GitHub 拉取代码启动时，如果本地 SQLite 为空，会自动将 `server/seed-data.json` 秒级导入数据库。
- **`server/crawler.ts`**：原站数据抓取与本地化同步引擎（`runCrawlSync`）。
  - 仅允许访问白名单域名（`donglaier.geekeyx.com` 与 `de.suncio.com`），解析 Nuxt SSR 结构化数据（`__NUXT_DATA__`）。
  - 自动抓取分类、全部分页产品详情、技术参数表、CE 认证/PDF 附件、8 大行业应用、新闻及合作伙伴 Logo，并按路径安全边界校验下载至 `uploads/images/` 与 `uploads/files/`，数据库只保存本地相对路径。
  - 支持 `preserveExistingText` 模式：当新服务器通过种子恢复了数据库但 `uploads/images/` 为空时，后台自动补齐下载本地图片和 PDF 附件，同时保留已有四语文案不被覆盖。
- **`server/translator.ts`**：工业自动化专业术语四语映射与翻译模块（`en` / `zh` / `de` / `ja`），在入库阶段完成总线协议、I/O 规格、参数名及行业方案的精准本地化。

### 2. 前端应用层（`src/`）
- **`src/App.tsx`**：客户端哈希路由调度中心，管理全局语言状态、站点数据加载、页面路由切换及全局 RFQ 询盘抽屉状态。
- **`src/i18n/translations.ts`**：四语 UI 词典与数据库多语字段读取工具（`pickField`）。
- **`src/types.ts`**：前后端共享数据结构 TypeScript 类型定义。
- **`src/components/`**：
  - `Layout.tsx`：单行国际工业风顶栏（原站 Logo + 英文全称、5 个主导航链接含产品体系展开大菜单、地球图标多语言下拉切换器与“立即咨询 / Request Quote”按钮），后台入口已从公开头部隐藏（可通过 `/#/admin` 直接访问）。
  - `RfqDrawer.tsx`：全局滑出式 RFQ 询盘表单，支持从任意产品页自动带入产品型号并生成询盘编号。
  - `MediaBox.tsx`：防裂图媒体容器，加载失败时自动展示工业线框占位图。
- **`src/pages/`**：
  - `HomePage.tsx`：标准国际工控站首页（首屏核心工程优势 + 旗舰硬件实拍快选卡片、总线协议生态与 4 项规模指标、四大竞争优势板块、按系列实时切换的“所见即所得”硬件陈列区、双体系架构目录、暗色行业应用矩阵、制造与研发背书、合作伙伴、新闻动态及底部工程报价转换带）。
  - `ProductsPage.tsx` & `ProductDetailPage.tsx`：支持按体系、分类、总线协议（EtherCAT / PROFINET / IO-Link 等）、防护等级（IP20 / IP67）及关键字筛选的选型中心与工程规格详情页。
  - `IndustriesPage.tsx`、`AboutPage.tsx`、`NewsPage.tsx`、`DownloadsPage.tsx`、`ContactPage.tsx`：行业解决方案、公司与研发实力、新闻阅读、本地资料下载中心及完整咨询询盘台。
  - `AdminPage.tsx`：轻量级管理后台（直接访问 `/#/admin`，支持首次管理员密码认领或登录、RFQ 询盘管理、产品与新闻增删改、本地文件上传与一键触发原站爬虫同步）。

---

## 二、数据同步与新服务器开机自动恢复机制

由于 Git 仓库通常不包含运行时生成的 SQLite 二进制文件（`data/donglaier.db`）与大量图片/PDF 缓存目录（`uploads/`），系统采用 **“JSON 种子源码随库提交 + 启动自动恢复与增量补图”** 机制：

1. **随代码提交到 GitHub（无需手动导出数据库）**：
   - 全量数据与四语译文已导出为纯文本源码文件 **`server/seed-data.json`**，可直接随代码提交到 GitHub。
   - 今后在管理后台（`/#/admin`）新增、编辑或删除产品/新闻，或执行“同步国内站数据”后，系统会自动刷新 `server/seed-data.json`。
2. **新服务器从 GitHub 拉取启动时的自动恢复流程**：
   - **第一步（秒级建库）**：服务启动时若检测到 `data/donglaier.db` 中的产品数为 `0`，会自动读取 `server/seed-data.json` 并秒级写入 SQLite（包含全部 98 款产品、13 个分类、8 大行业、6 篇新闻、20 家合作客户及 154 份附件记录，含完整英/中/德/日四语译文）。
   - **第二步（无损补齐本地附件）**：服务启动后若检测到 `uploads/images/` 目录为空，会自动在后台开启 `preserveExistingText: true` 模式拉取并缓存对应的图片和 PDF 规格书到本地 `uploads/` 目录，**同时保留你已翻译好的四语文案不被覆盖**。
   - 若你在生产服务器需要完全离线部署且不访问源站，也可将本地的 `uploads/` 目录一并打包上传至服务器根目录。

---

## 三、服务器部署指南

### 方式一：Node.js + PM2 直接部署（无需 Docker，推荐）

环境要求：**Node.js >= 20.19**（推荐 Node 22 LTS）。

```bash
# 1. 从 GitHub 拉取代码后安装依赖并构建前端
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

> 提示：服务启动后监听 `0.0.0.0:3000`，建议配合 Nginx 反向代理绑定域名与 HTTPS 证书（可参考 `deploy/nginx.conf.example`）。后台管理入口请直接访问 `https://你的域名/#/admin`。

### 方式二：Docker Compose 部署（可选）

1. 将项目代码上传至具备 Docker 的 Linux 服务器，并在根目录创建 `.env` 文件设置后台密码与会话密钥：
   ```env
   ADMIN_PASSCODE=请替换为强密码
   SESSION_SECRET=请替换为随机长字符串
   ```
2. 启动容器：
   ```bash
   docker compose up -d --build
   ```
3. 容器启动后同样会自动从 `server/seed-data.json` 恢复数据并补齐 `./uploads` 附件，数据持久化保存在宿主机的 `./data` 和 `./uploads` 目录中。
