import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';

export default defineConfig({
  site: 'https://filosofia-agora-2027.vercel.app',
  adapter: vercel(),
  // El panel solo existe en local o cuando Keystatic Cloud ya está configurado
  integrations: process.env.PUBLIC_KEYSTATIC_PROJECT || process.argv.includes('dev') ? [react(), keystatic()] : [react()],
});
