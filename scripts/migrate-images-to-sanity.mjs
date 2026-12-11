/**
 * 把 public/images/products 下的产品图上传到 Sanity 资产库，并把每个 product 文档的
 * image 字段从本地路径字符串改成 Sanity image 资产引用。
 *
 * 幂等：已经迁移过（image 是含 asset._ref 的对象）的产品会跳过。
 * 用法：
 *   node scripts/migrate-images-to-sanity.mjs --dry   # 只预览，不上传不写库
 *   node scripts/migrate-images-to-sanity.mjs         # 正式迁移
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@sanity/client';

const DRY = process.argv.includes('--dry');
const IMG_DIR = path.resolve('public/images/products');

async function loadEnv() {
  const env = {};
  try {
    const text = await fs.readFile(path.resolve('.env'), 'utf-8');
    for (const line of text.split('\n')) {
      const m = line.match(/^\s*([\w_]+)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  } catch {}
  return env;
}

async function main() {
  const env = await loadEnv();
  if (!env.SANITY_PROJECT_ID || !env.SANITY_WRITE_TOKEN) {
    console.error('请先在 .env 配置 SANITY_PROJECT_ID 和 SANITY_WRITE_TOKEN');
    process.exit(1);
  }
  const client = createClient({
    projectId: env.SANITY_PROJECT_ID,
    dataset: env.SANITY_DATASET || 'production',
    apiVersion: '2024-01-01',
    token: env.SANITY_WRITE_TOKEN,
    useCdn: false,
  });

  const docs = await client.fetch(`*[_type == "product"]{ _id, name, model, image }`);
  console.log(`Found ${docs.length} products in Sanity.\n`);

  let uploaded = 0, skipped = 0, missing = 0, failed = 0;

  for (const doc of docs) {
    const current = doc.image;

    // 已是 Sanity 资产对象 → 跳过（幂等）
    if (current && typeof current === 'object' && current.asset?._ref) {
      console.log(`  = ${doc.name || doc.model}: already a Sanity asset, skip`);
      skipped++;
      continue;
    }

    // 取出旧路径字符串，例如 /images/products/ibox-601-gt-pro.png
    const imagePath = typeof current === 'string' ? current : '';
    if (!imagePath) {
      console.log(`  - ${doc.name || doc.model}: no image, skip`);
      skipped++;
      continue;
    }

    const filename = path.basename(imagePath);
    const localPath = path.join(IMG_DIR, filename);

    let buffer;
    try {
      buffer = await fs.readFile(localPath);
    } catch {
      console.warn(`  ! ${doc.name || doc.model}: local file missing: ${filename}`);
      missing++;
      continue;
    }

    if (DRY) {
      console.log(`  [dry] ${doc.name || doc.model}: would upload ${filename} (${(buffer.length / 1024).toFixed(0)} KB)`);
      uploaded++;
      continue;
    }

    try {
      const asset = await client.assets.upload('image', buffer, { filename });
      await client.patch(doc._id).set({
        image: {
          _type: 'image',
          asset: { _type: 'reference', _ref: asset._id },
          alt: doc.model || doc.name || filename.replace(/\.[^.]+$/, ''),
        },
      }).commit();
      console.log(`  ✓ ${doc.name || doc.model}: uploaded ${filename} -> ${asset._id}`);
      uploaded++;
    } catch (err) {
      console.warn(`  ✗ ${doc.name || doc.model}: ${err.message}`);
      failed++;
    }
  }

  console.log(`\n${DRY ? '[dry] ' : ''}Uploaded ${uploaded}, skipped ${skipped}, missing ${missing}, failed ${failed}.`);
  if (!DRY && failed === 0) {
    console.log('\n迁移完成。现在可以：');
    console.log('  1. 重新部署 Studio（schema 已改为 image 类型）');
    console.log('  2. 重新构建网站，验证图片来自 Sanity CDN（URL 含 cdn.sanity.io）');
  }
}

main().catch(err => { console.error(err); process.exit(1); });
