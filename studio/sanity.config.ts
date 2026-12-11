import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemas';

// Sanity 项目信息。Project ID / Dataset 是公开值，直接写死即可；
// 部署用的 API Token 只通过环境变量 SANITY_AUTH_TOKEN 提供，不写进代码。
const projectId = '58mat7ul';
const dataset = 'production';

export default defineConfig({
  name: 'brillcam-studio',
  title: 'BrillCam IPC 内容管理',
  projectId,
  dataset,
  plugins: [structureTool()],
  schema: { types: schemaTypes },
});
