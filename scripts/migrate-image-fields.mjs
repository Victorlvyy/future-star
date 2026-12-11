#!/usr/bin/env node
/**
 * 把现有产品图复制成新的封面图/详情图字段：
 * - coverImage = 原 image（若尚未设置）
 * - images = [原 image]（若尚未设置）
 *
 * 只补空缺，不覆盖 Studio 里已经手工上传过的内容，可重复运行。
 *
 * 用法：
 *   node scripts/migrate-image-fields.mjs --dry
 *   node scripts/migrate-image-fields.mjs
 */

import fs from 'node:fs';
import { createClient } from '@sanity/client';

const envText = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : '';
const get = (key) => {
  const m = envText.match(new RegExp(`^${key}=(.*)$`, 'm'));
  return (m ? m[1] : process.env[key] || '').trim();
};

const token = get('SANITY_WRITE_TOKEN');
if (!token) throw new Error('缺少 SANITY_WRITE_TOKEN');
const client = createClient({
  projectId: get('SANITY_PROJECT_ID') || '58mat7ul',
  dataset: get('SANITY_DATASET') || 'production',
  apiVersion: '2024-01-01',
  useCdn: false,
  token,
});

const dry = process.argv.includes('--dry');
const docs = await client.fetch(`*[_type == "product"]{ _id, model, image, coverImage, images }`);

let filledCover = 0;
let filledGallery = 0;
for (const doc of docs) {
  const legacy = doc.image?.asset?._ref ? doc.image : null;
  const hasCover = Boolean(doc.coverImage?.asset?._ref || (typeof doc.coverImage === 'string' && doc.coverImage));
  const hasGallery = Array.isArray(doc.images) && doc.images.length > 0;

  const patch = {};
  if (!hasCover && legacy) {
    patch.coverImage = { ...legacy };
    filledCover++;
  }
  if (!hasGallery && legacy) {
    patch.images = [{ ...legacy, _key: `detail-image-0` }];
    filledGallery++;
  }
  if (!Object.keys(patch).length) {
    console.log(`- ${doc.model}: 已有字段，跳过`);
    continue;
  }
  console.log(`${dry ? '[dry] ' : ''}+ ${doc.model}: ${Object.keys(patch).join(', ')}`);
  if (!dry) await client.patch(doc._id).set(patch).commit();
}

console.log(`\n${dry ? '预览' : '完成'}：${docs.length} 个产品，补封面 ${filledCover} 个，补详情图 ${filledGallery} 个。`);
