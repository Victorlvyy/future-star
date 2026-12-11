import { getCollection } from 'astro:content';
import { getProductsFromSanity, getSiteSettingsFromSanity, getCategoriesFromSanity, isSanityEnabled, resolveImageUrl, resolveFileUrl, type ImageField, type ProductDoc, type CpuDoc, type SpecTable, type SiteSettingsDoc } from './sanity';

/**
 * 统一内容层：页面只调用这里，不关心内容来自 Markdown 还是 Sanity。
 * 环境变量 SANITY_PROJECT_ID 存在 → 用 Sanity；否则用 Markdown。
 */

export interface ProductView {
  id: string;
  data: {
    title: string;
    model: string;
    category: string;
    series: string;
    summary: string;
    features: string[];
    specs: { label: string; value: string }[];
    specTable?: SpecTable | null;
    cpus: CpuDoc[];
    tags: string[];
    featured: boolean;
    order: number;
    image?: string; // 首页/列表封面图（优先 coverImage，回退旧 image）
    imageAlt?: string; // 封面图 Alt text（来自 Sanity，回退到型号名）
    gallery?: string[]; // 详情页轮播图
    galleryAlts?: string[]; // 每张详情图的 Alt text，与 gallery 一一对应
    datasheet?: string;
    overview?: string;
  };
  source: 'markdown' | 'sanity';
  body?: string; // Markdown 正文，用于详情页渲染
}

/** 把可能是字符串/JSON 字符串的值归一化为数组，防止 CMS 里手填格式不一致导致渲染崩溃 */
function asArray<T = any>(v: unknown): T[] {
  if (Array.isArray(v)) return v as T[];
  if (typeof v === 'string') {
    try {
      const parsed = JSON.parse(v);
      if (Array.isArray(parsed)) return parsed as T[];
    } catch { /* 普通字符串，落到下面包成单元素数组 */ }
    return [v] as T[];
  }
  return v ? [v as T] : [];
}

/** 取图片自身的 Alt text（Sanity image 资产的 alt 子字段），为空时用型号名兜底 */
function imageAltOf(image: ImageField, fallback: string): string {
  if (image && typeof image === 'object' && typeof image.alt === 'string' && image.alt.trim()) {
    return image.alt.trim();
  }
  return fallback;
}

export async function getProducts(): Promise<ProductView[]> {
  // 优先 Sanity
  if (isSanityEnabled) {
    const docs = await getProductsFromSanity();
    if (docs && docs.length) {
      return docs.map((d: ProductDoc) => {
        // 详情图的 URL 与 Alt 一一对应，同时过滤掉解析失败的项
        const galleryImages = asArray<ImageField>(d.images)
          .map(img => ({ url: resolveImageUrl(img, 1200), alt: imageAltOf(img, `${d.model} detail image`) }))
          .filter(g => Boolean(g.url)) as { url: string; alt: string }[];
        return {
        id: d.id,
        source: 'sanity' as const,
        data: {
          title: d.name, model: d.model, category: d.category, series: d.series,
          summary: d.summary,
          features: asArray<string>(d.features).map(f => String(f)),
          specs: asArray<{ label: string; value: string }>(d.specs)
            .filter(s => s && typeof s === 'object')
            .map(s => ({ label: String(s.label ?? ''), value: String(s.value ?? '') })),
          specTable: d.specTable || null,
          cpus: asArray<CpuDoc>(d.cpus)
            .filter(c => c && typeof c === 'object' && Boolean(c.model))
            .map(c => ({
              _id: c._id, model: c.model, architecture: c.architecture, graphics: c.graphics,
              cores: c.cores, frequency: c.frequency, tdp: c.tdp, order: c.order,
              brand: c.brand, generation: c.generation, socket: c.socket,
            })),
          tags: asArray<string>(d.tags).map(t => String(t)),
          featured: d.featured, order: d.order,
          image: resolveImageUrl(d.coverImage || d.image),
          imageAlt: imageAltOf(d.coverImage || d.image, `${d.model} cover`),
          gallery: galleryImages.map(g => g.url),
          galleryAlts: galleryImages.map(g => g.alt),
          datasheet: resolveFileUrl(d.datasheet), overview: d.overview,
        },
        };
      });
    }
  }

  // 回退 Markdown
  const entries = await getCollection('products');
  return entries.map(e => ({
    id: e.id,
    source: 'markdown' as const,
    data: {
      ...e.data,
      cpus: [],
      image: e.data.coverImage || e.data.image,
      imageAlt: `${e.data.model} cover`,
      gallery: e.data.images?.length ? e.data.images : e.data.image ? [e.data.image] : [],
      galleryAlts: (e.data.images?.length ? e.data.images : e.data.image ? [e.data.image] : [])
        .map((_, i) => `${e.data.model} detail image ${i + 1}`),
    },
    body: e.body,
  }));
}

