# 如何自己维护这个网站

这套架构把「改内容」和「改外观」分成了两件事，各自的难易程度完全不同。

---

## 一、改内容（产品文字、参数、图片、文章）

**目标**：像用 WordPress 后台一样，在网页上填表单改内容，不碰代码。

**当前状态**：数据已经存在 Sanity（`58mat7ul`，18 个产品），可视化后台也已部署上线：**https://brillcam-ipc.sanity.studio/** （用 Google 账号登录）。

### 推荐方式：用 Sanity Studio 改

1. 打开 https://brillcam-ipc.sanity.studio/ ，用 Google 账号登录；
2. 里面就是产品列表，点开任意产品，像填表一样改型号、规格、摘要、图片；
3. 点 **Publish** 保存；
4. **网站会自动重新构建并上线**（已配置 webhook，无需手动操作，通常几分钟内生效）。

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

## 三、换产品图片（封面图 + 详情图分开）

图片存在 **Sanity 资产库**，在 Studio 里有两组字段，分别对应不同位置：

| 字段 | 用在哪 | 建议图片 |
|------|--------|----------|
| **Cover image (首页/列表封面)** | 首页精选产品框、产品列表页卡片 | 横版，约 1200×600，长方形灰框按「封面」方式填充 |
| **Detail images (详情图，最多 6 张)** | 产品详情页正方形灰框 | 正方形，约 800×800 **透明底 PNG**；1 张静态显示，2–6 张自动轮播 + 左右按钮/圆点手动切换 |

**怎么改**：打开 https://brillcam-ipc.sanity.studio/ → 找到产品 → 在对应字段上传/替换图片 → 填 Alt text → **Publish** → 网站自动重建上线。

- **详情图一次上传多张**：Detail images 字段顶部有一个蓝色按钮「一次上传多张图片」，点它在系统文件选择框里按住 Ctrl / Shift 一次选中多张（最多 6 张），会自动逐张上传并加入列表，不用再一张张点。已经满 6 张时按钮会禁用并提示。
- **Alt text 直接填**：详情图区域已改成自定义控件，每张图下方直接显示缩略图和 Alt text 输入框，**不用点开图片**就能填。每张图还带「↑上移 / ↓下移 / 删除」按钮，顺序就是轮播顺序。
- **Alt text 真正对 SEO 生效**：封面图和每张详情图填的 Alt text 已直接写入网页图片的 `alt` 属性（搜索引擎和无障碍读屏会读取）。目前大多数产品填的是型号名（如 `IBOX-601-GT-PRO detail image`）——技术链路已通，若想对 SEO 更有价值，建议在 Studio 里把 Alt text 改成描述性文字，例如 `IBOX-601-GT-PRO embedded industrial PC front view`，改完 Publish 自动上线。
- **封面图 Alt text**：封面图的 Alt text 输入框设为默认展开（`collapsible: true` + `collapsed: false`）；如果当前条目仍显示为折叠，点一下标题展开即可。
- 封面图支持拖拽调整裁切焦点（hotspot），决定长方形框里裁哪一块。详情图是正方形完整显示（contain），不需要裁切焦点，所以自定义控件里没有 hotspot。
- **详情图请用透明底 PNG**：详情页去掉了内层白色方框，产品图直接显示在灰色框上（灰框就是图片框）。透明底的产品会自然融入灰框、显得更大；若上传白底图，白底会和灰框叠出一块白方块，观感不佳。目前 21 张详情图全部是透明底 PNG。
- 轮播左右按钮已弱化：缩小为浅色半透明圆钮，平时较淡、鼠标移上去才明显，尽量不抢产品注意力；仍位于图片范围外、灰框内。
- 详情图按顺序轮播；少于 6 张就只轮播现有的，留空则不显示无效图片。
- **图片体积**：建议先用图片压缩工具（如 TinyPNG）压到 1MB 以内、边长约 800–1200px 再上传。原图 2–3MB 也能上传成功，但会占更多 Sanity 存储/带宽；网站前端会自动转 WebP 并按需缩放，不影响访客加载速度。
- 如果看到「Item of type image not valid for this list」这类报错，说明有历史图片的类型标记不对，跑 `node scripts/fix-detail-image-type.mjs` 可一键归一（`--dry` 预览）。
- 旧的 `image` 字段已隐藏，只是历史兼容用，不用再上传。
- 本地 `public/images/products/` 里的 18 张图只是历史备份，网站已经不再读取。

