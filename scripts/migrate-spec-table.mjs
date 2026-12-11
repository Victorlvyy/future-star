/**
 * 把 Sanity 里旧的两列 specs（label/value）迁移成新的多列 specTable。
 *
 * 转换规则：
 *   columns = [ {title:'Specification', width:200}, {title:'Value', width:560} ]
 *   rows    = specs.map(s => ({ cells: [s.label, s.value] }))
 *
 * 幂等：已有 specTable 的产品跳过（不覆盖后台手工改过的多列表）。
 * 产品文档 ID 形如 drafts.product-xxx 或 product-xxx，都能处理。
 *
 * 用法：
 *   node scripts/migrate-spec-table.mjs --dry   # 预览
 *   node scripts/migrate-spec-table.mjs          # 执行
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

function toSpecTable(specs) {
  const rows = (specs || [])
    .filter(s => s && typeof s === 'object')
    .map(s => ({
      _key: makeKey(),
      cells: [String(s.label ?? ''), String(s.value ?? '')],
    }));
  return {
    columns: [
      { _key: makeKey(), title: 'Specification', width: 200 },
      { _key: makeKey(), title: 'Value', width: 560 },
    ],
    rows,
  };
}

const docs = await client.fetch('*[_type == "product"]{_id, model, specs, specTable}');
console.log('产品总数:', docs.length);

let migrated = 0, skipped = 0, noSpecs = 0;
for (const d of docs) {
  if (d.specTable && Array.isArray(d.specTable.columns) && d.specTable.columns.length) {
    skipped++;
    continue;
  }
  if (!Array.isArray(d.specs) || !d.specs.length) {
    noSpecs++;
    continue;
  }
  const table = toSpecTable(d.specs);
  console.log(`${dry ? '[预览]' : '[迁移]'} ${d.model}: ${d.specs.length} 行 -> ${table.columns.length} 列`);
  if (!dry) {
    try {
      await client.patch(d._id).set({ specTable: table }).commit();
      migrated++;
    } catch (err) {
      console.error(`  失败 ${d.model}:`, err?.message || err);
    }
  }
}

console.log(`\n=== ${dry ? '预览' : '完成'}：迁移 ${dry ? docs.length - skipped - noSpecs : migrated} 个，跳过已有表格 ${skipped} 个，无规格 ${noSpecs} 个 ===`);
