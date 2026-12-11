/**
 * 把内置 5 个分类写入 Sanity 的 category 文档（幂等），
 * 让「自建分类」体系立刻可用。已存在的 value 不覆盖人工修改。
 * 用法：node scripts/setup-categories.mjs [--dry]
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

const BUILTIN = [
  { value: 'embedded', title: 'Embedded PC', i18nKey: 'cat.embedded', order: 10,
    description: 'Fanless box PCs and embedded boards for space-limited automation.' },
  { value: 'panel-pc', title: 'Panel PC', i18nKey: 'cat.panel-pc', order: 20,
    description: 'All-in-one touch panel PCs for HMI and control cabinets.' },
  { value: 'display', title: 'Industrial Display', i18nKey: 'cat.display', order: 30,
    description: 'Rugged industrial monitors and open-frame displays.' },
  { value: 'rackmount', title: 'Rackmount IPC', i18nKey: 'cat.rackmount', order: 40,
    description: '19-inch rackmount industrial computers for server rooms.' },
  { value: 'edge-ai', title: 'Edge AI PC', i18nKey: 'cat.edge-ai', order: 50,
    description: 'GPU / NPU platforms for edge AI inference and vision.' },
];

console.log(dry ? '=== DRY RUN ===' : '=== 写入内置分类 ===');
const existing = await client.fetch('*[_type == "category"]{_id, value}');
const byValue = new Map(existing.map(d => [d.value, d._id]));

let created = 0, skipped = 0, failed = 0;
for (const c of BUILTIN) {
  if (byValue.has(c.value)) {
    console.log(`  已存在，跳过：${c.title} (${c.value})`);
    skipped++;
    continue;
  }
  console.log(`  新建：${c.title} (${c.value})`);
  if (dry) { created++; continue; }
  let ok = false;
  for (let attempt = 0; attempt < 3 && !ok; attempt++) {
    try {
      await client.create({ _type: 'category', ...c });
      ok = true; created++;
    } catch (err) {
      console.log(`    第 ${attempt + 1} 次失败：${err?.code || err?.message || err}`);
      if (attempt < 2) await new Promise(r => setTimeout(r, 1500));
    }
  }
  if (!ok) failed++;
}
console.log(`结果：${dry ? '预览' : '已建'} ${created}，跳过 ${skipped}，失败 ${failed}`);
console.log(dry ? 'DRY RUN 结束，未写入' : '完成');
