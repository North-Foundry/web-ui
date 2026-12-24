/**
 * Gives the relative imports of the built type declarations the full file name, which TypeScript
 * wants when it resolves modules as Node does. `vue-tsc` writes them as they are in the sources.
 */
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const dist = join(import.meta.dirname, '../dist');
const relativeImport = /((?:from|import)\s*\(?\s*)(['"])(\.[^'"]*)\2/g;

/**
 * The file a declaration's relative import stands for, with the extension of its JavaScript.
 */
function fullName(folder: string, target: string): string {
  const path = resolve(folder, target);

  if (existsSync(`${path}.d.ts`)) {
    return `${target}.js`;
  } else if (existsSync(join(path, 'index.d.ts'))) {
    return `${target.replace(/\/$/, '')}/index.js`;
  }

  throw new Error(`${target}, imported from ${folder}, has no declaration.`);
}

for (const file of globSync('**/*.d.ts', { cwd: dist })) {
  const path = join(dist, file);
  const code = readFileSync(path, 'utf8');

  writeFileSync(
    path,
    code.replace(relativeImport, (_, before: string, quote: string, target: string) => {
      return `${before}${quote}${fullName(dirname(path), target)}${quote}`;
    }),
  );
}
