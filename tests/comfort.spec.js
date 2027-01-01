import {test,expect} from '@playwright/test';
import {site} from './site.js';

test('touch comfort survives reload and unavailable vibration, with a blocked save isolated to this session',async({browser})=>{
  test.setTimeout(110000);
  const page=await browser.newPage({viewport:{width:740,height:360},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.addInitScript(()=>Object.defineProperty(navigator,'vibrate',{value:undefined}));
    await page.goto(site);
    const steady=page.locator('#steadyView'),soft=page.locator('#softFlash');
    await page.tap('#settingsButton');
    await expect(page.locator('#pulseOption')).toBeHidden();
    await expect(steady).toBeChecked();
    await steady.uncheck();
    await soft.check();
    await page.reload();
    await page.tap('#settingsButton');
    await expect(steady).not.toBeChecked();
    await expect(soft).toBeChecked();
    await page.evaluate(()=>{
      const save=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k==='zona-cero:controls:1')throw new DOMException('Full','QuotaExceededError');
        return save.call(this,k,v);
      };
    });
    await steady.check();
    await expect(page.locator('#prefsNote')).toContainText('Almacenamiento restringido');
    await page.reload();
    await page.tap('#settingsButton');
    await expect(steady).not.toBeChecked();
    await expect(soft).toBeChecked();

    // Lab defaults are isolated from both OS and stored preferences.
    await page.goto(site+'?qa&profile=medium&map=port');
    await page.tap('#settingsButton');
    await expect(soft).not.toBeChecked();
    await expect(steady).not.toBeChecked();
    await steady.check();
    await soft.check();
    await page.check('#toggleCrouch');
    await page.tap('#closeSettings');
    await page.tap('#start');
    await page.waitForFunction(()=>window.inspectRange().position[1]<2);
    await page.evaluate(async()=>{
      const pc=await import('playcanvas');
      const app=pc.Application.getApplication();
      const mount=app.root.findByName('Impulse projector'),light=app.root.findByName('Flash');
      const pose=()=>[...mount.getLocalPosition().toArray(),...mount.getLocalEulerAngles().toArray()];
      const start=pose();
      const observation=window.comfort={frames:0,drift:0,flash:false,peak:0};
      app.on('postrender',()=>{
        const state=window.inspectRange();
        if(!state.shots)return;
        observation.frames++;
        observation.flash||=light.enabled;
        observation.peak=Math.max(observation.peak,state.submittedParticles);
        pose().forEach((v,i)=>{observation.drift=Math.max(observation.drift,Math.abs(v-start[i]));});
      });
    });
    await page.tap('#fire');
    await page.waitForFunction(()=>window.inspectRange().destroyed>0&&window.comfort.frames>=5&&window.inspectRange().reload===0);
    const sample=await page.evaluate(()=>({...window.comfort,shots:window.inspectRange().shots,settings:window.inspectRange().settings}));
    console.log('COMFORT',sample.frames,sample.drift,sample.flash,sample.peak,sample.shots);
    expect(sample).toMatchObject({flash:false,shots:1,settings:{pulseTouch:false,softFlash:true,steadyView:true,low:false}});
    expect(sample.peak).toBeGreaterThan(0);
    expect(sample.drift).toBeLessThan(.001);
    // Pause clears live input but must not stand up the player who chose
    // a persistent stance. Rejecting a map change resumes the same attempt.
    await page.tap('#crouch');
    await page.waitForFunction(()=>window.inspectRange().crouched);
    await page.tap('#pause');
    await page.selectOption('#scenario','yard');
    await page.tap('#undoSelection');
    await page.tap('#start');
    await page.waitForFunction(()=>window.inspectRange().position[1]<1.1);
    await expect(page.locator('#crouch')).toHaveAttribute('aria-pressed','true');
    expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({crouched:true,shots:1,activeScenario:'port'});
    await page.tap('#pause');
    await page.tap('#settingsButton');
    await page.uncheck('#toggleCrouch');
    await page.tap('#closeSettings');
    await page.tap('#start');
    await page.waitForFunction(()=>!window.inspectRange().crouched&&window.inspectRange().position[1]>1.5);
    await expect(page.locator('#crouch')).toHaveAttribute('aria-pressed','false');
    expect(errors).toEqual([]);
  }finally{await page.close();}
});
