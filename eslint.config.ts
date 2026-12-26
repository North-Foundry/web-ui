import { defineConfig } from 'eslint/config'
import { node, vue } from '@north-foundry/eslint-config'

export default defineConfig(
  { ignores: ['dist/**', '.yarn/**', '.wrangler/**', 'storybook/storybook-static/**'] },
  { files: ['src/**/*.{ts,vue}', 'storybook/{stories,.storybook}/**/*.{ts,vue}'], extends: [vue] },
  { files: ['*.ts', 'scripts/**/*.ts', 'storybook/tests/**/*.ts'], extends: [node] }
)
