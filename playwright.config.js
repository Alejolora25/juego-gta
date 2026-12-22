import {defineConfig} from '@playwright/test';
import {fileURLToPath} from 'node:url';

export default defineConfig({
 testDir:'./tests',
 testMatch:'**/*.spec.js',
 // Headless WebGL uses software rendering on CI. Concurrent worlds contend
 // for the same CPU and make startup timing unreliable.
 workers:1,
 webServer:process.env.CHECK_PAGES==='1'?undefined:{
  cwd:fileURLToPath(new URL('.',import.meta.url)),
  command:process.env.CI?'python3 tools/serve-site.py':'npm run build && python3 tools/serve-site.py',
  url:'http://127.0.0.1:4173/',
  reuseExistingServer:false,
  stdout:'ignore',
  stderr:'ignore',
  timeout:15000
 }
});
