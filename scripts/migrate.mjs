/**
 * 从原站公开的 WooCommerce Store API 拉取产品，按系列分组，每个系列挑 N 个，
 * 转成 Astro content collection 使用的 Markdown 文件。
 *
 * 用法：
 *   node scripts/migrate.mjs            # 默认每系列 2 个
 *   node scripts/migrate.mjs --per=3    # 每系列 3 个
 *   node scripts/migrate.mjs --dry      # 只预览不写文件
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const API = 'https://www.tpipc.com/wp-json/wc/store/v1/products';
const OUT_DIR = path.resolve('src/content/products');
const argPer = process.argv.find(a => a.startsWith('--per='));
const PER_SERIES = argPer ? parseInt(argPer.split('=')[1], 10) : 2;
const DRY = process.argv.includes('--dry');

// 顶层系列映射：把原站多级分类归到我们新站的 5 个 category 枚举值
// 判断顺序自上而下，命中第一个即停止
const SERIES_RULES = [
  { match: /rack.?mount/i, category: 'rackmount', series: '4U Rack Mount IPC' },
  { match: /panel.?pc/i, category: 'panel-pc', series: 'Industrial Panel PC' },
  { match: /display|monitor|idp-/i, category: 'display', series: 'Industrial Display' },
  { match: /nvidia|edge.?ai|aibox|gpu/i, category: 'edge-ai', series: 'NVIDIA / Edge AI' },
  { match: /embedded|single.?board|pci.?pcie|mini.?box|arm.?based|com.?lan/i, category: 'embedded', series: 'Embedded Industrial PC' },
];

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
    .replace(/&#8211;/g, '-').replace(/&#8217;/g, "'");
}

// 兜底：用最具体的子分类名作为系列（用于分组采样）
function classify(product) {
  const catText = decodeEntities((product.categories || []).map(c => c.name).join(' | '));
  const nameText = product.name || '';
  const rule = SERIES_RULES.find(r => r.match.test(catText) || r.match.test(nameText));
  const category = rule ? rule.category : 'embedded';
  // 分组键：优先用最深层子分类，保证"每个系列"都能挑到
  const children = (product.categories || []).filter(c => c.name && c.name !== 'Product');
  const series = rule?.series || children[children.length - 1]?.name || 'Other';
  return { category, series };
}

function stripHtml(html) {
  return (html || '')
    .replace(/skip render:[^\n<]*/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|h\d|div)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#8211;|–/g, '-')
    .replace(/&#8217;|’/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// 把 description 拆成 Features 列表 + Overview 正文
function parseDescription(html) {
  let features = [];
  // 先抓 <li> 里的特性
  const liMatches = [...(html || '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map(m => stripHtml(m[1])).filter(t => t.length > 6);
  if (liMatches.length >= 2) {
    features = liMatches;
  } else {
    // 退化：抓 <strong> 开头的 <p> 段落
    const pMatches = [...(html || '').matchAll(/<p[^>]*>\s*<strong>([\s\S]*?)<\/strong>([\s\S]*?)<\/p>/gi)]
      .map(m => stripHtml(m[1] + ' ' + m[2])).filter(t => t.length > 6);
    features = pMatches;
  }
  const text = stripHtml(html);
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const overview = lines
    .filter(l => !l.startsWith('- ') && !/^(features|overview|specification|skip)/i.test(l) && l.length > 30)
    .slice(0, 6)
    .join('\n\n');
  const uniqueFeatures = [...new Set(features.map(f => f.trim()))];
  return { features: uniqueFeatures.slice(0, 8), overview };
}

function yamlStr(s) {
  return `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ')}"`;
}

async function fetchPage(page, perPage = 100) {
  const url = `${API}?per_page=${perPage}&page=${page}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 migration-script' } });
  if (!res.ok) throw new Error(`API ${url} -> HTTP ${res.status}`);
  return res.json();
}

async function main() {
  console.log('Fetching products from', API);
  const all = [];
  let page = 1;
  while (true) {
    const batch = await fetchPage(page);
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    console.log(`  page ${page}: +${batch.length} (total ${all.length})`);
    if (batch.length < 100) break;
    page++;
  }
  console.log(`Fetched ${all.length} products.\n`);

  // 按系列分组
  const groups = new Map();
  for (const p of all) {
    const { category, series } = classify(p);
    const key = `${category}::${series}`;
    if (!groups.has(key)) groups.set(key, { category, series, items: [] });
    groups.get(key).items.push(p);
  }

  console.log(`Grouped into ${groups.size} series. Sampling ${PER_SERIES} per series:\n`);

  let written = 0;
  for (const [key, g] of groups) {
    const picked = g.items.slice(0, PER_SERIES);
    console.log(`[${g.category}] ${g.series} (${g.items.length} total) -> ${picked.map(p => p.name).join(', ')}`);
    for (const p of picked) {
      const { features, overview } = parseDescription(p.description || p.short_description);
      const summary = stripHtml(p.short_description).split('\n')[0].slice(0, 240) || `${p.name} industrial computer.`;
      const attrs = (p.attributes || []).slice(0, 5).map(a => {
        const terms = (a.terms || []).slice(0, 6).map(t => t.name).join('/');
        return `  - label: ${yamlStr(a.name)}\n    value: ${yamlStr(terms || 'See datasheet')}`;
      }).join('\n');
      const tags = (p.categories || []).slice(0, 4).map(c => c.name);
      const tagsYaml = tags.length ? tags.map(t => `  - ${yamlStr(t)}`).join('\n') : '  []';
      const model = (p.sku && p.sku.length < 40 ? p.sku : p.name).trim();
      const featureYaml = features.length
        ? features.map(f => `  - ${yamlStr(f)}`).join('\n')
        : `  - ${yamlStr(`${p.name} industrial-grade platform`)}`;

      const md = `---
title: ${yamlStr(p.name)}
model: ${yamlStr(model)}
category: ${g.category}
series: ${yamlStr(g.series)}
summary: ${yamlStr(summary)}
features:
${featureYaml}
specs:
${attrs || '  - label: Model\n    value: ' + yamlStr(model)}
tags:
${tagsYaml}
featured: false
order: 50
datasheet: ${yamlStr(`/downloads/${p.slug}.pdf`)}
---

## Overview

${overview || `${p.name} is an industrial computing platform designed for demanding environments. See the original product page for full details: ${p.permalink}`}

## Source

- Original: ${p.permalink}
- Migrated by scripts/migrate.mjs on ${new Date().toISOString().slice(0, 10)}
`;

      if (!DRY) {
        await fs.mkdir(OUT_DIR, { recursive: true });
        const file = path.join(OUT_DIR, `${p.slug}.md`);
        await fs.writeFile(file, md, 'utf-8');
      }
      written++;
    }
  }
  console.log(`\n${DRY ? 'DRY RUN —' : 'Wrote'} ${written} markdown files to ${OUT_DIR}`);
}

main().catch(err => { console.error(err); process.exit(1); });
