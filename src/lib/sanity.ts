import { createClient } from '@sanity/client';

/**
 * Sanity 客户端。
 * 只有当环境变量 SANITY_PROJECT_ID 存在时才真正启用；否则返回 null，
 * 页面会自动回退到 Markdown 内容。这让项目在「拿到 Sanity 项目之前」也能正常构建运行。
 */
const projectId = import.meta.env.SANITY_PROJECT_ID;
const dataset = import.meta.env.SANITY_DATASET || 'production';
const apiVersion = '2024-01-01';

export const isSanityEnabled = Boolean(projectId && projectId !== 'your-project-id');

export const sanityClient = isSanityEnabled
  ? createClient({ projectId, dataset, apiVersion, useCdn: true })
  : null;

export interface ProductDoc {
  id: string;
  name: string;
  model: string;
  category: string;
  series: string;
  summary: string;
  features: string[];
  specs: { label: string; value: string }[];
  tags: string[];
  featured: boolean;
  order: number;
  overview: string;
  image?: string;
  datasheet?: string;
}

// GROQ 查询：把 Sanity 文档映射成页面需要的扁平结构
const PRODUCTS_QUERY = `*[_type == "product"] | order(order asc) {
  "id": coalesce(slug.current, string::split(_id, "-")[1]),
  name, model, category, series, summary,
  features, specs, tags, featured, order, overview, image, datasheet
}`;

export async function getProductsFromSanity(): Promise<ProductDoc[] | null> {
  if (!sanityClient) return null;
  try {
    return await sanityClient.fetch(PRODUCTS_QUERY);
  } catch (err) {
    console.warn('[sanity] fetch failed, falling back to Markdown:', err);
    return null;
  }
}
