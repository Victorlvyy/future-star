/**
 * 给已有的多列规格表补上表头样式字段（幂等）：
 *   headerMode   = 'merged'（整行合并为一个标题，不再显示 Value）
 *   mergedTitle  = 'Specification'
 *
 * 前端本身已对缺失字段做 merged 兜底；本脚本只是把值写进文档，
 * 让 Studio 里的自定义编辑器也能正确显示当前模式。
 *
 * 用法：node scripts/set-spec-header-mode.mjs [--dry]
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
  throw new Error('找不到 Sanity token');
}

const client = createClient({
  projectId: '58mat7ul', dataset: 'production', apiVersion: '2024-01-01',
  useCdn: false, token: readToken(),
});

console.log(dry ? '=== DRY RUN ===' : '=== 写入表头样式 ===');
const docs = await client.fetch('*[_type == "product" && defined(specTable)]{_id, specTable{headerMode, mergedTitle}}');
console.log(`含 specTable 的文档：${docs.length}`);

let patched = 0, skipped = 0, failed = 0;
for (const d of docs) {
  const hm = d.specTable?.headerMode;
  if (hm === 'merged' || hm === 'columns' || hm === 'none') {
    skipped++;
    continue;
  }
  console.log(`  ${d._id} -> merged / Specification`);
  if (dry) { patched++; continue; }
  let ok = false;
  for (let attempt = 0; attempt < 3 && !ok; attempt++) {
    try {
      await client.patch(d._id).set({ 'specTable.headerMode': 'merged', 'specTable.mergedTitle': 'Specification' }).commit();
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
