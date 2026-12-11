# 如何自己维护这个网站

这套架构把「改内容」和「改外观」分成了两件事，各自的难易程度完全不同。

---

## 一、改内容（产品文字、参数、图片、文章）

**目标**：像用 WordPress 后台一样，在网页上填表单改内容，不碰代码。

**当前状态**：数据已经存在 Sanity（`58mat7ul`，18 个产品），可视化后台也已部署上线：**https://brillcam-ipc.sanity.studio/** （用 Google 账号登录）。

### 推荐方式：用 Sanity Studio 改

1. 打开 https://brillcam-ipc.sanity.studio/ ，用 Google 账号登录；
2. 里面就是产品列表，点开任意产品，像填表一样改型号、规格、摘要、图片路径；
3. 点 **Publish** 保存；
4. 触发网站重新构建后线上生效（目前需要重新部署一次；可配置 webhook 实现自动构建）。

> 之后你自己就能改所有产品内容，不用再找我。

### 备选方式：继续用 Markdown 文件改

不改架构，直接编辑 `src/content/products/*.md`。每个产品就是一个文件，上半部分是参数（frontmatter），下半部分是正文。改完 push 到 GitHub 就自动上线。

- 优点：零额外依赖。
- 缺点：要懂一点文本编辑和 Git，且当前线上走的是 Sanity 数据源，用这个方案需要先把 `.env` 里的 `SANITY_PROJECT_ID` 去掉、切回 Markdown 模式（我可以帮你切）。

---

## 二、改外观和结构（这次灰色区加高就属于这类）

这类改动需要改代码，但**你可以直接告诉我，我帮你改**，通常几分钟就能上线。

常见需求和对应文件：

| 你想改什么 | 改哪个文件 |
|-----------|-----------|
| 颜色、间距、字体、卡片样式、灰色区域高度、响应式布局 | `src/styles/global.css` |
| 页眉、页尾、导航菜单、logo | `src/components/Header.astro` / `Footer.astro` |
| 首页板块 | `src/pages/index.astro` |
| 产品详情页版式 | `src/pages/products/[slug].astro` |
| 新增一个页面 | 在 `src/pages/` 下新建一个 `.astro` 文件 |

改完的流程固定为：`git commit` → `git push origin main` → Cloudflare 自动部署 → 几分钟后线上生效。

---

## 三、换产品图片（已升级：图片存在 Sanity）

图片现在**存在 Sanity 资产库**，不再依赖代码仓库里的文件。

**换图**：打开 https://brillcam-ipc.sanity.studio/ → 找到产品 → 点图片区域 → 删除旧图、上传新图 → 填 Alt text → **Publish**。

- 上传后 Sanity 自动生成 CDN 地址，网站会按需提供合适尺寸，并用 WebP/AVIF 现代格式，图片更小、加载更快。
- 支持在 Studio 里拖拽调整裁切焦点（hotspot）。
- 本地 `public/images/products/` 里的 18 张图只是历史备份，网站已经不再读取它们，可以不管，也可以删掉。

> 旧方式（直接替换本地同名文件）已失效——网站不再读本地文件。所有图片改动都在 Studio 里完成。

---

## 三·补、换 PDF 资料（Datasheet）

PDF 和图片一样，**存在 Sanity 资产库**。目前 18 个产品里有 10 个已从原站迁移了真实 PDF，另外 8 个原站没有提供，下载按钮会自动隐藏。

**换 PDF / 新增 PDF**：打开 https://brillcam-ipc.sanity.studio/ → 找到产品 → 在 **Datasheet (PDF)** 字段上传文件 → **Publish** → 触发重新构建即上线。

- 留空该字段 → 该产品的"Download datasheet"按钮自动隐藏，下载中心也不会列出，不出现无效链接。
- 上传后走 Sanity CDN，无需手动压缩或改文件名。
- 迁移脚本 `node scripts/migrate-pdfs-to-sanity.mjs`（`--dry` 预览）可从原站重新抓取 10 个 PDF；已迁移的会跳过，幂等安全。

---

## 四、新增一个产品

1. 准备好产品图（正方形、600×600 左右最佳）；
2. 打开 https://brillcam-ipc.sanity.studio/ ，新建一条 product 记录，填好型号、系列、分类、规格，并在 **Product image** 处直接上传图片、填 Alt text；
3. 点 **Publish**，再触发一次网站重新构建即上线。

---

## 五、一个重要提醒：静态站的工作方式

这个网站是**构建时生成**的：内容存在 Sanity 里，构建时把数据「烤」成静态 HTML 放到 Cloudflare CDN。所以：

- 在 Sanity 后台改了内容 → 需要**触发一次重新构建**才能在线上看到；
- 目前尚未配置自动 webhook，需要手动触发一次重新构建；如果需要我可以帮你配；
- 好处是线上是纯静态文件，快、安全、不会被攻破后台。

---

## 六、当前线上信息速查

- 主域名：https://www.brillcamipc.com
- 备用域名：https://future-star.pages.dev
- Sanity Studio 后台：https://brillcam-ipc.sanity.studio/
- 源码仓库：https://github.com/Victorlvyy/future-star （main 分支）
- Sanity 项目 ID：`58mat7ul`
- Cloudflare 账户 ID：`e965780b4244adedf6492cafc3370324`
- 收件邮箱：`victor.yuanping@qq.com`（FormSubmit 表单）
