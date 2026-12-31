import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const site = 'https://blog.evianzhow.com';
// GitHub Pages serves these routes from separate project repositories.
const projectPages = ['/ngage_snakes_remake/'];

export default defineConfig({
  site,
  integrations: [
    sitemap({
      customPages: projectPages.map(path => new URL(path, site).href),
      // The other root-level paths are legacy redirects to archive posts.
      filter(page) {
        const { pathname } = new URL(page);
        return ['/', '/portfolio/', '/contact/', ...projectPages].includes(pathname) || pathname.startsWith('/archive/');
      },
    }),
  ],
});
