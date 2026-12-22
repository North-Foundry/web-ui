import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { build, type Plugin } from 'vite';
import { test } from 'vitest';

/**
 * Bundles a single named import from the package barrel and returns the emitted JavaScript.
 */
async function bundleBarrelImport(name: string): Promise<string> {
  const virtualEntry = '\0tree-shaking-entry';
  const entryPlugin: Plugin = {
    name: 'tree-shaking-entry',
    /**
     * Resolves the in-memory entry used to exercise the public barrel.
     */
    resolveId(id) {
      return id === 'virtual:tree-shaking-entry' ? virtualEntry : undefined;
    },
    /**
     * Supplies an entry that imports and references only the requested export.
     */
    load(id) {
      if (id !== virtualEntry) {
        return undefined;
      }
      return `import { ${name} } from '@north-foundry/web-ui';\nconsole.log(${name});`;
    },
  };
  const result = await build({
    root: fileURLToPath(new URL('../../', import.meta.url)),
    configFile: false,
    logLevel: 'silent',
    plugins: [vue(), entryPlugin],
    build: {
      write: false,
      minify: false,
      rollupOptions: {
        input: 'virtual:tree-shaking-entry',
        external: [
          'vue',
          'reka-ui',
          '@vueuse/core',
          '@lucide/vue',
          'class-variance-authority',
          'clsx',
          'tailwind-merge',
          'vue-sonner',
          'tw-animate-css',
          '@internationalized/date',
        ],
        output: { format: 'es' },
      },
    },
  });
  const builds = Array.isArray(result) ? result : [result];
  let code = '';
  for (const built of builds) {
    if (!('output' in built)) {
      continue;
    }
    for (const item of built.output) {
      if (item.type === 'chunk') {
        code += item.code;
      }
    }
  }
  return code;
}

/**
 * Builds an entry for one export and asserts that the bundle omits the given unrelated modules.
 */
async function assertIsolated(name: string, expected: string, excluded: string[]): Promise<void> {
  const code = await bundleBarrelImport(name);
  assert.ok(code.includes(expected), `The bundle must contain the requested ${name} export`);
  for (const marker of excluded) {
    assert.ok(!code.includes(marker), `Importing ${name} must not bundle ${marker}`);
  }
}

test('the package barrel keeps unrelated UI, brand and easter-egg code out of each bundle', async () => {
  await assertIsolated('Button', 'Button', ['NorthArrow', 'DitherUnderlay', 'ChristmasTree']);
  await assertIsolated('NorthArrow', 'NorthArrow', ['DitherUnderlay', 'ChristmasTree']);
  await assertIsolated('DitherUnderlay', 'DitherUnderlay', ['NorthArrow', 'ChristmasTree']);
  await assertIsolated('ChristmasTree', 'ChristmasTree', ['NorthArrow', 'DitherUnderlay']);
});
