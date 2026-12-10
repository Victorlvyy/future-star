/**
 * 从原站 WooCommerce Store API 拉取产品真实图片，下载到本地并写回 Markdown 的 image 字段。
 *
 * 匹配策略（按优先级）：
 *   1. 本地 md 文件名 === 原站 product.slug（迁移脚本就是用 slug 命名的）
 *   2. model / title 归一化后匹配原站 sku / name
 *
 * 用法：
 *   node scripts/download-images.mjs --dry     # 只探测匹配，不下载不写文件
 *   node scripts/download-images.mjs           # 正式下载 + 写 image 字段
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const API = 'https://www.tpipc.com/wp-json/wc/store/v1/products';
const PRODUCT_DIR = path.resolve('src/content/products');
const IMG_DIR = path.resolve('public/images/products');
const DRY = process.argv.includes('--dry');

function normalize(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function fetchAll() {
  const all = [];
  let page = 1;
  while (true) {
    const res = await fetch(`${API}?per_page=100&page=${page}`, {
      headers: { 'User-Agent': 'Mozilla/5.0 image-migration' },
    });
    if (!res.ok) break;
    const batch = await res.json();
    if (!Array.isArray(batch) || !batch.length) break;
    all.push(...batch);
    if (batch.length < 100) break;
    page++;
  }
  return all;
}

function pickImage(product) {
  const imgs = product.images || [];
  if (!imgs.length) return null;
  // 优先 600x600 缩略图，其次原图（对文件名做 600x600 插值）
  const src = imgs[0].thumbnail || imgs[0].src;
  return src || null;
}

async function main() {
  console.log('Fetching product catalog...');
  const all = await fetchAll();
  console.log(`Fetched ${all.length} products.\n`);

  const bySlug = new Map(all.map(p => [p.slug, p]));
  const files = (await fs.readdir(PRODUCT_DIR)).filter(f => f.endsWith('.md'));

  let matched = 0, unmatched = 0, downloaded = 0;
  const report = [];

  for (const file of files) {
    const slug = path.basename(file, '.md');
    const fp = path.join(PRODUCT_DIR, file);
    const raw = await fs.readFile(fp, 'utf-8');
    const model = (raw.match(/^model:\s*"?(.*?)"?\s*$/m) || [])[1] || '';
    const title = (raw.match(/^title:\s*"?(.*?)"?\s*$/m) || [])[1] || '';

    // 匹配：slug 精确 → model/title 归一化
    let product = bySlug.get(slug);
    if (!product) {
      const nm = normalize(model), nt = normalize(title);
      product = all.find(p =>
        nm && (normalize(p.sku) === nm || normalize(p.name) === nm || normalize(p.name).includes(nm))
      ) || all.find(p => nt && normalize(p.name) === nt);
    }

    const imgUrl = product ? pickImage(product) : null;
    if (!imgUrl) {
      unmatched++;
      report.push(`  ✗ ${slug} (model ${model}) — 未匹配到图片`);
      continue;
    }
    matched++;
    const localPath = `/images/products/${slug}.png`;
    report.push(`  ✓ ${slug} <- ${product.name} | ${imgUrl.split('/').pop().slice(0, 40)}`);

    if (DRY) continue;

    // 下载（URL 可能含中文，逐段编码）
    const encoded = imgUrl.split('/').map((seg, i) => i < 3 ? seg : encodeURIComponent(seg)).join('/');
    const res = await fetch(encoded, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) {
      report.push(`      ! 下载失败 HTTP ${res.status}`);
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.mkdir(IMG_DIR, { recursive: true });
    await fs.writeFile(path.join(IMG_DIR, `${slug}.png`), buf);
    downloaded++;

    // 写回 image 字段（已存在则替换，否则插到 datasheet 前）
    let out = raw;
    if (/^image:\s*/m.test(out)) {
      out = out.replace(/^image:\s*.*$/m, `image: "${localPath}"`);
    } else {
      out = out.replace(/^(datasheet:)/m, `image: "${localPath}"\n$1`);
    }
    await fs.writeFile(fp, out, 'utf-8');
  }

  console.log(report.join('\n'));
  console.log(`\n${DRY ? 'DRY RUN' : 'DONE'}: ${matched}/${files.length} matched, ${downloaded} downloaded, ${unmatched} unmatched.`);
}

main().catch(err => { console.error(err); process.exit(1); });
