import fs from 'fs';
import path from 'path';

import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const gpuBenchmarksPlugin = (): Plugin => {
  const src = path.resolve(
    __dirname,
    'node_modules/detect-gpu/dist/benchmarks'
  );
  const dest = path.resolve(__dirname, 'dist/gpu-benchmarks');

  return {
    name: 'gpu-benchmarks',
    apply: 'build',
    closeBundle() {
      if (!fs.existsSync(src)) {
        return;
      }
      fs.mkdirSync(dest, { recursive: true });
      for (const file of fs.readdirSync(src)) {
        fs.copyFileSync(path.join(src, file), path.join(dest, file));
      }
    },
  };
};

export default defineConfig({
  plugins: [react(), gpuBenchmarksPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@/components": path.resolve(__dirname, "./src/components"),
      "@/queries": path.resolve(__dirname, "./src/queries"),
      "@/services": path.resolve(__dirname, "./src/services"),
      "@/stores": path.resolve(__dirname, "./src/stores"),
      "@/hooks": path.resolve(__dirname, "./src/hooks"),
      "@/models": path.resolve(__dirname, "./src/models"),
      "@/mock-api": path.resolve(__dirname, "./src/mock-api"),
      "@/utils": path.resolve(__dirname, "./src/utils"),
      "@/api": path.resolve(__dirname, "./src/api"),
    },
  },
});
