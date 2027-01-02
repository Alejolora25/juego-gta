import {test,expect} from '@playwright/test';
import {site} from './site.js';

test('a second press during the last part of a fall carries through landing in Rapier',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:480,height:300});
  await page.goto(site+'?qa&matrix=1&profile=low&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<1.635);
  await page.keyboard.press('t');
  await page.keyboard.press('Space');
  const heights=await page.evaluate(async()=>{
    let top=0,pressed=null,low=Infinity;
    const start=performance.now();
    while(performance.now()-start<40000){
      await new Promise(requestAnimationFrame);
      const y=window.inspectRange().position[1];
      if(pressed===null){
        top=Math.max(top,y);
        if(top>2.4&&y<1.97){
          pressed=y;
          for(const event of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(event,{code:'Space'}));
        }
      }else{
        low=Math.min(low,y);
        if(y>2.4)return {top,pressed,low,again:y};
      }
    }
    return {top,pressed,low,again:0};
  });
  console.log('BUFFERED_JUMP',heights);
  expect(heights.pressed).toBeGreaterThan(1.66);
  expect(heights.low).toBeLessThan(heights.pressed);
  expect(heights.again).toBeGreaterThan(2.4);
});

test('a low ceiling holds crouch speed and camera until the capsule clears it',async({page})=>{
  await page.goto(site+'?qa&matrix=1&profile=low');
  await page.waitForSelector('#start');
  const result=await page.evaluate(async()=>{
    const {PhysicsWorld}=await import('./src/infrastructure/physics/PhysicsWorld.js');
    const {createPlayer}=await import('./src/sandbox/player.js');
    const pc=await import('playcanvas');
    const phy=await new PhysicsWorld().init();
    const {world,rapier:R}=phy;
    try{
      phy.addFloor(60);
      const camera=new pc.Entity();
      const player=createPlayer(world,R,camera);
      const keys={x:0,z:0,run:false,crouch:false};
      const step=()=>{
        player.tick(keys,1/60,9.81);
        phy.step(1/60);
        player.position();
      };
      for(let i=0;i<25;i++)step();
      keys.crouch=true;
      for(let i=0;i<15;i++)step();
      const roof=world.createCollider(R.ColliderDesc.cuboid(2,.1,2).setTranslation(0,1.35,16));
      step();
      keys.crouch=false;keys.z=1;keys.run=true;
      const z=player.body.translation().z;
      let eye=0;
      for(let i=0;i<12;i++){step();eye=Math.max(eye,camera.getPosition().y);}
      const under={height:eye,held:player.crouched,speed:(z-player.body.translation().z)*5};
      world.removeCollider(roof,true);
      for(let i=0;i<15;i++)step();
      const standing=!player.crouched,height=camera.getPosition().y;
      keys.z=.35;
      keys.run=false;
      for(let i=0;i<10;i++)step();
      const slow=player.pace;
      keys.z=1;
      step();
      const full=player.pace;
      const pos=player.body.translation();
      world.createCollider(R.ColliderDesc.cuboid(2,2,.1).setTranslation(0,1,pos.z-1));
      for(let i=0;i<25;i++)step();
      const blocked=player.pace;
      keys.fly=true;
      step();
      return {under,standing,height,slow,full,blocked,flight:player.pace};
    }finally{world.free();}
  });
  console.log('LOW_CEILING',result);
  expect(result.slow).toBeCloseTo(.35,1);
  expect(result.full).toBeCloseTo(1,1);
  expect(result.blocked).toBe(0);
  expect(result.flight).toBe(0);
  expect(result.under.held).toBe(true);
  expect(result.under.speed).toBeCloseTo(2.3,1);
  expect(result.under.height).toBeLessThan(1.25);
  expect(result.standing).toBe(true);
  expect(result.height).toBeGreaterThan(1.5);
});
