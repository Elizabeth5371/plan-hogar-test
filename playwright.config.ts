import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  // Tiempo máximo para toda la suite
  globalTimeout: 25 * 60_000,

  // Ejecutar pruebas en paralelo
  fullyParallel: true,

  // Evitar test.only en CI
  forbidOnly: !!process.env.CI,

  // Reintentos
  retries: process.env.CI ? 1 : 0,

  // Un solo worker en CI
  workers: process.env.CI ? 1 : undefined,

  // Reportes
  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],

  use: {
    // URL base del sistema
    baseURL: process.env.APP_URL || 'https://localhost:7250',

    // Ignorar certificado HTTPS local
    ignoreHTTPSErrors: true,

    // Guardar trazas cuando falle un test
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
      },
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
      },
    },
  ],
});