---

## 三·补、换 PDF 资料（Datasheet）

PDF 和图片一样，**存在 Sanity 资产库**。目前 18 个产品里有 11 个有真实 PDF（含你后来上传的 IBOX-601-GT-PRO），其余产品原站没有提供，下载按钮会自动隐藏。

**换 PDF / 新增 PDF**：打开 https://brillcam-ipc.sanity.studio/ → 找到产品 → 在 **Datasheet (PDF)** 字段上传文件 → **Publish** → 自动重建上线。

- 留空该字段 → 该产品的"Download datasheet"按钮自动隐藏，下载中心也不会列出，不出现无效链接。
- 上传后走 Sanity CDN，无需手动压缩或改文件名。
- 迁移脚本 `node scripts/migrate-pdfs-to-sanity.mjs`（`--dry` 预览）可从原站重新抓取 10 个 PDF；已迁移的会跳过，幂等安全。

---

## 三·补二、规格表（Specifications）

规格表是**多列表格**，存在 Sanity 的 **Specifications (multi-column)** 字段里，网站上独立成整栏表格，位于产品图/简介之后、Overview 之前。

> 已把原来两列的旧规格一次性迁移成新表格（18 个产品），旧的 `specs` 字段保留但隐藏，不用管它。脚本 `node scripts/migrate-spec-table.mjs`（`--dry` 预览）幂等，可安全重跑。

**怎么填**：打开 https://brillcam-ipc.sanity.studio/ → 找到产品 → **Specifications (multi-column)** 字段，用自定义表格编辑器：

- **表头样式（最上面的蓝框）**：三种可选——
  - **Single merged title（默认）**：整行表头合并成**一个可自己改的标题**，**默认自动填当前产品型号**（如 `IBOX-601-GT-PRO`），无需手填；想改别的标题直接在蓝框里的 Title 输入框改，留空则前台自动回退到产品型号。之后**新增的所有列都归在这个标题下**，不再出现 "Value" 字样。
  - **Per-column titles**：每列各自显示一个可编辑表头（旧方式）。选这项后，下面的列设置区才会出现每列标题输入框。
  - **No header**：前台完全不显示表头行。
- **列设置区**（顶部虚线框）：每一列有宽度数字框（px）+ 删除按钮。
  - **第一列是行名列**（写规格项名称，如 LAN / USB / COM），**不能删除**；标题只有在表头样式选 Per-column titles 时才可改。
  - 后面的**数据列可自由增减**：点「+ Add column」加列（最多 12 列），点某列「×」删列。典型用法是**每个数据列对应一种 CPU/机型配置**，用来对比"不同 CPU 下接口不一致"。
  - **列宽自己控制**：每列填像素宽（如首列 200、数据列 160~240），前台严格按此宽度渲染；总宽超出页面时自动横滑。
- **数据表**：每个单元格直接摊开填，**不用点进每一项**；带「↑ / ↓ / ×」可排序或删除行；点「+ Add row」加行。行顺序即网站显示顺序。
- **从 Excel 整表粘贴**：在 Excel 里选一块单元格（Tab 分列、一行一条）复制，点底部虚线框里的粘贴框按 **Ctrl+V**，行会追加、列不够时自动扩展。适合一次录入整张表。
- **手机端可左右滑动**：表格套了横滑容器，**首列行名固定**（sticky），右滑时规格项名称始终可见；单元格不折行，长参数可完整查看。

> 早期旧数据曾提示 "Missing keys"——已用脚本一次性修复，若再遇到跑 `node scripts/fix-spec-keys.mjs`（`--dry` 预览）即可。

---

## 三·补二·B、Overview 与 Applications（全宽 + 应用卡片）

