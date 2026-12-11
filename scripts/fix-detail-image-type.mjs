/**
 * 一次性数据修复：把 images[] 里所有 _type !== 'image' 的项统一成 'image'。
 *
 * 背景：早期 schema 的 of 成员用了 name:'detailImage'，导致少量通过 Studio
 * 原生按钮上传的项 _type='detailImage'，而迁移脚本/批量组件写入的是 'image'。
 * schema 统一改为接受 'image' 后，需要把这些历史项也归一，否则它们反而报错。
 *
 * 用法：node scripts/fix-detail-image-type.mjs [--dry]
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createClient } from '@sanity/client';

const dry = process.argv.includes('--dry');

function readEnv() {
  const out = {};
  const candidates = ['.env.local', '.env'];
  for (const f of candidates) {
    const p = path.resolve(f);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
      if (!line || line.startsWith('#')) continue;
      const i = line.indexOf('=');
      if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return out;
}

function getToken() {
  const env = readEnv();
  if (env.SANITY_WRITE_TOKEN) return env.SANITY_WRITE_TOKEN;
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config/sanity/config.json'), 'utf8'));
    return cfg.authToken || cfg.token;
  } catch {
    return '';
  }
}

const token = getToken();
if (!token) {
  console.error('找不到 Sanity token（.env 的 SANITY_WRITE_TOKEN 或本地登录态）');
  process.exit(1);
}

const client = createClient({
  projectId: '58mat7ul',
  dataset: 'production',
  apiVersion: '2025-02-19',
  useCdn: false,
  token,
});

const docs = await client.fetch(`*[_type == "product" && defined(images)]{ _id, model, images }`);
let changed = 0;
let fixed = 0;

for (const doc of docs) {
  const imgs = Array.isArray(doc.images) ? doc.images : [];
  const bad = imgs.filter((x) => x && x._type !== 'image');
  if (!bad.length) continue;
  const fixedImgs = imgs.map((x) => ({ ...x, _type: 'image' }));
  console.log(`${doc.model}: 修正 ${bad.length} 项 (${bad.map((b) => b._type).join(', ')})`);
  changed++;
  fixed += bad.length;
  if (!dry) {
    await client.patch(doc._id).set({ images: fixedImgs }).commit();
  }
}

console.log(`${dry ? '[DRY] ' : ''}产品 ${changed} 个受影响，图片项 ${fixed} 个已归一为 image 类型。`);
