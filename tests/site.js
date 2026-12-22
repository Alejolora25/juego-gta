// Same browser scenarios run against the local build and the deployed Pages site.
export const site=process.env.CHECK_PAGES==='1'
  ? 'https://alejolora25.github.io/juego-gta/'
  : 'http://127.0.0.1:4173/juego-gta/';
