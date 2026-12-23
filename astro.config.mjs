import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkWidgets } from './src/lib/remark-widgets.mjs';

export default defineConfig({
  site: 'https://sh4luz.github.io',
  output: 'static',
  build: {
    format: 'preserve',
  },
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    remarkPlugins: [remarkWidgets, remarkMath],
    rehypePlugins: [
      [
        rehypeKatex,
        {
          strict: 'ignore',
          throwOnError: false,
        },
      ],
    ],
  },
});
