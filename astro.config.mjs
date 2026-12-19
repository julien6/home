import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
const base = `/${(process.env.SITE_BASE || '/home/').replace(/^\/+|\/+$/g, '')}/`;
export default defineConfig({ site: 'https://julien6.github.io', base, output: 'static', trailingSlash: 'always', integrations: [sitemap()] });
