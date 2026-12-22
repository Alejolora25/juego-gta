import {test, expect} from '@playwright/test';

test('campaign reference at 800x450', async ({page}, info) => {
  test.setTimeout(90000);
  await page.setViewportSize({width:800,height:450});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const start=Date.now();
  await page.goto('http://127.0.0.1:4173/urban-legacy.html');
  await expect(page.locator('#loading')).toBeHidden({timeout:45000});
  await page.waitForFunction(()=>typeof document.getElementById('play').onclick==='function');
  await page.locator('#play').click({timeout:45000});
  await expect(page.locator('#intro')).toBeHidden();
  const startupMs=Date.now()-start;
  const sample=await page.evaluate(async()=>{
    const frames=[];
    for(let i=0;i<21;i++) frames.push(await new Promise(requestAnimationFrame));
    const times=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b);
    return {fps:20000/(frames[20]-frames[0]),p95Ms:times[18],renderer:document.querySelector('canvas').getContext('webgl2')?.getParameter(7937)};
  });
  console.log('CAMPAIGN_BASELINE',JSON.stringify({startupMs,...sample}));
  await page.screenshot({path:info.outputPath('campaign.png')});
  expect(errors).toEqual([]);
});
