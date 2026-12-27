import {test,expect} from '@playwright/test';
import {site} from './site.js';

test('Web Audio produces an impact, pauses its clock and resumes both buses',async({page})=>{
  test.setTimeout(60000);
  await page.addInitScript(()=>{
    window.clips=[];
    const filter=AudioContext.prototype.createBiquadFilter;
    AudioContext.prototype.createBiquadFilter=function(){
      const node=filter.call(this);
      window.outdoorFilter??=node;
      return node;
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      window.clips.push(Math.round(this.buffer.duration*1000));
      return start.apply(this,args);
    };
    // A parallel analyser measures the actual mix without replacing its destination.
    const compressor=AudioContext.prototype.createDynamicsCompressor;
    AudioContext.prototype.createDynamicsCompressor=function(){
      const output=compressor.call(this);
      const tap=this.createAnalyser();
      tap.fftSize=2048;
      output.connect(tap);
      const pcm=new Float32Array(tap.fftSize);
      window.mixer={ctx:this,level(){
        tap.getFloatTimeDomainData(pcm);
        return Math.sqrt(pcm.reduce((n,v)=>n+v*v,0)/pcm.length);
      }};
      return output;
    };
  });
  await page.setViewportSize({width:540,height:330});
  await page.goto(site+'?qa&profile=low&seed=25');
  const ambience=value=>page.evaluate(v=>{
    const slider=document.querySelector('#ambience');
    slider.value=v;
    slider.dispatchEvent(new Event('input'));
  },value);
  await ambience(0);
  await page.click('#start');
  await page.waitForFunction(()=>window.mixer?.ctx.state==='running'&&window.inspectRange().position[1]<2);
  await page.waitForFunction(()=>window.mixer.level()<.00001);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>window.clips.includes(240));
  await page.keyboard.up('w');
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>window.clips.includes(430));
  console.log('STEP_LAND',await page.evaluate(()=>window.clips));
  expect(await page.evaluate(()=>window.clips.filter(t=>t===430).length)).toBe(1);
  await page.waitForFunction(()=>window.mixer.level()<.00001);
  const peak=await page.evaluate(async()=>{
    window.qaHit(4.5,.59,1);
    let loudest=0;
    for(let n=0;n<20;n++){
      await new Promise(resolve=>setTimeout(resolve,25));
      loudest=Math.max(loudest,window.mixer.level());
    }
    return loudest;
  });
  console.log('AUDIO_IMPACT_RMS',peak);
  expect(peak).toBeGreaterThan(.001);
  await page.keyboard.press('p');
  await page.waitForFunction(()=>window.mixer.ctx.state==='suspended');
  const delta=await page.evaluate(async()=>{
    const ctx=window.mixer.ctx,t=ctx.currentTime;
    await new Promise(resolve=>setTimeout(resolve,150));
    return ctx.currentTime-t;
  });
  expect(delta).toBe(0);
  await ambience(1);
  await page.click('#start');
  await page.waitForFunction(()=>window.mixer.ctx.state==='running'&&window.mixer.level()>.0001);
  // Fly through the front panel without removing any of the decks above.
  await page.keyboard.press('f');
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>window.inspectRange().position[2]<-1.8);
  await page.keyboard.up('w');
  await page.keyboard.up('Shift');
  await page.waitForFunction(()=>window.inspectRange().sheltered&&window.outdoorFilter.frequency.value<1500);
  await page.evaluate(()=>{
    const [x,,z]=window.inspectRange().position;
    for(const y of [3.48,7.08,10.68])window.qaHit(x,y,z);
  });
  await page.waitForFunction(()=>!window.inspectRange().sheltered&&window.outdoorFilter.frequency.value>10000);
  console.log('OPEN_SKY_HZ',await page.evaluate(()=>window.outdoorFilter.frequency.value));
});
