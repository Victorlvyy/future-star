/**
 * 从原站抓取产品 datasheet PDF，上传到 Sanity 资产库，并把 product 文档的
 * datasheet 字段从占位路径字符串改成 Sanity file 资产引用。
 *
 * 匹配策略：
 *   1. 抓原站产品页 https://www.tpipc.com/product/{slug}/ 里的 .pdf 直链
 *   2. 抓原站下载中心 https://www.tpipc.com/download/ 里的 PDF，按型号名模糊匹配
 *   3. 找不到 PDF 的产品：清空 datasheet 字段（下载按钮会自动隐藏）
 *
 * 幂等：已有 file 资产引用的产品跳过。支持 --dry 预览。
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@sanity/client';

const DRY = process.argv.includes('--dry');
const SITE = 'https://www.tpipc.com';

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

function norm(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 pdf-migration' } });
  if (!res.ok) return '';
  return res.text();
}

function extractPdfs(html) {
  return [...new Set(html.match(/https?:\/\/[^"' <>\\]+\.pdf/gi) || [])];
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

  const docs = await client.fetch('*[_type=="product"]{_id,model,datasheet}');
  console.log(`Found ${docs.length} products in Sanity.\n`);

  // 抓下载中心的 PDF 清单，按型号匹配兜底
  console.log('Fetching original download center...');
  const centerHtml = await fetchText(`${SITE}/download/`);
  const centerPdfs = extractPdfs(centerHtml);
  console.log(`  ${centerPdfs.length} PDFs in download center.\n`);

  let uploaded = 0, cleared = 0, skipped = 0, failed = 0;

  for (const doc of docs) {
    // 已是 file 资产 → 跳过（幂等）
    if (doc.datasheet && typeof doc.datasheet === 'object' && doc.datasheet.asset?._ref) {
      console.log(`  = ${doc.model}: already a Sanity file asset, skip`);
      skipped++;
      continue;
    }

    const slug = doc._id.replace(/^product-/, '');

    // 来源 1：产品页直链
    const productHtml = await fetchText(`${SITE}/product/${slug}/`);
    let pdfUrl = extractPdfs(productHtml)[0] || null;

    // 来源 2：下载中心按型号模糊匹配
    if (!pdfUrl) {
      const key = norm(doc.model);
      pdfUrl = centerPdfs.find((u) => {
        const fname = norm(u.split('/').pop());
        const base = fname.replace(/pdf$/, '');
        return (base.includes(key) || key.includes(base)) && base.length > 6;
      }) || null;
    }

    if (!pdfUrl) {
      // 原站没有 PDF → 清空占位路径，让下载按钮隐藏
      if (!DRY) {
        await client.patch(doc._id).unset(['datasheet']).commit();
      }
      console.log(`  - ${doc.model}: no PDF found, ${DRY ? 'would clear' : 'cleared'} datasheet`);
      cleared++;
      continue;
    }

    if (DRY) {
      console.log(`  [dry] ${doc.model}: would upload ${pdfUrl.split('/').pop()}`);
      uploaded++;
      continue;
    }

    try {
      const res = await fetch(pdfUrl, { headers: { 'User-Agent': 'Mozilla/5.0 pdf-migration' } });
      if (!res.ok) throw new Error(`download HTTP ${res.status}`);
      const buffer = Buffer.from(await res.arrayBuffer());
      const filename = decodeURIComponent(pdfUrl.split('/').pop());
      const asset = await client.assets.upload('file', buffer, { filename });
      await client.patch(doc._id).set({
        datasheet: { _type: 'file', asset: { _type: 'reference', _ref: asset._id } },
      }).commit();
      console.log(`  ✓ ${doc.model}: uploaded ${filename} (${(buffer.length / 1024).toFixed(0)} KB) -> ${asset._id}`);
      uploaded++;
    } catch (err) {
      console.warn(`  ✗ ${doc.model}: ${err.message}`);
      failed++;
    }
  }

  console.log(`\n${DRY ? '[dry] ' : ''}Uploaded ${uploaded}, cleared ${cleared}, skipped ${skipped}, failed ${failed}.`);
}

main().catch((err) => { console.error(err); process.exit(1); });
