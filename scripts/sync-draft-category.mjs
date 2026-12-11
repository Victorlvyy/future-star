/**
 * 修复「后台改了分类、网站没变」的历史数据：
 * 扫描所有 product，找出草稿(drafts.*)与发布态 category 不一致的，
 * 把草稿的 category 同步写入发布态，使前台立即生效。
 *
 * 用法：
 *   node scripts/sync-draft-category.mjs --dry   # 只预览
 *   node scripts/sync-draft-category.mjs         # 执行
 */
import fs from 'node:fs';
import { createClient } from '@sanity/client';

const token = fs.readFileSync('.env', 'utf8').match(/^SANITY_WRITE_TOKEN=(.*)$/m)?.[1]?.trim();
if (!token) throw new Error('缺少 SANITY_WRITE_TOKEN');
const dry = process.argv.includes('--dry');

const client = createClient({
  projectId: '58mat7ul',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: false,
  token,
});

// 草稿与发布态按 model 配对
const docs = await client.fetch(`*[_type == "product"]{_id, model, category}`);
const published = new Map();
const drafts = new Map();
for (const d of docs) {
  if (d._id.startsWith('drafts.')) drafts.set(d._id.slice(7), d);
  else published.set(d._id, d);
}

let fixed = 0;
for (const [id, draft] of drafts) {
  const pub = published.get(id);
  if (!pub) continue; // 尚未发布过的产品，无需同步
  const dCat = draft.category || '';
  const pCat = pub.category || '';
  if (dCat === pCat) continue;
  console.log(`${dry ? '[预览] ' : ''}同步分类: ${draft.model} | ${id}`);
  console.log(`   草稿: ${dCat || '(空)'}  →  发布态(旧): ${pCat || '(空)'}`);
  if (!dry) {
    await client.patch(id).set({ category: draft.category ?? null }).commit();
    fixed++;
  }
}
console.log(dry ? '预览完成（未写入）' : `已同步 ${fixed} 个产品的发布态分类`);
