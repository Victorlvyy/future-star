import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { presentationTool, defineLocations } from 'sanity/presentation';
import { schemaTypes } from './schemas';

// Sanity 项目信息。Project ID / Dataset 是公开值，直接写死即可；
// 部署用的 API Token 只通过环境变量 SANITY_AUTH_TOKEN 提供，不写进代码。
const projectId = '58mat7ul';
const dataset = 'production';

// Presentation（可视化预览）开关。
// 目前只开启"在 Studio 里看线上页面 + 点产品跳到对应页面"，
// 草稿实时预览 / 点击页面直接改字段还需要前端额外改造，暂未接。
// 想彻底关掉这个版块，把下面改成 false 后重新部署 Studio 即可。
const ENABLE_PRESENTATION = true;
const previewUrl = 'https://www.brillcamipc.com';

// 产品文档在网站上的位置，用于 Presentation 里的 "Used on" 跳转。
const locations = {
  product: defineLocations({
    select: { title: 'name', slug: 'slug.current' },
    resolve: (doc) => ({
      locations: [
        {
          title: doc?.title || 'Product',
          href: doc?.slug ? `/products/${doc.slug}/` : '/products/',
        },
        { title: 'All products', href: '/products/' },
      ],
    }),
  }),
};

export default defineConfig({
  name: 'brillcam-studio',
  title: 'BrillCam IPC Content Studio',
  projectId,
  dataset,
  plugins: [
    structureTool(),
    ...(ENABLE_PRESENTATION
      ? [
          presentationTool({
            previewUrl,
            allowOrigins: [previewUrl, 'http://localhost:*'],
            resolve: { locations },
          }),
        ]
      : []),
  ],
  schema: { types: schemaTypes },
});
