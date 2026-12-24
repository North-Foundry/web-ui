import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';

import type { Plugin } from 'vite';

/**
 * The file names of the modules that each built module imports.
 */
type ModuleImports = Map<string, string[]>;

/**
 * The entry of a folder with a public path of its own.
 */
const PUBLIC_ENTRY = /^(?:components|brand|easter-eggs)\/[^/]+\/index\.js$/;

/**
 * Adds the stylesheets to the build, with their fonts and images, and a small one for each
 * component, which tells Tailwind the files whose classes that component needs.
 */
export function packageStyles(): Plugin {
  let root = '';

  return {
    name: 'north-foundry:package-styles',
    apply: 'build',
    /**
     * Keeps the package's folder, which the stylesheets are copied from.
     */
    configResolved(config) {
      root = config.root;
    },
    /**
     * Writes the stylesheets once the modules are in place.
     */
    writeBundle(options, bundle) {
      const styles = join(options.dir ?? join(root, 'dist'), 'styles');
      const modules: ModuleImports = new Map();

      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk') {
          modules.set(file.fileName, file.imports);
        }
      }

      copyStyles(join(root, 'src', 'styles'), styles);
      writeComponentSources(modules, join(styles, 'components'));
    },
  };
}

/**
 * Copies the stylesheets, points Tailwind at the built modules and adds the few rules that
 * components keep in a `<style>` block, which Vite gathers in `scoped.css`. Those load with the
 * stylesheet rather than from JavaScript, which a server could not import.
 */
function copyStyles(from: string, to: string): void {
  cpSync(from, to, { recursive: true });

  replaceIn(join(to, 'sources.css'), "'../**/*.{vue,ts}'", "'../**/*.js'");
  for (const file of ['core.css', 'index.css']) {
    replaceIn(
      join(to, file),
      "@import './utilities.css';",
      "@import './utilities.css';\n@import './scoped.css';",
    );
  }
}

/**
 * Replaces a text that must be in a file, so a change to the sources cannot skip a step unseen.
 */
function replaceIn(path: string, from: string, to: string): void {
  const code = readFileSync(path, 'utf8');

  if (!code.includes(from)) {
    throw new Error(`${path} no longer contains ${from}`);
  }

  writeFileSync(path, code.replace(from, to));
}

/**
 * Writes the stylesheet of each component: a `@source` for every module that it reaches.
 */
function writeComponentSources(modules: ModuleImports, folder: string): void {
  mkdirSync(folder, { recursive: true });

  for (const entry of modules.keys()) {
    if (!PUBLIC_ENTRY.test(entry)) {
      continue;
    }

    const sources = [...reachable(modules, entry)]
      .filter((module) => basename(module) !== 'index.js')
      .sort()
      .map((module) => `@source '${relative('styles/components', module)}';\n`);

    writeFileSync(join(folder, `${basename(dirname(entry))}.css`), sources.join(''));
  }
}

/**
 * A module and all those it imports, directly or not, within the package.
 */
function reachable(modules: ModuleImports, start: string, found = new Set<string>()): Set<string> {
  const imports = modules.get(start);

  if (!imports || found.has(start)) {
    return found;
  }

  found.add(start);
  imports.forEach((file) => reachable(modules, file, found));

  return found;
}
