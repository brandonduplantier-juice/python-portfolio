import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests',testMatch:'visual-audit.spec.mjs',workers:1,retries:0,reporter:'list',outputDir:'visual-audit-results',use:{browserName:'chromium',channel:'chrome'}});
