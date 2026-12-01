import { defineConfig, devices } from "@playwright/test";

// Testes e2e contra o app já compilado (rode `npm run build` antes) e um Directus simulado.
// Localmente usa o Chrome instalado; no CI, o Chromium do Playwright (`npx playwright install chromium`).
const APP_PORT = 3200;
const DIRECTUS_PORT = 8099;

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  timeout: 30_000,
  use: {
    baseURL: `http://127.0.0.1:${APP_PORT}`,
    trace: "retain-on-failure",
    locale: "pt-BR",
    channel: process.env.CI ? undefined : "chrome",
    launchOptions: {
      // Microfone falso para o teste de gravação do Sonho
      args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
    },
    permissions: ["microphone"],
  },
  projects: [
    { name: "celular", use: { ...devices["Pixel 7"], channel: process.env.CI ? undefined : "chrome" } },
  ],
  webServer: [
    {
      command: `node tests/e2e/mock-directus.mjs ${DIRECTUS_PORT}`,
      url: `http://127.0.0.1:${DIRECTUS_PORT}/server/health`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npx next start -p ${APP_PORT}`,
      url: `http://127.0.0.1:${APP_PORT}/api/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: {
        NEXT_PUBLIC_DIRECTUS_URL: `http://127.0.0.1:${DIRECTUS_PORT}`,
        // Sobrepõe um DIRECTUS_API_URL de .env.local: o teste nunca pode falar com o Directus real
        DIRECTUS_API_URL: `http://127.0.0.1:${DIRECTUS_PORT}`,
        DIRECTUS_TOKEN: "token-de-teste",
      },
    },
  ],
});
