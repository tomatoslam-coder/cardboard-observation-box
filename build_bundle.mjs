// Zero-dependency bundler: compiles modular engine + seeds into a single shareable HTML file.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname));
const stripESM = (code) => code
  .replace(/^\s*import\s+[^;]+;\s*$/gm, '')
  .replace(/^\s*export\s+(class|function|const|let|var)\s+/gm, '$1 ');

const files = [
  'engine/core.js',
  'engine/cardboardRenderer.js',
  'seeds/island4b.seed.js',
  'seeds/guild_desk.seed.js',
  'engine/ui.js',
];

const bundledJs = [
  '(() => {',
  '  "use strict";',
  ...files.map(f => `\n// === ${f} ===\n` + stripESM(fs.readFileSync(path.join(root, f), 'utf8'))),
  '\n  mountObservationApp([ISLAND_4B_SEED, GUILD_DESK_SEED]);',
  '})();',
].join('\n');

// Syntax check bundled JS
new Function(bundledJs);

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const standaloneHtml = indexHtml.replace(
  /<script type="module">[\s\S]*?<\/script>/,
  `<script>\n${bundledJs}\n  </script>`
);

fs.writeFileSync(path.join(root, 'dist-standalone.html'), standaloneHtml, 'utf8');
console.log('Built dist-standalone.html cleanly! Bytes:', standaloneHtml.length);
