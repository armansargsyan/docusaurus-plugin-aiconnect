// Builds the plugin in two parts: the Node side Docusaurus loads at build time (index) and the theme
// components webpack bundles into the site (theme/*). Docusaurus resolves @docusaurus/* and @theme/* itself,
// so they stay external.
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'theme/Root': 'src/theme/Root.tsx',
  },
  format: ['esm'],
  target: 'es2022',
  dts: { entry: { index: 'src/index.ts' } },
  splitting: true,
  clean: true,
  sourcemap: true,
  external: [/^@docusaurus\//, /^@theme\//, /^@generated\//],
});
