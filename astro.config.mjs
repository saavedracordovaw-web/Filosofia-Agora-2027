import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';

export default defineConfig({
  site: 'https://filosofia-agora-2027.vercel.app',
  adapter: vercel(),
    integrations: [react(), keystatic()],
});
