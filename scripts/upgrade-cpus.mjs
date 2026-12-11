/**
 * 一次性升级 CPU 型号库：
 * 1) model 字段改为带品牌商标的完整名（如 Intel® Core™ i5-12400）
 * 2) 新增 architecture（微架构代号）与 graphics（集成显卡）字段
 * 3) cores / frequency / socket 等中文参数改为英文
 * 4) brand/generation/socket 保留仅作后台筛选
 *
 * 幂等：按旧 model 名匹配文档；若 model 已含 ® 则视为已升级，跳过。
 * 用法：node scripts/upgrade-cpus.mjs [--dry]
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

// key = 现有 model 名；value = 升级后的完整字段
// 架构代号与核显型号为行业公开规格，请以实际配置为准在 Studio 里核对修改。
const UPGRADE = {
  'Celeron N5095':        { model: 'Intel® Celeron® N5095',        architecture: 'Jasper Lake',        graphics: 'Intel UHD Graphics (16 EU)', cores: '4 Cores / 4 Threads',  frequency: '2.0 GHz (up to 2.9 GHz)', socket: 'Onboard (BGA)' },
  'Celeron N5105':        { model: 'Intel® Celeron® N5105',        architecture: 'Jasper Lake',        graphics: 'Intel UHD Graphics (24 EU)', cores: '4 Cores / 4 Threads',  frequency: '2.0 GHz (up to 2.9 GHz)', socket: 'Onboard (BGA)' },
  'Celeron J6412':        { model: 'Intel® Celeron® J6412',        architecture: 'Elkhart Lake',       graphics: 'Intel UHD Graphics (16 EU)', cores: '4 Cores / 4 Threads',  frequency: '2.0 GHz (up to 2.6 GHz)', socket: 'Onboard (BGA)' },
  'Pentium N4200':        { model: 'Intel® Pentium® N4200',        architecture: 'Apollo Lake',        graphics: 'Intel HD Graphics 505',      cores: '4 Cores / 4 Threads',  frequency: '1.1 GHz (up to 2.5 GHz)', socket: 'Onboard (BGA)' },
  'Pentium Gold G6400':   { model: 'Intel® Pentium® Gold G6400',   architecture: 'Comet Lake',         graphics: 'Intel UHD Graphics 610',     cores: '2 Cores / 4 Threads',  frequency: '4.0 GHz',                  socket: 'LGA1200' },
  'Core i3-6100':         { model: 'Intel® Core™ i3-6100',         architecture: 'Skylake',            graphics: 'Intel HD Graphics 530',      cores: '2 Cores / 4 Threads',  frequency: '3.7 GHz',                  socket: 'LGA1151' },
  'Core i5-6500':         { model: 'Intel® Core™ i5-6500',         architecture: 'Skylake',            graphics: 'Intel HD Graphics 530',      cores: '4 Cores / 4 Threads',  frequency: '3.2 GHz (up to 3.6 GHz)', socket: 'LGA1151' },
  'Core i7-6700':         { model: 'Intel® Core™ i7-6700',         architecture: 'Skylake',            graphics: 'Intel HD Graphics 530',      cores: '4 Cores / 8 Threads',  frequency: '3.4 GHz (up to 4.0 GHz)', socket: 'LGA1151' },
  'Core i3-7100':         { model: 'Intel® Core™ i3-7100',         architecture: 'Kaby Lake',          graphics: 'Intel HD Graphics 630',      cores: '2 Cores / 4 Threads',  frequency: '3.9 GHz',                  socket: 'LGA1151' },
  'Core i5-7500':         { model: 'Intel® Core™ i5-7500',         architecture: 'Kaby Lake',          graphics: 'Intel HD Graphics 630',      cores: '4 Cores / 4 Threads',  frequency: '3.4 GHz (up to 3.8 GHz)', socket: 'LGA1151' },
  'Core i7-7700':         { model: 'Intel® Core™ i7-7700',         architecture: 'Kaby Lake',          graphics: 'Intel HD Graphics 630',      cores: '4 Cores / 8 Threads',  frequency: '3.6 GHz (up to 4.2 GHz)', socket: 'LGA1151' },
  'Core i3-8100':         { model: 'Intel® Core™ i3-8100',         architecture: 'Coffee Lake',        graphics: 'Intel UHD Graphics 630',     cores: '4 Cores / 4 Threads',  frequency: '3.6 GHz',                  socket: 'LGA1151' },
  'Core i5-8500':         { model: 'Intel® Core™ i5-8500',         architecture: 'Coffee Lake',        graphics: 'Intel UHD Graphics 630',     cores: '6 Cores / 6 Threads',  frequency: '3.0 GHz (up to 4.1 GHz)', socket: 'LGA1151' },
  'Core i7-8700':         { model: 'Intel® Core™ i7-8700',         architecture: 'Coffee Lake',        graphics: 'Intel UHD Graphics 630',     cores: '6 Cores / 12 Threads', frequency: '3.2 GHz (up to 4.6 GHz)', socket: 'LGA1151' },
  'Core i3-9100':         { model: 'Intel® Core™ i3-9100',         architecture: 'Coffee Lake Refresh', graphics: 'Intel UHD Graphics 630',     cores: '4 Cores / 4 Threads',  frequency: '3.6 GHz (up to 4.2 GHz)', socket: 'LGA1151' },
  'Core i5-9500':         { model: 'Intel® Core™ i5-9500',         architecture: 'Coffee Lake Refresh', graphics: 'Intel UHD Graphics 630',     cores: '6 Cores / 6 Threads',  frequency: '3.0 GHz (up to 4.4 GHz)', socket: 'LGA1151' },
  'Core i7-9700':         { model: 'Intel® Core™ i7-9700',         architecture: 'Coffee Lake Refresh', graphics: 'Intel UHD Graphics 630',     cores: '8 Cores / 8 Threads',  frequency: '3.0 GHz (up to 4.7 GHz)', socket: 'LGA1151' },
  'Core i3-10100':        { model: 'Intel® Core™ i3-10100',        architecture: 'Comet Lake',         graphics: 'Intel UHD Graphics 630',     cores: '4 Cores / 8 Threads',  frequency: '3.6 GHz (up to 4.3 GHz)', socket: 'LGA1200' },
  'Core i5-10500':        { model: 'Intel® Core™ i5-10500',        architecture: 'Comet Lake',         graphics: 'Intel UHD Graphics 630',     cores: '6 Cores / 12 Threads', frequency: '3.1 GHz (up to 4.5 GHz)', socket: 'LGA1200' },
  'Core i7-10700':        { model: 'Intel® Core™ i7-10700',        architecture: 'Comet Lake',         graphics: 'Intel UHD Graphics 630',     cores: '8 Cores / 16 Threads', frequency: '2.9 GHz (up to 4.8 GHz)', socket: 'LGA1200' },
  'Core i3-12100':        { model: 'Intel® Core™ i3-12100',        architecture: 'Alder Lake',         graphics: 'Intel UHD Graphics 730',     cores: '4 Cores / 8 Threads',  frequency: '3.3 GHz (up to 4.3 GHz)', socket: 'LGA1700' },
  'Core i5-12400':        { model: 'Intel® Core™ i5-12400',        architecture: 'Alder Lake',         graphics: 'Intel UHD Graphics 730',     cores: '6 Cores / 12 Threads', frequency: '2.5 GHz (up to 4.4 GHz)', socket: 'LGA1700' },
  'Core i7-12700':        { model: 'Intel® Core™ i7-12700',        architecture: 'Alder Lake',         graphics: 'Intel UHD Graphics 770',     cores: '12 Cores / 20 Threads',frequency: '2.1 GHz (up to 4.9 GHz)', socket: 'LGA1700' },
  'Core i9-12900':        { model: 'Intel® Core™ i9-12900',        architecture: 'Alder Lake',         graphics: 'Intel UHD Graphics 770',     cores: '16 Cores / 24 Threads',frequency: '2.4 GHz (up to 5.1 GHz)', socket: 'LGA1700' },
  'Core i3-13100':        { model: 'Intel® Core™ i3-13100',        architecture: 'Raptor Lake',        graphics: 'Intel UHD Graphics 730',     cores: '4 Cores / 8 Threads',  frequency: '3.4 GHz (up to 4.5 GHz)', socket: 'LGA1700' },
  'Core i5-13400':        { model: 'Intel® Core™ i5-13400',        architecture: 'Raptor Lake',        graphics: 'Intel UHD Graphics 730',     cores: '10 Cores / 16 Threads',frequency: '2.5 GHz (up to 4.6 GHz)', socket: 'LGA1700' },
  'Core i7-13700':        { model: 'Intel® Core™ i7-13700',        architecture: 'Raptor Lake',        graphics: 'Intel UHD Graphics 770',     cores: '16 Cores / 24 Threads',frequency: '2.1 GHz (up to 5.2 GHz)', socket: 'LGA1700' },
  'Core i9-13900':        { model: 'Intel® Core™ i9-13900',        architecture: 'Raptor Lake',        graphics: 'Intel UHD Graphics 770',     cores: '24 Cores / 32 Threads',frequency: '2.0 GHz (up to 5.6 GHz)', socket: 'LGA1700' },
  'Core i3-14100':        { model: 'Intel® Core™ i3-14100',        architecture: 'Raptor Lake Refresh', graphics: 'Intel UHD Graphics 730',     cores: '4 Cores / 8 Threads',  frequency: '3.5 GHz (up to 4.7 GHz)', socket: 'LGA1700' },
  'Core i5-14400':        { model: 'Intel® Core™ i5-14400',        architecture: 'Raptor Lake Refresh', graphics: 'Intel UHD Graphics 730',     cores: '10 Cores / 16 Threads',frequency: '2.5 GHz (up to 4.7 GHz)', socket: 'LGA1700' },
  'Core i7-14700':        { model: 'Intel® Core™ i7-14700',        architecture: 'Raptor Lake Refresh', graphics: 'Intel UHD Graphics 770',     cores: '20 Cores / 28 Threads',frequency: '2.1 GHz (up to 5.4 GHz)', socket: 'LGA1700' },
  'Core i9-14900':        { model: 'Intel® Core™ i9-14900',        architecture: 'Raptor Lake Refresh', graphics: 'Intel UHD Graphics 770',     cores: '24 Cores / 32 Threads',frequency: '2.0 GHz (up to 5.8 GHz)', socket: 'LGA1700' },
  'Core Ultra 5 125H':    { model: 'Intel® Core™ Ultra 5 125H',   architecture: 'Meteor Lake',        graphics: 'Intel Arc Graphics (7 Xe-cores)', cores: '14 Cores / 18 Threads', frequency: '3.6 GHz (up to 4.5 GHz)', socket: 'Onboard (BGA)' },
  'Core Ultra 5 125U':    { model: 'Intel® Core™ Ultra 5 125U',   architecture: 'Meteor Lake',        graphics: 'Intel Graphics (1.5 Xe-cores)', cores: '12 Cores / 14 Threads', frequency: '3.6 GHz (up to 4.3 GHz)', socket: 'Onboard (BGA)' },
  'Core Ultra 7 155H':    { model: 'Intel® Core™ Ultra 7 155H',   architecture: 'Meteor Lake',        graphics: 'Intel Arc Graphics (8 Xe-cores)', cores: '16 Cores / 22 Threads', frequency: '3.8 GHz (up to 4.8 GHz)', socket: 'Onboard (BGA)' },
  'NVIDIA Jetson Orin NX':{ model: 'NVIDIA® Jetson™ Orin NX',     architecture: 'NVIDIA Ampere',      graphics: '1024-core Ampere GPU (32 Tensor cores)', cores: '8-core Arm Cortex-A78AE', frequency: '2.0 GHz', socket: 'Onboard (SoC)' },
  'NVIDIA Jetson Orin Nano':{ model: 'NVIDIA® Jetson™ Orin Nano', architecture: 'NVIDIA Ampere',      graphics: '512-core Ampere GPU (16 Tensor cores)', cores: '6-core Arm Cortex-A78AE', frequency: '1.7 GHz', socket: 'Onboard (SoC)' },
  'ARM Cortex-A76':       { model: 'Arm Cortex-A76',              architecture: 'ARMv8-A',            graphics: '—', cores: '4 Cores / 4 Threads', frequency: '2.2 GHz', socket: 'Onboard (SoC)' },
};

console.log(dry ? '=== DRY RUN ===' : '=== 执行升级 ===');
const docs = await client.fetch('*[_type == "cpu"]{_id, model, architecture}');
console.log('现有 CPU 文档:', docs.length);

let updated = 0, skipped = 0, missing = 0;
for (const doc of docs) {
  const old = (doc.model || '').trim();
  if (old.includes('®')) { skipped++; continue; } // 已升级
  const patch = UPGRADE[old];
  if (!patch) {
    console.log('  ⚠ 未找到映射:', old);
    missing++;
    continue;
  }
  console.log(`  ${old} -> ${patch.model} | ${patch.architecture} | ${patch.graphics}`);
  if (!dry) {
    let ok = false;
    for (let attempt = 0; attempt < 3 && !ok; attempt++) {
      try {
        await client.patch(doc._id).set(patch).commit();
        ok = true;
        updated++;
      } catch (err) {
        console.log(`    第 ${attempt + 1} 次失败:`, err?.code || err?.message || err);
        if (attempt < 2) await new Promise(r => setTimeout(r, 1500));
      }
    }
    if (!ok) console.log('    ✗ 写入失败:', old);
  }
}
console.log(`结果：${dry ? '预览' : '已更新'} ${dry ? Object.keys(UPGRADE).length : updated} 个，已升级跳过 ${skipped} 个，未找到映射 ${missing} 个`);
console.log(dry ? 'DRY RUN 结束，未写入' : '升级完成');
