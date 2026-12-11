# 接入 Sanity Headless CMS（让非技术人员可视化编辑）

本项目已经把内容层抽象好了：**配了 Sanity 就用 Sanity 后台的数据，没配就用 Markdown 文件**。当前线上已启用 Sanity（18 个产品），可视化后台也已部署：https://brillcam-ipc.sanity.studio/ 。下面的步骤保留作为从零配置的参考。

---

## 第 1 步：创建免费的 Sanity 项目（约 3 分钟）

1. 打开 https://www.sanity.io/manage ，用 Google / GitHub 账号登录。
2. 点 **Create new project**，项目名随意（如 `tp-ipc`）。
3. 创建后会看到 **Project ID**（一串字母数字，如 `abc12xyz`）和 **Dataset**（默认 `production`）。记下 Project ID。

> 免费额度对个人项目完全够用（105 GB 带宽、大量文档）。

---

## 第 2 步：填入项目配置

在项目根目录新建 `.env` 文件（可复制 `.env.example`）：

```
SANITY_PROJECT_ID=你的ProjectID
SANITY_DATASET=production
```

---

## 第 3 步：可视化编辑后台（Studio）— 已部署

Sanity Studio 已部署在 https://brillcam-ipc.sanity.studio/ ，用你的 Google 账号登录即可编辑产品。本地源码在 `studio/`，schema 在 `studio/schemas/product.ts`。如需重新部署或本地调试：

```bash
cd studio
npm install
npm run dev       # 本地开发
npm run deploy    # 重新部署到 Sanity 托管
```

下面两种方式从零创建 Studio，仅作参考：

### 方式 A：用 Sanity CLI 快速创建独立 Studio（推荐，最省事）

```bash
# 在项目目录外新建一个文件夹放 Studio
npx sanity@latest init --template clean
```

然后按提示填入第 1 步的 Project ID，CLI 会自动生成 Studio。把 `studio/schemas/product.ts` 里的字段定义复制过去即可。

### 方式 B：把 Studio 嵌进本项目（进阶）

由于完整 Studio 依赖较重，本项目默认只装了轻量的 `@sanity/client`（负责读数据）。如需把 Studio 嵌进本项目，单独安装：

```bash
npm install sanity@latest @sanity/vision
```

然后创建 `studio/index.html` 和 `studio/main.tsx` 入口，引用 `studio/sanity.config.ts`。

---

## 第 4 步：把现有 Markdown 产品导入 Sanity

我准备了一个导入脚本 `scripts/import-to-sanity.mjs`，它会读取 `src/content/products/*.md` 并写入 Sanity。运行前需要：

1. 在 Sanity 管理页创建一个 **API Token**（Settings → API → Tokens → Add API token，权限选 Editor）。
2. 在 `.env` 加一行 `SANITY_WRITE_TOKEN=你的token`。
3. 运行：

```bash
node scripts/import-to-sanity.mjs
```

导入后打开 Studio（`npx sanity dev` 或方式 A 生成的 Studio），就能看到所有产品，并且可以可视化编辑、新增、上传图片。

---

## 第 5 步：让 Astro 从 Sanity 读数据

填好 `.env` 后，重新运行：

```bash
npm run build    # 或 npm run dev
```

此时 `src/lib/content.ts` 会自动检测到 `SANITY_PROJECT_ID`，改从 Sanity 拉取产品数据（可在页面上加一个标识验证来源）。

---

## 工作流变成这样

```
非技术人员在 Sanity Studio 后台改产品
        ↓
Sanity API 实时更新
        ↓
Astro 构建时从 Sanity 拉取 → 生成静态页
        ↓
Cloudflare Pages 自动重新部署（webhook 已配置）
```

## 与 WordPress 的对比

| 环节 | WordPress + Elementor | Astro + Sanity |
|------|----------------------|----------------|
| 编辑体验 | wp-admin 拖拽 | Sanity Studio 表单化编辑（更规整，不会拖乱版式） |
| 内容存储 | MySQL | Sanity 云（有版本历史、可回滚） |
| 前端渲染 | PHP 每次请求 | 构建时静态生成 |
| 安全性 | 插件/登录攻击面大 | 后台独立托管，前端纯静态 |
| 多人协作 | 弱 | 支持角色、实时协作、审计日志 |

---

## 常见问题

**Q：不建 Sanity 项目能用吗？**
能。当前就是 Markdown 模式，构建、预览、部署都正常。Sanity 是可选的增强。

**Q：一定要买服务器吗？**
不用。Sanity 后端是 SaaS（免费额度），前端部署在 Cloudflare Pages/Vercel（免费）。全套零服务器成本。

**Q：换 Sanity 后 URL 会变吗？**
不会。slug 保持一致，URL 结构完全不变。
