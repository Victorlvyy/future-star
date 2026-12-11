import { getCollection } from 'astro:content';
import { getProductsFromSanity, isSanityEnabled, resolveImageUrl, resolveFileUrl, type ImageField, type ProductDoc } from './sanity';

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
    tags: string[];
    featured: boolean;
    order: number;
    image?: string; // 首页/列表封面图（优先 coverImage，回退旧 image）
    gallery?: string[]; // 详情页轮播图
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

export async function getProducts(): Promise<ProductView[]> {
  // 优先 Sanity
  if (isSanityEnabled) {
    const docs = await getProductsFromSanity();
    if (docs && docs.length) {
      return docs.map((d: ProductDoc) => ({
        id: d.id,
        source: 'sanity' as const,
        data: {
          title: d.name, model: d.model, category: d.category, series: d.series,
          summary: d.summary,
          features: asArray<string>(d.features).map(f => String(f)),
          specs: asArray<{ label: string; value: string }>(d.specs)
            .filter(s => s && typeof s === 'object')
            .map(s => ({ label: String(s.label ?? ''), value: String(s.value ?? '') })),
          tags: asArray<string>(d.tags).map(t => String(t)),
          featured: d.featured, order: d.order,
          image: resolveImageUrl(d.coverImage || d.image),
          gallery: asArray<ImageField>(d.images)
            .map(img => resolveImageUrl(img, 1200))
            .filter((url): url is string => Boolean(url)),
          datasheet: resolveFileUrl(d.datasheet), overview: d.overview,
        },
      }));
    }
  }

  // 回退 Markdown
  const entries = await getCollection('products');
  return entries.map(e => ({
    id: e.id,
    source: 'markdown' as const,
    data: {
      ...e.data,
      image: e.data.coverImage || e.data.image,
      gallery: e.data.images?.length ? e.data.images : e.data.image ? [e.data.image] : [],
    },
    body: e.body,
  }));
}

export async function getProduct(slug: string): Promise<ProductView | undefined> {
  const all = await getProducts();
  return all.find(p => p.id === slug);
}

export async function getContentSource(): Promise<'markdown' | 'sanity'> {
  if (!isSanityEnabled) return 'markdown';
  const docs = await getProductsFromSanity();
  return docs && docs.length ? 'sanity' : 'markdown';
}