详情页下方的 **Overview / Applications** 内容来自 Sanity 产品的 **Overview** 字段（Markdown 回退模式下来自 .md 正文），用 `## 标题` 分段。前台会**自动解析**这些标题，不用再写 HTML。两者已拆成**两个独立版块**，可分别存在/缺席；当前页面顺序是 Specifications → Overview → Supported CPUs → Applications（Applications 在 CPU 表下面）：

- `## Overview` 下的段落 → 全宽正文（铺满 1180px 容器）。
- `## Applications` 下用 `- 应用点` 每行一条 → 渲染成**两列图标卡片网格**（每张卡带勾选图标和序号），短文本分点展示更精美；手机端自动变单列。
- `## Source`（迁移时留下的旧站链接 / 脚本信息）→ **不显示给客户**，前台自动过滤。
- 兼容 `- ` 和 `• ` 两种分点符号；写在 Overview 段里的 `• ` 列表会渲染成带圆点的要点列表。

> 之前的写法有 bug：`## Overview` 等标题被当成字面文字显示，还有 `</p>` 标签错位，且正文被限宽 760px。现已修复为结构化解析 + 全宽渲染。标题「Overview / Applications」本身已纳入多语言字典，会随语言切换翻译；正文与卡片文字属于产品内容，保持英文。

---

## 三·补三、CPU 型号库与产品选配

详情页新增独立的 **Supported CPUs** 整栏表格，用来列出该产品支持的所有 CPU 配置（工业计算机常有多个 CPU 可选）。型号集中维护在一个库里，产品端只做勾选引用。

**两步走：**

1. **先在型号库建型号**：Studio 左侧 Content → **CPU Library** → 新建。每个型号填：
   - **Model**：带品牌商标的完整名，如 `Intel® Core™ i5-12400`、`Intel® Core™ Ultra 5 125H`（前台表格第一列直接显示这个）；
   - **Architecture**：微架构代号，如 `Alder Lake` / `Raptor Lake` / `Meteor Lake` / `Jasper Lake`；
   - **Integrated Graphics**：核显型号，如 `Intel UHD Graphics 730` / `Intel Arc Graphics (8 Xe-cores)`，无核显填 `—`；
   - **Cores / Threads**、**Frequency**、**TDP**、**Sort order**；
   - 下方的 **Brand / Generation / Socket** 只用于后台筛选勾选，前台表格不显示。
2. **在产品里勾选**：打开产品 → **Supported CPUs** 字段 → 用品牌/世代/插槽下拉和关键词框筛出型号 → 勾选加入。已选型号以芯片形式显示在上方，带 ↑ / ↓ / × 排序或移除，**顺序就是前台表格顺序**。Publish 后网站自动重建上线。

- 前台表格共 **6 列**：Model（含品牌）/ Architecture / Cores · Threads / Frequency / Integrated Graphics / TDP。原先的 Brand、Generation、Socket 三列已移除（品牌并入型号名）。
- 目前已建 **51 个型号**（6–14 代 Core、Celeron、Pentium、Core Ultra、Jetson 等），其中包含 12/13/14 代的 **35W T 系列**（如 `Intel® Core™ i7-12700T`）和 **NVIDIA Jetson AGX Orin 32GB / 64GB、AGX Xavier**。架构代号和核显型号按行业公开规格填写，**请以实际配置为准，在 Studio 里随时改**。
- 型号库是共享的：一个型号建一次，可给任意多个产品勾选。
- 批量脚本：
  - `node scripts/add-cpus.mjs`：追加新型号（幂等按 model 去重，**不改产品关联**）；`--dry` 预览，`--update` 覆盖已存在型号的字段。
  - `node scripts/import-cpus.mjs`：首次建库并按产品型号关键词自动关联；
  - `node scripts/upgrade-cpus.mjs`：把旧格式型号升级为「带品牌 + 架构 + 核显」的新格式。
  - 三个脚本都支持 `--dry` 预览。新增型号后需在产品里勾选才会在前台显示。
- 表格列多时可在页面上横向滚动；未填的参数显示「—」。

---

