import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir:'.',
  testMatch:'compare.spec.js',
  timeout:130000,
  outputDir:'../lab-results',
  workers:1,
  reporter:'list',
  use:{viewport:{width:640,height:360},deviceScaleFactor:1},
  webServer:{
    command:'python3 -m http.server 4174 --bind 127.0.0.1',
    cwd: new URL('.', import.meta.url).pathname,
    url:'http://127.0.0.1:4174/',
    reuseExistingServer:false
  }
});
