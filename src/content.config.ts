import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// 产品集合：每个 .md 文件即一条产品记录
// schema 会在构建时校验字段，写错字段名或类型会直接报错——这是 Markdown 比手工 HTML 可靠的关键
const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: z.object({
    title: z.string(),
    model: z.string(),
    category: z.enum(['embedded', 'panel-pc', 'display', 'rackmount', 'edge-ai']),
    series: z.string(),
    summary: z.string(),
    features: z.array(z.string()),
    specs: z.array(
      z.object({
        label: z.string(),
        value: z.string(),
      })
    ),
    cpus: z.array(z.object({
      model: z.string(),
      brand: z.string().optional(),
      generation: z.string().optional(),
      socket: z.string().optional(),
      cores: z.string().optional(),
      frequency: z.string().optional(),
      tdp: z.string().optional(),
    })).default([]),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    order: z.number().default(99),
    image: z.string().optional(),
    coverImage: z.string().optional(),
    images: z.array(z.string()).optional(),
    datasheet: z.string().optional(),
  }),
});

// 解决方案集合
const solutions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/solutions' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    icon: z.string().default('cpu'),
    order: z.number().default(99),
  }),
});

// 新闻/文章集合
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    category: z.string().default('News'),
  }),
});

export const collections = { products, solutions, posts };
