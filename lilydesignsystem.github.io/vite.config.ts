import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { transform } from 'lightningcss';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { defineConfig } from 'vite';

const output = 'build';
const site = adapter({
  pages: output,
  assets: output,
  fallback: '404.html',
  strict: true
});

export default defineConfig({
  plugins: [
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: {
        ...site,
        async adapt(builder) {
          await site.adapt(builder);
          // Vite copies static assets verbatim. Minify the render-blocking
          // stylesheets here, keeping the source theme copies byte-identical.
          const themes = join(builder.root, output, 'assets', 'themes');
          for (const name of await readdir(themes)) {
            if (!name.endsWith('.css')) continue;
            const filename = join(themes, name);
            // Retain the theme's opening credit and licence notice during minification.
            const source = (await readFile(filename, 'utf8')).replace(/^\/\*/, '/*!');
            const { code } = transform({ filename, code: Buffer.from(source), minify: true });
            await writeFile(filename, code);
          }
        }
      },

      prerender: {
        // The component demos are inert example snippets — some include
        // anchors like `href="#section"` that don't have a matching id on
        // the page. Demote that prerender check from error to warn so the
        // example markup can stay faithful to real-world consumer usage.
        handleMissingId: 'warn'
      }
    })
  ]
});
