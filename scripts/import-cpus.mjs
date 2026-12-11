/**
 * 建立 CPU 型号库（种子数据）并按现有规格文本把型号关联到产品。
 * 幂等：型号按 model 名去重，已存在则跳过；产品 cpus 字段会覆盖为本脚本计算出的关联。
 *
 * 用法：
 *   node scripts/import-cpus.mjs --dry   # 预览将创建的型号与关联
 *   node scripts/import-cpus.mjs          # 执行
 *
 * 注意：大批量写入前先暂停 Sanity webhook，执行完再恢复，避免触发大量重建。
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
  projectId: '58mat7ul',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: false,
  token: readToken(),
});

// 种子 CPU 型号库。参数取行业常见值，仅作起点，可在 Studio 里随时修改。
// brand / generation / socket 是后台筛选维度，务必准确。
const SEED_CPUS = [
  // Intel Celeron / Pentium（低端嵌入式常用）
  { model: 'Celeron N5095', brand: 'Intel', generation: 'Jasper Lake', socket: '板载 (BGA)', cores: '4 核 / 4 线程', frequency: '2.0 GHz (睿频 2.9 GHz)', tdp: '15W', order: 10 },
  { model: 'Celeron N5105', brand: 'Intel', generation: 'Jasper Lake', socket: '板载 (BGA)', cores: '4 核 / 4 线程', frequency: '2.0 GHz (睿频 2.9 GHz)', tdp: '10W', order: 11 },
  { model: 'Celeron J6412', brand: 'Intel', generation: 'Elkhart Lake', socket: '板载 (BGA)', cores: '4 核 / 4 线程', frequency: '2.0 GHz (睿频 2.6 GHz)', tdp: '10W', order: 12 },
  { model: 'Pentium N4200', brand: 'Intel', generation: 'Apollo Lake', socket: '板载 (BGA)', cores: '4 核 / 4 线程', frequency: '1.1 GHz (睿频 2.5 GHz)', tdp: '6W', order: 13 },
  { model: 'Pentium Gold G6400', brand: 'Intel', generation: '10th Gen', socket: 'LGA1200', cores: '2 核 / 4 线程', frequency: '4.0 GHz', tdp: '58W', order: 14 },

  // Intel 6-10 代 Core（规格里提到 6/7/8/9/10th Gen）
  { model: 'Core i3-6100', brand: 'Intel', generation: '6th Gen', socket: 'LGA1151', cores: '2 核 / 4 线程', frequency: '3.7 GHz', tdp: '51W', order: 20 },
  { model: 'Core i5-6500', brand: 'Intel', generation: '6th Gen', socket: 'LGA1151', cores: '4 核 / 4 线程', frequency: '3.2 GHz (睿频 3.6 GHz)', tdp: '65W', order: 21 },
  { model: 'Core i7-6700', brand: 'Intel', generation: '6th Gen', socket: 'LGA1151', cores: '4 核 / 8 线程', frequency: '3.4 GHz (睿频 4.0 GHz)', tdp: '65W', order: 22 },
  { model: 'Core i3-7100', brand: 'Intel', generation: '7th Gen', socket: 'LGA1151', cores: '2 核 / 4 线程', frequency: '3.9 GHz', tdp: '51W', order: 23 },
  { model: 'Core i5-7500', brand: 'Intel', generation: '7th Gen', socket: 'LGA1151', cores: '4 核 / 4 线程', frequency: '3.4 GHz (睿频 3.8 GHz)', tdp: '65W', order: 24 },
  { model: 'Core i7-7700', brand: 'Intel', generation: '7th Gen', socket: 'LGA1151', cores: '4 核 / 8 线程', frequency: '3.6 GHz (睿频 4.2 GHz)', tdp: '65W', order: 25 },
  { model: 'Core i3-8100', brand: 'Intel', generation: '8th Gen', socket: 'LGA1151', cores: '4 核 / 4 线程', frequency: '3.6 GHz', tdp: '65W', order: 26 },
  { model: 'Core i5-8500', brand: 'Intel', generation: '8th Gen', socket: 'LGA1151', cores: '6 核 / 6 线程', frequency: '3.0 GHz (睿频 4.1 GHz)', tdp: '65W', order: 27 },
  { model: 'Core i7-8700', brand: 'Intel', generation: '8th Gen', socket: 'LGA1151', cores: '6 核 / 12 线程', frequency: '3.2 GHz (睿频 4.6 GHz)', tdp: '65W', order: 28 },
  { model: 'Core i3-9100', brand: 'Intel', generation: '9th Gen', socket: 'LGA1151', cores: '4 核 / 4 线程', frequency: '3.6 GHz (睿频 4.2 GHz)', tdp: '65W', order: 29 },
  { model: 'Core i5-9500', brand: 'Intel', generation: '9th Gen', socket: 'LGA1151', cores: '6 核 / 6 线程', frequency: '3.0 GHz (睿频 4.4 GHz)', tdp: '65W', order: 30 },
  { model: 'Core i7-9700', brand: 'Intel', generation: '9th Gen', socket: 'LGA1151', cores: '8 核 / 8 线程', frequency: '3.0 GHz (睿频 4.7 GHz)', tdp: '65W', order: 31 },
  { model: 'Core i3-10100', brand: 'Intel', generation: '10th Gen', socket: 'LGA1200', cores: '4 核 / 8 线程', frequency: '3.6 GHz (睿频 4.3 GHz)', tdp: '65W', order: 32 },
  { model: 'Core i5-10500', brand: 'Intel', generation: '10th Gen', socket: 'LGA1200', cores: '6 核 / 12 线程', frequency: '3.1 GHz (睿频 4.5 GHz)', tdp: '65W', order: 33 },
  { model: 'Core i7-10700', brand: 'Intel', generation: '10th Gen', socket: 'LGA1200', cores: '8 核 / 16 线程', frequency: '2.9 GHz (睿频 4.8 GHz)', tdp: '65W', order: 34 },

  // Intel 12-14 代 Core（规格里提到 12/13/14th Gen，i3/i5/i7/i9）
  { model: 'Core i3-12100', brand: 'Intel', generation: '12th Gen', socket: 'LGA1700', cores: '4 核 / 8 线程', frequency: '3.3 GHz (睿频 4.3 GHz)', tdp: '60W', order: 40 },
  { model: 'Core i5-12400', brand: 'Intel', generation: '12th Gen', socket: 'LGA1700', cores: '6 核 / 12 线程', frequency: '2.5 GHz (睿频 4.4 GHz)', tdp: '65W', order: 41 },
  { model: 'Core i7-12700', brand: 'Intel', generation: '12th Gen', socket: 'LGA1700', cores: '12 核 / 20 线程', frequency: '2.1 GHz (睿频 4.9 GHz)', tdp: '65W', order: 42 },
  { model: 'Core i9-12900', brand: 'Intel', generation: '12th Gen', socket: 'LGA1700', cores: '16 核 / 24 线程', frequency: '2.4 GHz (睿频 5.1 GHz)', tdp: '65W', order: 43 },
  { model: 'Core i3-13100', brand: 'Intel', generation: '13th Gen', socket: 'LGA1700', cores: '4 核 / 8 线程', frequency: '3.4 GHz (睿频 4.5 GHz)', tdp: '60W', order: 44 },
  { model: 'Core i5-13400', brand: 'Intel', generation: '13th Gen', socket: 'LGA1700', cores: '10 核 / 16 线程', frequency: '2.5 GHz (睿频 4.6 GHz)', tdp: '65W', order: 45 },
  { model: 'Core i7-13700', brand: 'Intel', generation: '13th Gen', socket: 'LGA1700', cores: '16 核 / 24 线程', frequency: '2.1 GHz (睿频 5.2 GHz)', tdp: '65W', order: 46 },
  { model: 'Core i9-13900', brand: 'Intel', generation: '13th Gen', socket: 'LGA1700', cores: '24 核 / 32 线程', frequency: '2.0 GHz (睿频 5.6 GHz)', tdp: '65W', order: 47 },
  { model: 'Core i3-14100', brand: 'Intel', generation: '14th Gen', socket: 'LGA1700', cores: '4 核 / 8 线程', frequency: '3.5 GHz (睿频 4.7 GHz)', tdp: '60W', order: 48 },
  { model: 'Core i5-14400', brand: 'Intel', generation: '14th Gen', socket: 'LGA1700', cores: '10 核 / 16 线程', frequency: '2.5 GHz (睿频 4.7 GHz)', tdp: '65W', order: 49 },
  { model: 'Core i7-14700', brand: 'Intel', generation: '14th Gen', socket: 'LGA1700', cores: '20 核 / 28 线程', frequency: '2.1 GHz (睿频 5.4 GHz)', tdp: '65W', order: 50 },
  { model: 'Core i9-14900', brand: 'Intel', generation: '14th Gen', socket: 'LGA1700', cores: '24 核 / 32 线程', frequency: '2.0 GHz (睿频 5.8 GHz)', tdp: '65W', order: 51 },

  // Intel Core Ultra（规格里提到 Ultra 5 125H / 125U）
  { model: 'Core Ultra 5 125H', brand: 'Intel', generation: 'Ultra 5', socket: '板载 (BGA)', cores: '14 核 / 18 线程', frequency: '3.6 GHz (睿频 4.5 GHz)', tdp: '28W', order: 60 },
  { model: 'Core Ultra 5 125U', brand: 'Intel', generation: 'Ultra 5', socket: '板载 (BGA)', cores: '12 核 / 14 线程', frequency: '3.6 GHz (睿频 4.3 GHz)', tdp: '15W', order: 61 },
  { model: 'Core Ultra 7 155H', brand: 'Intel', generation: 'Ultra 7', socket: '板载 (BGA)', cores: '16 核 / 22 线程', frequency: '3.8 GHz (睿频 4.8 GHz)', tdp: '28W', order: 62 },

  // ARM / NVIDIA Jetson（AI box 规格里提到）
  { model: 'NVIDIA Jetson Orin NX', brand: 'NVIDIA', generation: 'Jetson Orin', socket: '板载 (SoC)', cores: '8 核 ARM Cortex-A78AE', frequency: '2.0 GHz', tdp: '10-25W', order: 70 },
  { model: 'NVIDIA Jetson Orin Nano', brand: 'NVIDIA', generation: 'Jetson Orin', socket: '板载 (SoC)', cores: '6 核 ARM Cortex-A78AE', frequency: '1.7 GHz', tdp: '7-15W', order: 71 },
  { model: 'ARM Cortex-A76', brand: 'ARM', generation: 'ARMv8', socket: '板载 (SoC)', cores: '4 核 / 4 线程', frequency: '2.2 GHz', tdp: '—', order: 72 },
];

// 按产品型号关键词决定关联哪些型号（基于现有 Processor/CPU 规格文本）
function cpusForModel(model) {
  const m = model.toUpperCase();
  const pick = (pred) => SEED_CPUS.filter(pred).map(c => c.model);
  const out = new Set();
  const add = (names) => names.forEach(n => out.add(n));

  if (m.includes('JETSON') || m.includes('AIBOX')) {
    if (m.includes('205')) add(pick(c => c.brand === 'NVIDIA' && c.model.includes('Orin NX')));
    else add(pick(c => c.brand === 'NVIDIA' || c.brand === 'ARM'));
  }
  if (m.includes('AEOLUS-4282')) add(pick(c => c.model === 'Celeron N5095' || c.model.startsWith('Core Ultra')));
  if (m.includes('AEOLUS-TL9')) add(pick(c => c.generation === '8th Gen' || c.generation === '9th Gen'));
  if (m.includes('IBOX-105SBC')) add(pick(c => c.brand === 'Intel' && c.model.startsWith('Celeron')));
  if (m.includes('IBOX-601-GT-PRO')) add(pick(c => c.generation === '12th Gen' || c.generation === '13th Gen' || c.generation === '14th Gen'));
  if (m.includes('IBOX-601-9L2C')) add(pick(c => ['6th Gen', '7th Gen', '8th Gen', '9th Gen'].includes(c.generation)));
  if (m.includes('IPPC-205SBC-12TH-15W')) add(pick(c => c.generation === '12th Gen' && ['Core i3-12100', 'Core i5-12400', 'Core i7-12700'].includes(c.model)));
  if (m.includes('IPPC-205SBC-12TH')) add(pick(c => c.generation === '12th Gen'));
  if (m.includes('RMPC-610E-Q1752-1')) add(pick(c => c.brand === 'Intel' && (c.model.startsWith('Celeron') || c.model.startsWith('Pentium') || c.generation === '10th Gen')));
  else if (m.includes('RMPC-610E-Q1752')) add(pick(c => c.brand === 'Intel' && (c.model.startsWith('Celeron') || c.model.startsWith('Pentium') || ['6th Gen', '7th Gen', '8th Gen', '9th Gen'].includes(c.generation))));

  return [...out];
}

console.log(dry ? '=== DRY RUN ===' : '=== 执行导入 ===');

// 1) 建型号库（按 model 名去重）
const existing = await client.fetch('*[_type == "cpu"]{_id, model}');
const byName = new Map(existing.map(d => [d.model, d._id]));
const modelToId = new Map(byName);

let created = 0;
for (const cpu of SEED_CPUS) {
  if (byName.has(cpu.model)) continue;
  if (dry) {
    modelToId.set(cpu.model, 'dry-' + created); // 临时 ID，仅用于预览关联
    console.log('  将创建型号:', cpu.model);
    created++;
    continue;
  }
  const doc = await client.create({ _type: 'cpu', ...cpu });
  modelToId.set(cpu.model, doc._id);
  created++;
}
console.log(`型号库：现有 ${existing.length}，新建 ${created}，总计 ${modelToId.size}`);

// 2) 关联产品
const products = await client.fetch('*[_type == "product"]{_id, model}');
const patches = [];
for (const p of products) {
  const names = cpusForModel(p.model);
  const refs = names.map((n) => {
    const id = modelToId.get(n);
    return id ? { _key: Math.random().toString(36).slice(2, 10), _type: 'reference', _ref: id } : null;
  }).filter(Boolean);
  if (!refs.length) continue;
  console.log(`  ${p.model} -> ${names.length} 个型号`);
  patches.push(client.patch(p._id).set({ cpus: refs }));
}
let linked = 0;
if (!dry) {
  for (const p of products) {
    const names = cpusForModel(p.model);
    if (!names.length) continue;
    const refs = names.map((n) => {
      const id = modelToId.get(n);
      return id ? { _key: Math.random().toString(36).slice(2, 10), _type: 'reference', _ref: id } : null;
    }).filter(Boolean);
    if (!refs.length) continue;
    let ok = false;
    for (let attempt = 0; attempt < 3 && !ok; attempt++) {
      try {
        await client.patch(p._id).set({ cpus: refs }).commit();
        ok = true;
        linked++;
      } catch (err) {
        console.log(`  ${p.model} 第 ${attempt + 1} 次失败：${err?.code || err?.message || err}`);
        if (attempt < 2) await new Promise(r => setTimeout(r, 1500));
      }
    }
    if (!ok) console.log(`  ✗ ${p.model} 关联失败，稍后可重跑本脚本`);
  }
}
console.log(`产品关联：${dry ? '预览' : linked} 个产品已更新`);
console.log(dry ? 'DRY RUN 结束，未写入' : '导入完成');
