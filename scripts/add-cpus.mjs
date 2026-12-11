/**
 * 向 Sanity CPU Library 追加新型号（幂等，按 model 名去重）。
 *
 * 用法：
 *   node scripts/add-cpus.mjs --dry      # 只预览，不写入
 *   node scripts/add-cpus.mjs            # 创建尚不存在的型号
 *   node scripts/add-cpus.mjs --update   # 已存在的型号也用下面的字段覆盖更新
 *
 * 说明：本脚本只新增/更新 CPU 型号库文档，不会改动任何产品的 cpus 关联。
 * 型号加入后，在 Studio 打开产品 → Supported CPUs → 用筛选器勾选即可。
 * 规格为行业公开数据，若实际配置不同可在 Studio 里直接修改。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createClient } from '@sanity/client';

const dry = process.argv.includes('--dry');
const update = process.argv.includes('--update');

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
  throw new Error('找不到 Sanity token（检查 .env 的 SANITY_WRITE_TOKEN）');
}

const client = createClient({
  projectId: '58mat7ul',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: false,
  token: readToken(),
});

/**
 * 低功耗 T 系列（35W 基础功耗）适合无风扇整机；
 * NVIDIA Jetson AGX 系列适合 Edge AI 产品。
 * brand / generation / socket 仅用于 Studio 勾选时的筛选。
 */
const NEW_CPUS = [
  // ---- Intel 12th Gen T 系列（35W）----
  {
    model: 'Intel® Core™ i3-12100T', architecture: 'Alder Lake',
    graphics: 'Intel UHD Graphics 730', cores: '4 Cores / 8 Threads',
    frequency: '2.2 GHz (up to 4.1 GHz)', tdp: '35W',
    brand: 'Intel', generation: '12th Gen', socket: 'LGA1700', order: 40.5,
  },
  {
    model: 'Intel® Core™ i5-12400T', architecture: 'Alder Lake',
    graphics: 'Intel UHD Graphics 730', cores: '6 Cores / 12 Threads',
    frequency: '1.8 GHz (up to 4.2 GHz)', tdp: '35W',
    brand: 'Intel', generation: '12th Gen', socket: 'LGA1700', order: 41.5,
  },
  {
    model: 'Intel® Core™ i5-12500T', architecture: 'Alder Lake',
    graphics: 'Intel UHD Graphics 770', cores: '6 Cores / 12 Threads',
    frequency: '2.0 GHz (up to 4.4 GHz)', tdp: '35W',
    brand: 'Intel', generation: '12th Gen', socket: 'LGA1700', order: 41.7,
  },
  {
    // 用户指定：35W TDP 的 12700T
    model: 'Intel® Core™ i7-12700T', architecture: 'Alder Lake',
    graphics: 'Intel UHD Graphics 770', cores: '12 Cores / 20 Threads',
    frequency: '1.4 GHz (up to 4.7 GHz)', tdp: '35W',
    brand: 'Intel', generation: '12th Gen', socket: 'LGA1700', order: 42.5,
  },
  {
    model: 'Intel® Core™ i9-12900T', architecture: 'Alder Lake',
    graphics: 'Intel UHD Graphics 770', cores: '16 Cores / 24 Threads',
    frequency: '1.4 GHz (up to 4.9 GHz)', tdp: '35W',
    brand: 'Intel', generation: '12th Gen', socket: 'LGA1700', order: 43.5,
  },
  // ---- Intel 13th / 14th Gen T 系列（35W）----
  {
    model: 'Intel® Core™ i3-13100T', architecture: 'Raptor Lake',
    graphics: 'Intel UHD Graphics 730', cores: '4 Cores / 8 Threads',
    frequency: '2.5 GHz (up to 4.2 GHz)', tdp: '35W',
    brand: 'Intel', generation: '13th Gen', socket: 'LGA1700', order: 44.5,
  },
  {
    model: 'Intel® Core™ i5-13400T', architecture: 'Raptor Lake',
    graphics: 'Intel UHD Graphics 730', cores: '10 Cores / 16 Threads',
    frequency: '1.3 GHz (up to 4.4 GHz)', tdp: '35W',
    brand: 'Intel', generation: '13th Gen', socket: 'LGA1700', order: 45.5,
  },
  {
    model: 'Intel® Core™ i7-13700T', architecture: 'Raptor Lake',
    graphics: 'Intel UHD Graphics 770', cores: '16 Cores / 24 Threads',
    frequency: '1.4 GHz (up to 4.9 GHz)', tdp: '35W',
    brand: 'Intel', generation: '13th Gen', socket: 'LGA1700', order: 46.5,
  },
  {
    model: 'Intel® Core™ i5-14400T', architecture: 'Raptor Lake Refresh',
    graphics: 'Intel UHD Graphics 730', cores: '10 Cores / 16 Threads',
    frequency: '1.5 GHz (up to 4.5 GHz)', tdp: '35W',
    brand: 'Intel', generation: '14th Gen', socket: 'LGA1700', order: 49.5,
  },
  {
    model: 'Intel® Core™ i7-14700T', architecture: 'Raptor Lake Refresh',
    graphics: 'Intel UHD Graphics 770', cores: '20 Cores / 28 Threads',
    frequency: '1.3 GHz (up to 5.2 GHz)', tdp: '35W',
    brand: 'Intel', generation: '14th Gen', socket: 'LGA1700', order: 50.5,
  },
  // ---- NVIDIA Jetson AGX（Edge AI）----
  {
    // 用户指定：NVIDIA Jetson AGX
    model: 'NVIDIA® Jetson™ AGX Orin 32GB', architecture: 'NVIDIA Ampere',
    graphics: '1792-core NVIDIA Ampere GPU (56 Tensor cores)', cores: '8-core Arm Cortex-A78AE',
    frequency: '2.2 GHz', tdp: '15-40W',
    brand: 'NVIDIA', generation: 'Jetson AGX Orin', socket: 'Onboard (SoC)', order: 73,
  },
  {
    model: 'NVIDIA® Jetson™ AGX Orin 64GB', architecture: 'NVIDIA Ampere',
    graphics: '2048-core NVIDIA Ampere GPU (64 Tensor cores)', cores: '12-core Arm Cortex-A78AE',
    frequency: '2.2 GHz', tdp: '15-60W',
    brand: 'NVIDIA', generation: 'Jetson AGX Orin', socket: 'Onboard (SoC)', order: 74,
  },
  {
    model: 'NVIDIA® Jetson™ AGX Xavier', architecture: 'NVIDIA Volta',
    graphics: '512-core NVIDIA Volta GPU (64 Tensor cores)', cores: '8-core NVIDIA Carmel',
    frequency: '2.2 GHz', tdp: '10-30W',
    brand: 'NVIDIA', generation: 'Jetson AGX Xavier', socket: 'Onboard (SoC)', order: 75,
  },
];

