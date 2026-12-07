import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://evianzhow.github.io',
  integrations: [sitemap()],
});
