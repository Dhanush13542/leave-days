const { defineConfig } = require('@playwright/test');

const PORT = 4310;
module.exports = defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, channel: 'chrome' }, // Chrome is installed on GitHub's computers
  webServer: { command: 'node src/server.js', env: { PORT: String(PORT) }, url: `http://localhost:${PORT}/health`, reuseExistingServer: false },
});
