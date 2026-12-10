import { getCollection } from 'astro:content';
import { getProductsFromSanity, isSanityEnabled, type ProductDoc } from './sanity';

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
    datasheet?: string;
    overview?: string;
  };
  source: 'markdown' | 'sanity';
  body?: string; // Markdown 正文，用于详情页渲染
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
          summary: d.summary, features: d.features || [], specs: d.specs || [],
          tags: d.tags || [], featured: d.featured, order: d.order,
          datasheet: d.datasheet, overview: d.overview,
        },
      }));
    }
  }

  // 回退 Markdown
  const entries = await getCollection('products');
  return entries.map(e => ({
    id: e.id,
    source: 'markdown' as const,
    data: { ...e.data },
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