## 三·补四、自建产品分类 / 移动分类

分类不再写死在代码里，全部在 Studio 后台维护，改完 Publish 会自动重建网站。

**新增 / 改名分类**：Studio 左侧 **Content → Product categories** → 右上角 **Create** 新建分类文档：

- **Display name**：前台显示的分类名（如 `Embedded PC`），随时可改。
- **URL value**：英文小写+连字符（如 `embedded`），产品归属和筛选链接都用它；**保存后不要随意改**，否则已归属产品会失联。
- **Short description**：一句话简介，显示在页眉 Products 下拉菜单里（可选）。
- **Translation key**：内置 5 个分类预填了多语键（如 `cat.embedded`）；**自建分类留空**即可，前台所有语言会直接显示上面填的英文显示名。
- **Sort order**：数字越小越靠前。

**分类同步到网站的地方**：产品列表页筛选按钮、详情页分类名、首页产品徽章，**以及页眉 Products 下拉菜单**都会自动包含自建分类。新增后 Publish，网站自动重建即可看到，无需改代码。

**给产品归分类（重要：改完必须让它生效）**：有两种方式，任选其一——

1. **推荐：顶部工具栏的 Move category 按钮**。选目标分类 → Move。它会**同时写入草稿和已发布版本**，网站随即自动重建生效，**不用再点 Publish**。这是最省心、不会漏的方式。
2. **Category 字段下拉**：在这里选完**必须点右上角的 Publish**，否则只改了草稿、网站还是旧分类（表现就是"后台看着生效了、前台没变"）。下拉拉取不到分类时会回退到内置的 5 个分类。

> 曾出现过"后台改了分类、网站没变"的情况，原因就是在 Category 下拉里改了却没 Publish，草稿与发布态不一致。若已发生，运行 `node scripts/sync-draft-category.mjs --dry` 预览、`node scripts/sync-draft-category.mjs` 同步发布态即可修复（幂等，只处理分类不一致的产品）。另外，Presentation 面板里的 "Used on 2 pages" 指的是该产品在网站的 2 个页面（详情页 + 全部产品页）被引用，**与分类无关**，改分类不会改变这个数字，属正常现象。

> 首次已用 `scripts/setup-categories.mjs` 把内置 5 个分类写成 Sanity 文档，以后都在后台维护，不用再改 `studio/categories.ts`（该文件仅作拉取失败时的兜底）。

---

## 三·补五、页眉 / 页尾文案自己改（Site Settings）

打开 Studio → **Content → Site Settings**（单例，只有一条），里面集中放页眉页尾的可编辑内容，改完 **Publish** 后网站自动重建（自动重建规则已包含 siteSettings）。

**页眉 Header 可改**：
- 是否显示顶部细条（Show top bar）；
- 细条左侧标语 Tagline、右侧邮箱与电话；
- LOGO 文字分两段（Brand text first / accent，如 `TP` + `-IPC`）；
- 导航按钮文字（Header CTA button text）、是否显示语言切换器；
- 导航菜单项（Navigation links，填 Label 和 URL）；**留空则用默认菜单**（Home / Products / Solutions / Downloads / Insights / FAQ / Contact）。

**页尾 Footer 可改**：
- 简介文字；Products / Resources 两列的**标题和每一条链接**（Label + URL）；
- Contact 列的标题、地址（支持多行）、邮箱、电话、IM 说明文字；
- 版权公司名与尾句、是否显示 "Built with Astro · Content:" 那行。

> 规则：字段留空或数组为空 → 自动回退到当前默认值，外观不变。后台改过的文案在五种语言下都保持你填的内容；只有沿用默认值的文案才会跟语言切换翻译。初始化脚本 `node scripts/setup-site-settings.mjs`（`--dry` 预览）幂等，文档已建好，直接用 Studio 改即可。

---

## 四、新增一个产品

1. 准备两张图：横版封面图（约 1200×600）和 1–6 张正方形详情图（约 800×800）；
2. 打开 https://brillcam-ipc.sanity.studio/ ，新建一条 product 记录，填好型号、系列、分类、规格，在 **Cover image** 和 **Detail images** 分别上传；
3. 点 **Publish**，网站自动重建上线。

