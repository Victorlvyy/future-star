import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';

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

/** Sanity image 资产引用（Studio 上传后生成的形状） */
export interface SanityImageRef {
  _type: 'image';
  asset?: { _ref?: string; _type?: string };
  alt?: string;
  crop?: unknown;
  hotspot?: unknown;
}

/** 图片字段在 Sanity 里可能是旧的本地路径字符串，也可能是新的 image 资产对象 */
export type ImageField = string | SanityImageRef | null | undefined;

const imageBuilder = isSanityEnabled ? imageUrlBuilder({ projectId, dataset }) : null;

/**
 * 把 Sanity 的 image 字段解析成可直接放进 <img src> 的 URL。
 * - 新格式（Sanity 资产）：生成带 auto=format 的 CDN URL，自动 WebP/AVIF + 指定宽度
 * - 旧格式（/images/products/xxx.png）：原样返回，兼容迁移期
 */
export function resolveImageUrl(image: ImageField, width = 1200): string | undefined {
  if (!image) return undefined;
  if (typeof image === 'string') return image || undefined;
  const ref = image.asset?._ref;
  if (!ref) return undefined;
  if (!imageBuilder) return undefined;
  try {
    return imageBuilder.image(image).auto('format').width(width).url();
  } catch {
    return undefined;
  }
}

/** Sanity file 资产引用（datasheet PDF 上传后生成的形状） */
export interface SanityFileRef {
  _type: 'file';
  asset?: { _ref?: string; _type?: string };
}

/** datasheet 字段可能是旧路径字符串，也可能是新的 file 资产对象 */
export type FileField = string | SanityFileRef | null | undefined;

/**
 * 把 Sanity 的 datasheet 字段解析成可下载的 URL。
 * - 新格式（Sanity file 资产）：拼出 cdn.sanity.io/files/... URL
 * - 旧格式（/downloads/xxx.pdf）：原样返回，兼容迁移期
 */
export function resolveFileUrl(file: FileField): string | undefined {
  if (!file) return undefined;
  if (typeof file === 'string') return file || undefined;
  const ref = file.asset?._ref;
  if (!ref || !projectId) return undefined;
  // asset._ref 形如 file-abc123-pdf，转成 abc123.pdf
  const m = ref.match(/^file-(.+)-([a-z0-9]+)$/);
  if (!m) return undefined;
  return `https://cdn.sanity.io/files/${projectId}/${dataset}/${m[1]}.${m[2]}`;
}

/** CPU 型号库文档（product.cpus 解引用后的形状） */
export interface CpuDoc {
  _id?: string;
  model?: string;
  architecture?: string;
  graphics?: string;
  cores?: string;
  frequency?: string;
  tdp?: string;
  order?: number;
  // 仅用于后台筛选，前台表格不展示
  brand?: string;
  generation?: string;
  socket?: string;
}

/** 产品分类文档（Studio 里可自行新增/改名/排序） */
export interface CategoryDoc {
  _id?: string;
  title?: string;       // 显示名，如 Embedded PC
  value?: string;       // URL / product.category 使用的值，如 embedded
  order?: number;
  description?: string; // 简短说明，供页眉下拉菜单用
  i18nKey?: string;     // 内置分类的多语 key；自定义分类留空则用后台原文
}

/**
 * 多列规格表：columns 控表头与列宽（px），rows.cells 与 columns 一一对应。
 * headerMode:
 *   'merged'  = 整行表头合并为一个可自定义标题（默认，如 Specification），新增列都在这个标题下
 *   'columns' = 每列各自显示可编辑的表头标题（旧行为）
 *   'none'    = 不显示表头行
 */
export interface SpecTable {
  columns: { title: string; width?: number }[];
  rows: { cells: string[] }[];
  headerMode?: 'merged' | 'columns' | 'none';
  mergedTitle?: string;
}

export interface ProductDoc {
  id: string;
  name: string;
  model: string;
  category: string;
  series: string;
  summary: string;
  features: string[];
  specs: { label: string; value: string }[];
  specTable?: SpecTable | null;
  cpus?: CpuDoc[];
  tags: string[];
  featured: boolean;
  order: number;
  overview: string;
  image?: ImageField;
  coverImage?: ImageField;
  images?: ImageField[];
  datasheet?: FileField;
}

// GROQ 取新旧图片字段；URL 解析统一交给 resolveImageUrl。
// cpus 是指向 cpu 文档的 reference 数组，用 -> 解引用取回型号参数。
// 关键：必须过滤草稿文档。否则同一产品会出现草稿+发布态两条记录，
// 后台改了分类（草稿）而前台读发布态旧值，造成「后台生效、前台没变」。
const PRODUCTS_QUERY = `*[_type == "product" && !(_id in path("drafts.**"))] | order(order asc) {
  "id": coalesce(slug.current, string::split(_id, "-")[1]),
  name, model, category, series, summary,
  features, specs, specTable, tags, featured, order, overview,
  image, coverImage, images, datasheet,
  "cpus": cpus[]-> { _id, model, architecture, graphics, cores, frequency, tdp, order, brand, generation, socket }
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

const CATEGORIES_QUERY = `*[_type == "category" && !(_id in path("drafts.**"))] | order(order asc) {
  _id, title, value, order, description, i18nKey
}`;

/** 从 Sanity 读取自建分类；无数据返回 null，交由 content.ts 回退默认值 */
export async function getCategoriesFromSanity(): Promise<CategoryDoc[] | null> {
  if (!sanityClient) return null;
  try {
    return await sanityClient.fetch(CATEGORIES_QUERY);
  } catch (err) {
    console.warn('[sanity] categories fetch failed, using defaults:', err);
    return null;
  }
}

/** 站点设置文档（页眉 / 页尾），字段均可为空，由 content.ts 合并默认值 */
export interface SiteSettingsDoc {
  showTopbar?: boolean;
  tagline?: string;
  topEmail?: string;
  topPhone?: string;
  brandFirst?: string;
  brandAccent?: string;
  navCtaLabel?: string;
  showLanguageSwitcher?: boolean;
  navLinks?: { label?: string; href?: string }[];
  footerDescription?: string;
  footerProductsTitle?: string;
  footerProductsLinks?: { label?: string; href?: string }[];
  footerResourcesTitle?: string;
  footerResourcesLinks?: { label?: string; href?: string }[];
  footerContactTitle?: string;
  footerAddress?: string;
  footerEmail?: string;
  footerPhone?: string;
  footerImText?: string;
  footerCompany?: string;
  footerRights?: string;
  showBuiltWith?: boolean;
}

const SITE_SETTINGS_QUERY = `*[_type == "siteSettings" && _id == "siteSettings"][0]{
  showTopbar, tagline, topEmail, topPhone, brandFirst, brandAccent, navCtaLabel,
  showLanguageSwitcher, navLinks[]{label, href},
  footerDescription, footerProductsTitle, footerProductsLinks[]{label, href},
  footerResourcesTitle, footerResourcesLinks[]{label, href},
  footerContactTitle, footerAddress, footerEmail, footerPhone, footerImText,
  footerCompany, footerRights, showBuiltWith
}`;

export async function getSiteSettingsFromSanity(): Promise<SiteSettingsDoc | null> {
  if (!sanityClient) return null;
  try {
    return await sanityClient.fetch(SITE_SETTINGS_QUERY);
  } catch (err) {
    console.warn('[sanity] site settings fetch failed, using defaults:', err);
    return null;
  }
}
