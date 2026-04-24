import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import tailwindcss from '@tailwindcss/postcss';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkg = require('./package.json');

// Docs: https://rsbuild.rs/config/
export default defineConfig({
  source: {
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
  },
  html: {
    favicon: path.resolve(__dirname, './public/icon_logo.png'),
    title: 'AttimoFlow - 3Corp Technology',
    tags: [
      { tag: 'meta', attrs: { name: 'language', content: 'pt-BR' } },
    ],
  },
  plugins: [pluginReact()],
  tools: {
    postcss: {
      postcssOptions: {
        plugins: [tailwindcss],
      },
    },
  },
});

