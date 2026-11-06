/**
 * Storybook configuration for the UI package.
 */
import tailwindcss from '@tailwindcss/vite';
import type { StorybookConfig } from '@storybook/vue3-vite';
import vue from '@vitejs/plugin-vue';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: [
    '../stories/**/*.stories.ts',
    '../stories/**/*.mdx',
  ],
  addons: ['@storybook/addon-docs'],
  core: {
    builder: {
      name: '@storybook/builder-vite',
      options: {
        viteConfigPath: null,
      },
    },
  },
  framework: {
    name: '@storybook/vue3-vite',
    options: {},
  },
  /**
   * Loads the Vue plugin and Tailwind so stories can render the package sources.
   */
  async viteFinal(viteConfig) {
    return mergeConfig(viteConfig, {
      plugins: [
        tailwindcss(),
        vue()
      ],
      resolve: {
        dedupe: ['vue'],
      },
    });
  },
};

export default config;
