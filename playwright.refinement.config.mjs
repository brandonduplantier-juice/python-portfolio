import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests', testMatch: ['refinement.spec.mjs','samples.spec.mjs','intelligence.spec.mjs','beauty.spec.mjs'], timeout: 120000,
  workers: 2, reporter: [['list'], ['html', { open: 'never', outputFolder: 'refinement-report' }]],
  outputDir: 'refinement-results',
  use: { video: 'on', trace: 'retain-on-failure' },
  projects: [{name:'chrome',use:{browserName:'chromium',channel:'chrome'}},{name:'firefox',use:{browserName:'firefox'}}],
});
