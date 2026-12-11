// Pruebas de la API contra un PostgreSQL real (TEST_DATABASE_URL, por defecto app_test local).
// Corren en Node con la misma app Hono que usa el Worker; ver docs/architecture.md → "Pruebas".
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    globalSetup: ['tests/global-setup.ts'],
    // Todas las pruebas comparten una base: una a la vez.
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
