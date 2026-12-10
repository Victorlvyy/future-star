import { defineConfig } from 'astro/config';

// 静态输出：构建后得到纯 HTML/CSS/JS，可直接部署到任意静态托管
export default defineConfig({
  site: 'https://tp-ipc-demo.pages.dev',
  output: 'static',
  build: { format: 'directory' },
});
