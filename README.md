# TP-IPC Astro 实验站（第二套模式）

> **已上线**：https://www.brillcamipc.com （主域名；根域 `brillcamipc.com` 301 跳转到此）
> 备用地址：https://future-star.pages.dev （Cloudflare Pages，连接本仓库 `main` 分支自动部署）
> 线上数据来源：**Sanity CMS**（Project ID `58mat7ul`，18 个产品）。构建环境变量在 Cloudflare Pages 项目设置里配置。
> **Sanity Studio 后台**：https://brillcam-ipc.sanity.studio/ （用 Google 账号登录；左侧 **Content** 编辑内容，**Presentation** 可预览线上页面，开关见 `MAINTENANCE.md`）
> 域名 NS 已从阿里云迁到 Cloudflare；SSL 由 Cloudflare Pages 自动签发（Google Trust Services）。
> **询盘表单**：真实发信已启用（FormSubmit 服务），收件邮箱 `victor.yuanping@qq.com`。首次使用需去该邮箱点一次激活链接（见下方"询盘表单"说明）。

这是一个用 **Astro + Markdown** 重做的工业 PC 目录站示例，作为脱离 WordPress / Elementor 的"第二套模式"学习项目。它复刻了原站的核心功能：产品目录与筛选、产品详情（特性/规格/资料下载）、解决方案、下载中心、FAQ、询盘表单、文章。

**内容双数据源**：默认用 Markdown 文件；配置 Sanity 项目 ID 后自动切换到可视化 CMS 后台，页脚会实时显示当前来源（`Content: Markdown files` / `Content: Sanity CMS`）。详见 `SANITY_SETUP.md`。

**批量迁移脚本**：`scripts/migrate.mjs` 从原站公开的 WooCommerce API 拉取全部 125 个产品，按系列分组每个挑 2 个导出成 Markdown（当前 18 个产品文件即由此生成）。运行 `node scripts/migrate.mjs --dry` 可预览，`--per=3` 可改每组数量。

## 快速开始

```bash
npm install      # 安装依赖（首次）
npm run dev      # 本地开发，访问 http://localhost:4321
npm run build    # 构建静态站点，输出到 dist/
npm run preview  # 本地预览构建产物
```

## 这套"新方式"和 WordPress 的本质区别

| 概念 | WordPress 方式 | 这里的方式（Astro） |
|------|---------------|-------------------|
| 内容存在哪 | MySQL 数据库 | `src/content/` 下的 Markdown 文件 |
| 页面怎么来 | PHP 运行时拼装 | 构建时预先生成纯 HTML |
| 后台 | wp-admin + Elementor 拖拽 | 直接编辑 Markdown / 接 Headless CMS |
| 安全面 | PHP + 插件漏洞 + 登录爆破 | 没有运行时、没有数据库、没有后台 → 攻击面极小 |
| 部署 | 需要 PHP 服务器 | 任意静态托管（Vercel / Cloudflare Pages），免费 |
| 速度 | 每次请求动态生成 | CDN 直接分发静态文件 |

## 目录结构

```
src/
├── content.config.ts      # 内容集合的字段定义（带类型校验）
├── content/
│   ├── products/          # 每个 .md = 一个产品
│   ├── solutions/         # 每个 .md = 一个解决方案
│   └── posts/             # 每个 .md = 一篇文章
├── layouts/BaseLayout.astro   # 全站统一外壳
├── components/            # Header / Footer / 产品示意图
├── pages/                 # 路由 = 文件结构
│   ├── index.astro
│   ├── products/index.astro        # 列表 + 前端筛选
│   ├── products/[slug].astro       # 动态详情（由 Markdown 生成）
│   ├── solutions/ / downloads.astro / faq.astro / contact.astro
│   └── insights/
└── styles/global.css
```

## 怎么改内容（这就是新增产品的流程）

1. 在 `src/content/products/` 新建一个 `.md` 文件，文件名即 URL slug。
2. 按 `content.config.ts` 里的 schema 填 frontmatter（title / model / category / specs ...）。
3. 正文用 Markdown 写 Overview、Applications 等。
4. 保存后刷新页面即可。字段写错会在构建时报错——这就是类型校验的价值。

## 怎么加一种产品分类

在 `src/content.config.ts` 的 `category` 枚举里加值，再到 `src/pages/products/index.astro` 的 `categories` 数组里加对应筛选项。

## 上线到公网（免费）

1. 把代码推到 GitHub。
2. 在 Cloudflare Pages 或 Vercel 导入仓库，构建命令填 `npm run build`，输出目录 `dist`。
3. 绑定你的新域名（DNS 加一条 CNAME），自动获得 HTTPS 和全球 CDN。

## 产品图片（封面图 + 详情图）

图片都存在 **Sanity 资产库**，由 `resolveImageUrl()` 生成 `cdn.sanity.io` URL（自动 WebP/AVIF、按需缩放）。

- **Cover image**：首页/列表卡片的横版封面图，长方形灰框按 `object-fit: cover` 填充，支持 hotspot 调整裁切焦点。
- **Detail images**：详情页正方形灰框里的轮播图，最多 6 张；1 张静态，2–6 张自动轮播 + 左右按钮/圆点手动切换。组件是 `ProductGallery.astro`。
- 旧的 `image` 字段已隐藏，仅作兼容回退；数据层优先取 `coverImage`。
- 迁移脚本：`scripts/migrate-image-fields.mjs`（把已上传的图复制成新的封面/详情字段，幂等，`--dry` 预览）。
- 本地 `public/images/products/` 只是历史备份，网站已不再读取。

## 自动重建（Sanity → Cloudflare Pages）

Sanity Webhook `Cloudflare Pages auto rebuild` 监听 `production` 数据集里 product 文档的 create/update/delete（忽略草稿），发布后自动 POST Cloudflare Pages Deploy Hook 触发重建。配置脚本：`scripts/setup-auto-rebuild.mjs`。

## 询盘表单发信

表单在 `src/pages/contact.astro`，用 [FormSubmit](https://formsubmit.co/) 服务转发邮件——**无需注册、无需服务器、无需 API token**，静态站前端直接提交。

- **收件邮箱**：`victor.yuanping@qq.com`（代码里通过 `PUBLIC_FORM_EMAIL` 环境变量配置，未设置时默认就是该邮箱）
- **首次激活（只需一次）**：第一次有人提交表单后，FormSubmit 会向收件邮箱发一封标题含 "Activate Form" 的确认邮件，点里面的激活链接后，之后的提交才会真正转发到邮箱。激活前提交会看到友好提示，不会丢失。
- **反垃圾**：表单带 honeypot 隐藏字段 + `_captcha` 参数；访客邮箱自动设为 Reply-To（`_replyto`），方便直接回复客户。
- **邮件主题**：形如 `New enquiry from {姓名} — Brillcam IPC`。
- 想换收件邮箱：改 `.env` 里的 `PUBLIC_FORM_EMAIL`（Cloudflare Pages 在项目的环境变量里设置），重新构建即可。

## 下一步可以探索

- ~~接 Headless CMS~~ ✅ 已接入 Sanity（见 `SANITY_SETUP.md`）
- ~~询盘表单发信~~ ✅ 已接入 FormSubmit
- ~~批量把原站产品通过 WooCommerce REST API 导出成 Markdown~~ ✅ 见 `scripts/migrate.mjs`
- 加多语言（Astro i18n）
- 需要更强的发信能力（自定义域名发件人、无广告）时可换 Resend + Serverless Function
