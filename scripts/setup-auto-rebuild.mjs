#!/usr/bin/env node
/**
 * 创建 Sanity -> Cloudflare Pages 自动重建 Webhook。
 *
 * 用法：
 *   node scripts/setup-auto-rebuild.mjs --url "https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/xxxx"
 *   node scripts/setup-auto-rebuild.mjs --url "..." --trigger   # 顺便立即触发一次重建
 *   node scripts/setup-auto-rebuild.mjs --url "..." --dry       # 只预览配置，不创建
 *
 * Sanity 认证优先读 SANITY_WEBHOOK_TOKEN 环境变量；否则读本机
 * ~/.config/sanity/config.json 中 `sanity login` 留下的 authToken。
 * Token 只会用于本次 API 调用，不会写入代码或日志。
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PROJECT_ID = '58mat7ul';
const DATASET = 'production';
const API_VERSION = 'v2025-02-19';
const HOOK_NAME = 'Cloudflare Pages auto rebuild';

function getArg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function getSanityToken() {
  if (process.env.SANITY_WEBHOOK_TOKEN) return process.env.SANITY_WEBHOOK_TOKEN;
  const cfg = path.join(os.homedir(), '.config', 'sanity', 'config.json');
  if (!fs.existsSync(cfg)) {
    throw new Error('找不到 Sanity 登录凭据，请先运行 sanity login 或设置 SANITY_WEBHOOK_TOKEN');
  }
  const parsed = JSON.parse(fs.readFileSync(cfg, 'utf8'));
  if (!parsed.authToken) throw new Error('Sanity 配置里没有 authToken');
  return parsed.authToken;
}

async function main() {
  const url = getArg('--url') || process.env.CF_DEPLOY_HOOK_URL;
  if (!url) {
    throw new Error('缺少 Cloudflare Deploy Hook URL：用 --url "<url>" 传入，或设置 CF_DEPLOY_HOOK_URL');
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('Deploy Hook URL 格式不正确');
  }
  if (parsed.protocol !== 'https:') throw new Error('Deploy Hook URL 必须是 https');

  // filter 同时覆盖 create/update/delete：delete 时 after() 为空，用 before() 兜底。
  const payload = {
    type: 'document',
    name: HOOK_NAME,
    url,
    dataset: DATASET,
    apiVersion: API_VERSION,
    rule: {
      on: ['create', 'update', 'delete'],
      filter: 'after()._type == "product" || before()._type == "product"',
      projection: '{_id}',
    },
  };

  if (process.argv.includes('--dry')) {
    console.log('预览配置（未创建）：');
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const token = getSanityToken();
  const base = `https://${PROJECT_ID}.api.sanity.io/${API_VERSION}/hooks/projects/${PROJECT_ID}`;
  const headers = { Authorization: `Bearer ${token}` };

  const listRes = await fetch(base, { headers });
  if (!listRes.ok) {
    const text = await listRes.text();
    throw new Error(`读取 webhook 列表失败 HTTP ${listRes.status}: ${text.slice(0, 300)}`);
  }
  const hooks = await listRes.json();
  const existing = Array.isArray(hooks)
    ? hooks.find((h) => h.name === HOOK_NAME || h.url === url)
    : null;

  if (existing) {
    console.log(`Webhook 已存在，跳过创建：${existing.name} (id=${existing.id ?? 'unknown'})`);
    console.log(`目标 URL：${existing.url ?? url}`);
  } else {
    const createRes = await fetch(base, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!createRes.ok) {
      const text = await createRes.text();
      throw new Error(`创建 webhook 失败 HTTP ${createRes.status}: ${text.slice(0, 400)}`);
    }
    const created = await createRes.json();
    console.log(`Webhook 创建成功：${created.name ?? HOOK_NAME} (id=${created.id ?? 'unknown'})`);
    console.log(`数据集：${DATASET}，触发：create/update/delete，仅 product 文档`);
  }

  if (process.argv.includes('--trigger')) {
    const res = await fetch(url, { method: 'POST' });
    console.log(`已触发一次 Cloudflare 重建：HTTP ${res.status}`);
    if (!res.ok) console.log((await res.text()).slice(0, 300));
  }
}

main().catch((err) => {
  console.error(`错误：${err.message}`);
  process.exit(1);
});
