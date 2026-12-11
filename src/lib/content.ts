import { getCollection } from 'astro:content';
import { getProductsFromSanity, isSanityEnabled, resolveImageUrl, resolveFileUrl, type ImageField, type ProductDoc, type CpuDoc, type SpecTable } from './sanity';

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
    };
  }
  if (p.data.specs && p.data.specs.length) {
    return {
      columns: [{ title: 'Specification', width: 200 }, { title: 'Value' }],
      rows: p.data.specs.map(s => ({ cells: [s.label, s.value] })),
    };
  }
  return null;
}

export async function getContentSource(): Promise<'markdown' | 'sanity'> {
  if (!isSanityEnabled) return 'markdown';
  const docs = await getProductsFromSanity();
  return docs && docs.length ? 'sanity' : 'markdown';
}
