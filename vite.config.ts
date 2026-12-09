/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: './src/test/setup.ts',
    css: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      // Mismo alcance que sonar.coverage.exclusions: la configuración (tema,
      // rutas de la API, tipos de entidades) no cuenta para el 80%.
      exclude: [
        'src/test/**',
        'src/main.tsx',
        'src/**/*.d.ts',
        'src/theme.ts',
        'src/services/apiRoutes.ts',
        'src/types/**',
        'src/**/*.{test,spec}.{ts,tsx}',
      ],
      // Gate de producción: cobertura TOTAL ≥80%.
      // Solo se evalúa cuando corre con --coverage (pnpm test:coverage),
      // que el CI ejecuta únicamente en PRs/pushes a main. En develop
      // corre pnpm test (sin coverage) y no bloquea.
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      port: 5173,
    },
    watch: {
      usePolling: true,
    },
  },
});
