/**
 * 把 src/content/products/*.md 导入到 Sanity。
 * 用法：先在项目根目录 .env 里配置 SANITY_PROJECT_ID / SANITY_DATASET / SANITY_WRITE_TOKEN，
 * 然后运行：node scripts/import-to-sanity.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@sanity/client';

// 读取 .env（简单解析，无需 dotenv 依赖）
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

// 极简 YAML frontmatter 解析（覆盖本项目用到的字段类型）
function parseFrontmatter(raw) {
  const fm = {};
  const lines = raw.split('\n');
  let i = 1;
  let currentList = null;
  let currentObj = null;
  while (i < lines.length && lines[i].trim() !== '---') {
    const line = lines[i];
    const listMatch = line.match(/^\s*-\s+(.*)$/);
    const kvMatch = line.match(/^([a-zA-Z]+):\s*(.*)$/);
    const nestedKv = line.match(/^\s{2,}([a-zA-Z]+):\s*(.*)$/);
    if (listMatch && currentList) {
      currentList.push(listMatch[1].replace(/^"|"$/g, ''));
    } else if (nestedKv && currentObj) {
      currentObj[nestedKv[1]] = nestedKv[2].replace(/^"|"$/g, '');
    } else if (kvMatch) {
      const key = kvMatch[1];
      const val = kvMatch[2].trim();
      if (val === '' && (key === 'features' || key === 'tags')) {
        fm[key] = [];
        currentList = fm[key]; currentObj = null;
      } else if (val === '' && key === 'specs') {
        fm[key] = []; currentObj = null;
        currentList = null;
      } else if (/^(true|false)$/.test(val)) {
        fm[key] = val === 'true'; currentList = null; currentObj = null;
      } else if (/^\d+$/.test(val)) {
        fm[key] = parseInt(val, 10); currentList = null; currentObj = null;
      } else if (/^\[.*\]$/.test(val) && (key === 'tags' || key === 'features')) {
        // 手写样例里 tags/features 用 JSON 数组格式，如 ["Fanless", "Multi-COM"]
        try { fm[key] = JSON.parse(val); } catch { fm[key] = [val]; }
        currentList = null; currentObj = null;
      } else {
        fm[key] = val.replace(/^"|"$/g, ''); currentList = null; currentObj = null;
      }
    } else if (line.includes('label:') && fm.specs) {
      // specs 数组对象的起始行形如 "  - label: "xxx"" —— 上面 nestedKv 已处理 key，这里补对象
      const m = line.match(/-\s*label:\s*(.*)/);
      if (m) { fm.specs.push({ label: m[1].replace(/^"|"$/g, '') }); currentObj = fm.specs[fm.specs.length - 1]; currentList = null; }
    }
    i++;
  }
  // 正文（--- 之后）
  const body = lines.slice(i + 1).join('\n').trim();
  return { fm, body };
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

  const dir = path.resolve('src/content/products');
  const files = (await fs.readdir(dir)).filter(f => f.endsWith('.md'));
  console.log(`Found ${files.length} markdown files.`);

  let ok = 0;
  for (const file of files) {
    const raw = await fs.readFile(path.join(dir, file), 'utf-8');
    const { fm, body } = parseFrontmatter(raw);
    if (!fm.title) { console.warn(`  skip ${file}: no title`); continue; }
    const slug = path.basename(file, '.md');
    const doc = {
      _type: 'product',
      slug: { _type: 'slug', current: slug },
      name: fm.title,
      model: fm.model || fm.title,
      category: fm.category || 'embedded',
      series: fm.series || '',
      summary: fm.summary || '',
      features: fm.features || [],
      specs: fm.specs || [],
      tags: fm.tags || [],
      featured: Boolean(fm.featured),
      order: fm.order || 50,
      overview: body,
      // image / datasheet 已迁移到 Sanity 资产库；重跑导入时保留现有资产，不写回占位路径。
    };
    const existing = await client.fetch(`*[_id == $id][0]{ image, datasheet, coverImage, images }`, { id: `product-${slug}` });
    if (existing?.datasheet?.asset?._ref) {
      doc.datasheet = existing.datasheet; // 保留已上传的 PDF 资产
    }
    if (existing?.coverImage?.asset?._ref) {
      doc.coverImage = existing.coverImage; // 保留首页封面图
    }
    if (Array.isArray(existing?.images) && existing.images.length) {
      doc.images = existing.images; // 保留详情图组（最多 6 张）
    }
    if (existing?.image?.asset?._ref) {
      doc.image = existing.image; // 保留旧图片资产
      if (!doc.coverImage) doc.coverImage = existing.image;
      if (!doc.images) doc.images = [{ ...existing.image, _key: 'detail-image-0' }];
    } else if (fm.image) {
      try {
        const localPath = path.resolve('public', fm.image.replace(/^\//, ''));
        const buffer = await fs.readFile(localPath);
        const asset = await client.assets.upload('image', buffer, { filename: path.basename(localPath) });
        const img = { _type: 'image', asset: { _type: 'reference', _ref: asset._id }, alt: fm.model || fm.title };
        doc.image = img;
        if (!doc.coverImage) doc.coverImage = { ...img };
        if (!doc.images?.length) doc.images = [{ ...img, _key: 'detail-image-0' }];
      } catch (e) {
        console.warn(`  ! ${file}: image upload failed (${e.message}), skipping image`);
      }
    }
    try {
      // 用 slug 作为 _id，保证重复导入时更新而非重复创建
      await client.createOrReplace({ _id: `product-${slug}`, ...doc });
      ok++;
      console.log(`  ✓ ${fm.title}`);
    } catch (err) {
      console.warn(`  ✗ ${file}:`, err.message);
    }
  }
  console.log(`\nImported ${ok}/${files.length} products to Sanity.`);
}

main().catch(err => { console.error(err); process.exit(1); });
