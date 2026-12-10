# 部署前需要你准备的东西（Cloudflare Pages + 新域名）

这部分你说晚点再操作。下面是**你需要提前准备的资源清单**，照着备好告诉我，我就能直接帮你部署。

---

## 一、必须准备（缺一不可）

### 1. Cloudflare 账号

- 注册地址：<https://dash.cloudflare.com/sign-up>
- 用邮箱注册并验证即可，**免费套餐**足够。
- 准备好后告诉我账号已注册（不需要把密码给我）。

### 2. 一个新域名

- 在任意域名商购买（Cloudflare Registrar、Namecheap、阿里云、GoDaddy 均可），如 `tp-ipc-lab.com`。
- 建议选 `.com` 或 `.net`，年费约 ¥60–100。
- 买好后把域名告诉我。

### 3. GitHub 账号（用于托管代码，Cloudflare Pages 从此拉取）

- 注册地址：<https://github.com/signup>
- 免费账号即可。
- 建一个空仓库（如 `tp-ipc-astro`），把仓库地址告诉我。
- 我会把本地项目推上去。

---

## 二、准备好后我会做的事（你不用管）

1. 把本地项目代码推送到你的 GitHub 仓库。
2. 在 Cloudflare Pages 连接该仓库，配置构建命令 `npm run build`、输出目录 `dist`。
3. 绑定你的新域名，自动配置 HTTPS 证书。
4. 验证公网访问、各页面状态。

---

## 三、可选准备（按需）

### A. 如果要接 Sanity CMS（可视化编辑）

- 按 `SANITY_SETUP.md` 第 1 步免费建一个 Sanity 项目，拿到 **Project ID**。
- 把 Project ID 给我，我填进配置，切到 CMS 模式。
- 如果还想让我把现有产品导入 Sanity，再创建一个 **Editor 权限的 API Token** 给我。

### B. 如果要让询盘表单真能发邮件

- 准备一个表单服务端点，二选一：
  - **Formspree**（<https://formspree.io，免费额度够）：注册拿一个> form ID。
  - **Resend**（<https://resend.com，需验证发信域名）。>
- 把端点/ID 给我，我把 demo 表单接成真实发信到 `info@tpipc.com`。

### C. 如果新域名想用邮箱（如 info@新域名）

- 说明一句即可——这需要在 Cloudflare 配邮件转发或接 Google Workspace，是独立步骤。

---

## 四、重要提醒

- **不用买服务器**：Cloudflare Pages + Sanity + Formspree 全是 SaaS 免费层，这套方案零服务器成本。
- **邮箱不受影响**：新域名是独立的实验站，不动你现有的 `www.tpipc.com` 和 SiteGround 邮箱。
- **SEO 断崖可接受**：新域名从零开始，无历史权重，正合你说的"第二套模式尝试"。
- **随时可回滚**：现有主站完全不动。

---

## 快速核对表

- [x] Cloudflare 账号已注册
- [x] 新域名已购买
- [x] GitHub 账号已注册并建好空仓库
- [x] （可选）Sanity 项目 ID 已拿到
- [ ] （可选）表单服务端点已准备好

把上面打勾的资源信息发我，我就可以开始部署。