export async function getProduct(slug: string): Promise<ProductView | undefined> {
  const all = await getProducts();
  return all.find(p => p.id === slug);
}

/**
 * 取产品最终要渲染的规格表。
 * 优先用后台多列表格 specTable；没有则把旧的两列 specs 转成
 * 「Specification / Value」两列表，保证迁移期和 Markdown 回退都能正常显示。
 */
export function effectiveSpecTable(p: ProductView): SpecTable | null {
  const t = p.data.specTable;
  if (t && Array.isArray((t as any).columns) && (t as any).columns.length && Array.isArray((t as any).rows)) {
    return {
      columns: (t as any).columns.map((c: any) => ({
        title: String(c?.title ?? ''),
        width: Number(c?.width) > 0 ? Number(c.width) : undefined,
      })),
      rows: (t as any).rows.map((r: any) => ({
        cells: Array.isArray(r?.cells) ? r.cells.map((x: any) => String(x ?? '')) : [],
      })),
      // 旧数据没有 headerMode：默认合并为一个表头（不再显示 Value），标题默认取产品型号
      headerMode: (t as any).headerMode || 'merged',
      mergedTitle: String((t as any).mergedTitle ?? p.data.model),
    };
  }
  if (p.data.specs && p.data.specs.length) {
    return {
      columns: [{ title: 'Specification', width: 200 }, { title: 'Value' }],
      rows: p.data.specs.map(s => ({ cells: [s.label, s.value] })),
      headerMode: 'merged',
      mergedTitle: p.data.model,
    };
  }
  return null;
}

export async function getContentSource(): Promise<'markdown' | 'sanity'> {
  if (!isSanityEnabled) return 'markdown';
  const docs = await getProductsFromSanity();
  return docs && docs.length ? 'sanity' : 'markdown';
}

/** 产品分类视图：i18n 为内置分类的多语 key，自建分类留空则用后台原文 */
export interface CategoryView {
  value: string;
  label: string;
  i18n?: string;
  description?: string;
  count?: number;
}

/** 内置分类默认值（Sanity 未建 category 文档时回退），i18n key 对应 src/lib/i18n.ts */
export const DEFAULT_CATEGORIES: CategoryView[] = [
  { value: 'embedded', label: 'Embedded PC', i18n: 'cat.embedded' },
  { value: 'panel-pc', label: 'Panel PC', i18n: 'cat.panel-pc' },
  { value: 'display', label: 'Industrial Display', i18n: 'cat.display' },
  { value: 'rackmount', label: 'Rackmount IPC', i18n: 'cat.rackmount' },
  { value: 'edge-ai', label: 'Edge AI PC', i18n: 'cat.edge-ai' },
];

/**
 * 取最终分类列表：优先 Sanity 自建文档，并把每个分类的实际产品数带上。
 * 自建分类在后台填了 i18nKey 才参与多语翻译，否则所有语言显示后台原文。
 */
export async function getCategories(products?: ProductView[]): Promise<CategoryView[]> {
  const docs = await getCategoriesFromSanity();
  const list: CategoryView[] = docs && docs.length
    ? docs
        .filter(d => d && d.value)
        .map(d => ({
          value: String(d.value),
          label: String(d.title || d.value),
          i18n: d.i18nKey ? String(d.i18nKey) : undefined,
          description: d.description ? String(d.description) : undefined,
        }))
    : DEFAULT_CATEGORIES.map(c => ({ ...c }));

  if (products) {
    const counts: Record<string, number> = {};
    products.forEach(p => { counts[p.data.category] = (counts[p.data.category] || 0) + 1; });
    list.forEach(c => { c.count = counts[c.value] || 0; });
  }
  return list;
}

