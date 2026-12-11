/**
 * 创建（或补全）站点设置单例文档 siteSettings，先把当前页眉/页尾的默认值写进去，
 * 之后就能在 Studio → Content → Site Settings 里直接改。
 * 幂等：文档已存在时只补缺失字段，不覆盖用户已改过的内容。
 *
 * 用法：node scripts/setup-site-settings.mjs [--dry]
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

const DEFAULTS = {
  showTopbar: true,
  tagline: 'Reliable Industrial Computing · Fanless · Edge AI · OEM/ODM',
  topEmail: 'info@tpipc.com',
  topPhone: '+86 137 9044 5523',
  brandFirst: 'TP',
  brandAccent: '-IPC',
  navCtaLabel: 'Get a quote',
  showLanguageSwitcher: true,
  navLinks: [],
  footerDescription: 'Industrial computing solutions for automation, AI and embedded systems. Fanless PCs, panel PCs and OEM/ODM customization.',
  footerProductsTitle: 'Products',
  footerProductsLinks: [
    { label: 'All products', href: '/products/' },
    { label: 'Embedded PC', href: '/products/?category=embedded' },
    { label: 'Panel PC', href: '/products/?category=panel-pc' },
    { label: 'Industrial display', href: '/products/?category=display' },
    { label: 'Edge AI PC', href: '/products/?category=edge-ai' },
  ],
  footerResourcesTitle: 'Resources',
  footerResourcesLinks: [
    { label: 'Datasheets & manuals', href: '/downloads/' },
    { label: 'Solutions', href: '/solutions/' },
    { label: 'Insights', href: '/insights/' },
    { label: 'FAQ', href: '/faq/' },
    { label: 'Contact us', href: '/contact/' },
  ],
  footerContactTitle: 'Get in touch',
  footerAddress: '801, No.80 Dongjiang Avenue\nShilong, Dongguan, Guangdong\nChina 523326',
  footerEmail: 'info@tpipc.com',
  footerPhone: '+86 137 9044 5523',
  footerImText: 'WhatsApp · Skype · Telegram',
  footerCompany: 'Dongguan City Tuolang Industrial Equipment Co., Ltd.',
  footerRights: 'All rights reserved.',
  showBuiltWith: true,
};

console.log(dry ? '=== DRY RUN ===' : '=== 写入站点设置 ===');
const existing = await client.fetch('*[_type == "siteSettings" && _id == "siteSettings"][0]{_id}');

if (!existing) {
  console.log('  siteSettings 不存在 → 创建并写入全部默认值');
  if (!dry) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await client.create({ _id: 'siteSettings', _type: 'siteSettings', ...DEFAULTS });
        break;
      } catch (err) {
        console.log(`    第 ${attempt + 1} 次失败：${err?.code || err?.message || err}`);
        if (attempt === 2) throw err;
        await new Promise(r => setTimeout(r, 1500));
      }
    }
  }
} else {
  const doc = await client.fetch('*[_id == "siteSettings"][0]');
  const missing = {};
  for (const [k, v] of Object.entries(DEFAULTS)) {
    if (doc[k] === undefined || doc[k] === null) missing[k] = v;
  }
  const keys = Object.keys(missing);
  console.log(`  siteSettings 已存在 → 补 ${keys.length} 个缺失字段：${keys.join(', ') || '无'}`);
  if (!dry && keys.length) {
    await client.patch('siteSettings').set(missing).commit();
  }
}
console.log(dry ? 'DRY RUN 结束，未写入' : '完成。打开 Studio → Content → Site Settings 即可编辑。');
