import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemas';

// 从环境变量读取项目信息。本地开发时放在项目根目录的 .env 文件里。
const projectId = import.meta.env.SANITY_PROJECT_ID || 'your-project-id';
const dataset = import.meta.env.SANITY_DATASET || 'production';

export default defineConfig({
  name: 'tp-ipc-studio',
  title: 'TP-IPC content',
  projectId,
  dataset,
  plugins: [structureTool()],
  schema: { types: schemaTypes },
});