console.log(dry ? '=== DRY RUN ===' : `=== 写入 CPU Library${update ? '（含覆盖更新）' : ''} ===`);

const existing = await client.fetch('*[_type == "cpu"]{_id, model}');
const byName = new Map(existing.map((d) => [String(d.model || '').trim(), d._id]));
console.log(`现有型号：${existing.length}，本次待处理：${NEW_CPUS.length}`);

let created = 0, updated = 0, skipped = 0, failed = 0, plannedCreate = 0, plannedUpdate = 0;

async function withRetry(fn, label) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await fn();
      return true;
    } catch (err) {
      console.log(`    ${label} 第 ${attempt + 1} 次失败：${err?.code || err?.message || err}`);
      if (attempt < 2) await new Promise((r) => setTimeout(r, 1500));
    }
  }
  return false;
}

for (const cpu of NEW_CPUS) {
  const id = byName.get(cpu.model);
  if (id && !update) {
    console.log(`  跳过（已存在）：${cpu.model}`);
    skipped++;
    continue;
  }
  console.log(`  ${id ? '更新' : '新建'}：${cpu.model} | ${cpu.tdp} | ${cpu.architecture}`);
  if (dry) {
    if (id) plannedUpdate++; else plannedCreate++;
    continue;
  }

  const ok = id
    ? await withRetry(() => client.patch(id).set(cpu).commit(), '更新')
    : await withRetry(() => client.create({ _type: 'cpu', ...cpu }), '创建');

  if (ok) {
    if (id) updated++; else created++;
  } else {
    console.log(`  ✗ 写入失败：${cpu.model}`);
    failed++;
  }
}

console.log(`结果：新建 ${dry ? plannedCreate : created}，更新 ${dry ? plannedUpdate : updated}，跳过 ${skipped}，失败 ${failed}`);
console.log(dry ? 'DRY RUN 结束，未写入' : '完成。Publish 后网站会自动重建；如需在前台展示，请在产品里勾选这些型号。');