/** 页眉 / 页尾默认值：Sanity 没配置或字段留空时就用这些，保证外观不变 */
export const DEFAULT_SITE_SETTINGS = {
  showTopbar: true,
  tagline: 'Reliable Industrial Computing · Fanless · Edge AI · OEM/ODM',
  topEmail: 'info@tpipc.com',
  topPhone: '+86 137 9044 5523',
  brandFirst: 'TP',
  brandAccent: '-IPC',
  navCtaLabel: 'Get a quote',
  showLanguageSwitcher: true,
  navLinks: [] as { label: string; href: string }[],
  footerDescription: 'Industrial computing solutions for automation, AI and embedded systems. Fanless PCs, panel PCs and OEM/ODM customization.',
  footerProductsTitle: 'Products',
  footerProductsLinks: [
    { label: 'All products', href: '/products/' },
    { label: 'Embedded PC', href: '/products/?category=embedded' },
    { label: 'Panel PC', href: '/products/?category=panel-pc' },
    { label: 'Industrial display', href: '/products/?category=display' },
    { label: 'Edge AI PC', href: '/products/?category=edge-ai' },
  ] as { label: string; href: string }[],
  footerResourcesTitle: 'Resources',
  footerResourcesLinks: [
    { label: 'Datasheets & manuals', href: '/downloads/' },
    { label: 'Solutions', href: '/solutions/' },
    { label: 'Insights', href: '/insights/' },
    { label: 'FAQ', href: '/faq/' },
    { label: 'Contact us', href: '/contact/' },
  ] as { label: string; href: string }[],
  footerContactTitle: 'Get in touch',
  footerAddress: '801, No.80 Dongjiang Avenue\nShilong, Dongguan, Guangdong\nChina 523326',
  footerEmail: 'info@tpipc.com',
  footerPhone: '+86 137 9044 5523',
  footerImText: 'WhatsApp · Skype · Telegram',
  footerCompany: 'Dongguan City Tuolang Industrial Equipment Co., Ltd.',
  footerRights: 'All rights reserved.',
  showBuiltWith: true,
};

export type SiteSettings = typeof DEFAULT_SITE_SETTINGS;

/** 合并 Sanity 站点设置与默认值：空字符串 / 空数组 / null 都视为未填写 */
export async function getSiteSettings(): Promise<SiteSettings> {
  const d: SiteSettingsDoc | null = await getSiteSettingsFromSanity();
  if (!d) return { ...DEFAULT_SITE_SETTINGS };
  const s = { ...DEFAULT_SITE_SETTINGS };
  const textFields = [
    'tagline', 'topEmail', 'topPhone', 'brandFirst', 'brandAccent', 'navCtaLabel',
    'footerDescription', 'footerProductsTitle', 'footerResourcesTitle', 'footerContactTitle',
    'footerAddress', 'footerEmail', 'footerPhone', 'footerImText', 'footerCompany', 'footerRights',
  ] as const;
  for (const k of textFields) {
    const v = d[k];
    if (typeof v === 'string' && v.trim()) (s as any)[k] = v;
  }
  const boolFields = ['showTopbar', 'showLanguageSwitcher', 'showBuiltWith'] as const;
  for (const k of boolFields) {
    if (typeof d[k] === 'boolean') (s as any)[k] = d[k];
  }
  for (const k of ['navLinks', 'footerProductsLinks', 'footerResourcesLinks'] as const) {
    const arr = d[k];
    if (Array.isArray(arr) && arr.length) {
      (s as any)[k] = arr
        .filter((l: any) => l && typeof l.label === 'string' && typeof l.href === 'string')
        .map((l: any) => ({ label: l.label, href: l.href }));
    }
  }
  return s;
}
