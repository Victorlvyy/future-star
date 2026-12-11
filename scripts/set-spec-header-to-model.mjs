/**
 * 把 Specifications 合并表头的标题设为对应产品型号（幂等）：
 *   specTable.mergedTitle = product.model
 *
 * 只改 headerMode 为 merged 的表（或不带 headerMode 的旧表），
 * 已经手改成自定义标题的表若与型号不同则跳过，不覆盖人工编辑。
 * 草稿文档（drafts.*）与发布文档一起处理，保证 Studio 里看到的一致。
 *
 * 用法：node scripts/set-spec-header-to-model.mjs [--dry] [--force]
 *   --dry    只预览不改
 *   --force  连自定义标题也强制改成型号
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createClient } from '@sanity/client';

const dry = process.argv.includes('--dry');
const force = process.argv.includes('--force');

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
  throw new Error('找不到 Sanity token');
}

const client = createClient({
  projectId: '58mat7ul', dataset: 'production', apiVersion: '2024-01-01',
  useCdn: false, token: readToken(),
});

console.log(dry ? '=== DRY RUN ===' : `=== 写入表头为产品型号${force ? '（强制覆盖）' : ''} ===`);
const docs = await client.fetch(
  '*[_type == "product" && defined(specTable) && defined(model)]{_id, model, "hm": specTable.headerMode, "mt": specTable.mergedTitle}'
);
console.log(`含 specTable 的文档：${docs.length}`);

let patched = 0, skipped = 0, failed = 0;
for (const d of docs) {
  const model = String(d.model || '').trim();
  if (!model) { skipped++; continue; }

  const mode = d.hm || 'merged';
  const title = String(d.mt ?? '').trim();

  // 非合并模式（per-column / none）不涉及合并表头，跳过
  if (mode !== 'merged') {
    console.log(`  ${d._id} 跳过（headerMode=${mode}）`);
    skipped++;
    continue;
  }
  // 已自定义标题且不等于型号：默认不覆盖人工编辑
  if (!force && title && title !== model && title !== 'Specification') {
    console.log(`  ${d._id} 跳过（自定义标题 "${title}"）`);
    skipped++;
    continue;
  }
  if (title === model) {
    console.log(`  ${d._id} 已是型号，跳过`);
    skipped++;
    continue;
  }

  console.log(`  ${d._id}: "${title || '(空)'}" -> "${model}"`);
  if (dry) { patched++; continue; }

  let ok = false;
  for (let attempt = 0; attempt < 3 && !ok; attempt++) {
    try {
      await client.patch(d._id).set({ 'specTable.mergedTitle': model }).commit();
      ok = true; patched++;
    } catch (err) {
      console.log(`    第 ${attempt + 1} 次失败：${err?.code || err?.message || err}`);
      if (attempt < 2) await new Promise(r => setTimeout(r, 1500));
    }
  }
  if (!ok) failed++;
}
console.log(`结果：${dry ? '预览' : '已更新'} ${patched}，跳过 ${skipped}，失败 ${failed}`);
console.log(dry ? 'DRY RUN 结束，未写入' : '完成');
