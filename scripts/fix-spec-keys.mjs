/**
 * 给 Sanity 里 specs 数组中缺少 _key 的历史条目补上 _key。
 * 背景：早期从 Markdown 导入的 specs 没有 _key，Sanity Studio 打开产品时会提示
 *       "Missing keys - Some items in the list are missing their keys"，
 *       点 "Add missing keys" 才能编辑。本脚本一次性修复，避免每次手点。
 *
 * 用法：
 *   node scripts/fix-spec-keys.mjs --dry   # 预览
 *   node scripts/fix-spec-keys.mjs          # 执行（幂等，可重复）
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createClient } from '@sanity/client';

const dry = process.argv.includes('--dry');

function readToken() {
  const envPath = path.resolve('.env');
  if (fs.existsSync(envPath)) {
    const m = fs.readFileSync(envPath, 'utf8').match(/^SANITY_WRITE_TOKEN=(.*)$/m);
    if (m && m[1].trim()) return m[1].trim();
  }
  const cfgPath = path.join(os.homedir(), '.config/sanity/config.json');
  if (fs.existsSync(cfgPath)) {
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (cfg.authToken) return cfg.authToken;
  }
  throw new Error('找不到 Sanity token（.env 的 SANITY_WRITE_TOKEN 或 Sanity 登录态）');
}

const client = createClient({
  projectId: '58mat7ul',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: false,
  token: readToken(),
});

function makeKey() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

const docs = await client.fetch('*[_type == "product" && defined(specs)]{_id, model, specs}');
let fixedDocs = 0;
let fixedItems = 0;

for (const doc of docs) {
  const specs = Array.isArray(doc.specs) ? doc.specs : [];
  const missing = specs.filter(s => !s || !s._key);
  if (!missing.length) continue;

  fixedDocs++;
  fixedItems += missing.length;
  console.log(`${dry ? '[预览]' : '[修复]'} ${doc.model}: ${missing.length}/${specs.length} 条缺 _key`);

  if (!dry) {
    const patched = specs.map(s => (s && s._key ? s : { ...(s || {}), _key: makeKey() }));
    await client.patch(doc._id).set({ specs: patched }).commit();
  }
}

console.log(`\n${dry ? '预览' : '完成'}：${fixedDocs} 个产品、${fixedItems} 条 specs ${dry ? '待修复' : '已补上 _key'}。`);
if (dry) console.log('去掉 --dry 正式执行。');