---

## 五、自动重建（已配置，无需手动操作）

网站是**构建时生成**的：内容存在 Sanity，构建时生成静态 HTML 放到 Cloudflare CDN。

- 已在 Sanity 项目里配置 webhook：只有 `production` 数据集里的 **product 文档**在 Publish / Unpublish / Delete 时，才会 POST 到 Cloudflare Pages 部署钩子（名称 `Cloudflare Pages auto rebuild`）。
- 草稿阶段不会触发，不会每敲一个字就重建。
- 因此：**在 Studio 点 Publish → 自动重建 → 几分钟后线上生效**，不需要 push 代码，也不需要手动触发。
- 线上仍是纯静态文件，快且安全。

> 排查：如果改了内容很久没生效，可在 Sanity Manage → API → Webhooks 里查看该 webhook 的投递日志；Cloudflare Pages 的部署记录里 Source 会显示 Deploy Hook。

---

## 六、Presentation 预览版块（已开启，可随时关闭）

Studio 左侧现在多了一个 **Presentation** 版块。它的作用是把线上网站嵌在 Studio 里看，点某个产品文档时能跳到对应产品页。

- 开关位置：`studio/sanity.config.ts` 顶部的 `ENABLE_PRESENTATION = true`。
- 想关掉：改成 `false`，然后运行 `cd studio && npm run deploy` 重新部署即可（Content 版块不受影响）。
- 目前**没有**接草稿实时预览和"点网页文字直接改字段"——那需要网站前端额外改造（Cloudflare Worker 草稿模式 + visual editing 接入）。现在看到的是线上已发布的页面。

> 另：Sanity 的 **Media Library** 是付费附加模块，只在 Enterprise 套餐里以 add-on 形式提供，官网没有公开单价，需要联系销售。目前项目的图片/PDF 用 Studio 原生资产字段上传，功能不受影响。

---

## 六·补、多语言切换（英 / 俄 / 阿拉伯 / 西 / 葡）

网站页眉右侧有一个语言下拉框，访客可切换 **English / Русский / العربية / Español / Português**。选择会记在浏览器 localStorage，下次访问自动保留；阿拉伯语会自动切成从右到左（RTL）布局。

**翻译范围**：只翻译网站界面文字（导航、按钮、栏目标题、FAQ、表单提示、页脚等）。**产品型号、规格参数、CPU 参数、产品正文保持英文**——工业规格翻译反而容易失准，这也是外贸站的通行做法。

**日常维护**：
- 所有译文集中在一个文件：`src/lib/i18n.ts` 的 `DICT`。结构是 `key: { ru: '...', ar: '...', es: '...', pt: '...' }`（英文是页面默认文本，不用写）。
- 页面上要翻译的文字加了 `data-i18n="<key>"` 标记；占位符提示用 `data-i18n-attr="placeholder:<key>"`。
- 新增可翻译文字：先在页面元素上加 `data-i18n` 标记，再到 `DICT` 里补上这个 key 的四语译文即可。缺译文的 key 会自动保留英文原样，不会出错。
- 带动态值（如型号名、数量）的文案用 `{n}` 占位，元素加 `data-i18n-n="值"`；脚本里的动态提示用 `window.ti18n(key, 英文原文)`。
- 运行时逻辑在 `src/scripts/i18n.ts`，由 BaseLayout 统一引入。

> 阿拉伯语译文里若出现技术词（如 CPU、BIOS、型号名）保留英文属正常。

---

## 七、当前线上信息速查

- 主域名：https://www.brillcamipc.com
- 备用域名：https://future-star.pages.dev
- Sanity Studio 后台：https://brillcam-ipc.sanity.studio/
- 源码仓库：https://github.com/Victorlvyy/future-star （main 分支）
- Sanity 项目 ID：`58mat7ul`
- Cloudflare 账户 ID：`e965780b4244adedf6492cafc3370324`
- 收件邮箱：`victor.yuanping@qq.com`（FormSubmit 表单）
