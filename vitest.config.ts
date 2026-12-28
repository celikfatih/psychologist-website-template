import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  plugins: [
    {
      name: 'virtual-astro-content',
      resolveId(id) {
        if (id === 'astro:content') {
          return '\0astro:content';
        }
        return null;
      },
      load(id) {
        if (id === '\0astro:content') {
          return [
            'export const getCollection = async () => [];',
            'export const getEntry = async () => undefined;',
            'export const render = async () => ({ Content: null, headings: [] });',
          ].join('\n');
        }
        return null;
      },
    },
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@components': path.resolve(__dirname, 'src/components'),
      '@layouts': path.resolve(__dirname, 'src/layouts'),
      '@lib': path.resolve(__dirname, 'src/lib'),
      '@data': path.resolve(__dirname, 'src/data'),
    },
  },
});
