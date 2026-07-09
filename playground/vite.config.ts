import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Point at the library source so edits hot-reload without a build step.
      underlay: fileURLToPath(new URL('../packages/underlay/src/index.ts', import.meta.url)),
    },
  },
});
