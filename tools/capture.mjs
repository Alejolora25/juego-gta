import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
const version=process.argv[2];
const url=version==='v2'?'http://127.0.0.1:4175/':'http://127.0.0.1:4173/juego-gta/';
const captures='captures/'+version;
await mkdir(captures,{recursive:true});
const errors=[];
// Each viewport has its own browser context. Share only successful pinned
// engine downloads within this single capture job. Preserve CORS headers.
const modules=new Map();
async function scene(map,touch=false){
  const page=await browser.newPage({viewport:{width:800,height:420},isMobile:touch,hasTouch:touch});
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message);});
  await page.route('https://cdn.jsdelivr.net/npm/**',async route=>{
    const src=route.request().url();
    if(!/@\d+\.\d+\.\d+\//.test(src))return route.continue();
    if(!modules.has(src)){
      const response=await route.fetch({timeout:55000});
      assert.equal(response.ok(),true,'Engine download failed '+src);
      const headers={...response.headers()};
      const body=await response.body();
      // APIResponse.body() is already decompressed.
      for(const name of ['content-encoding','content-length','transfer-encoding'])delete headers[name];
      modules.set(src,{headers,body});
      await response.dispose();
      console.log('ENGINE_DOWNLOAD',src,body.length);
    }
    return route.fulfill(modules.get(src));
  });
  await page.goto(url+'?qa&seed=25&profile=low&map='+map,{timeout:70000});
  await page.waitForFunction(()=>['menu','error'].includes(document.body.dataset.state));
  assert.equal(await page.getAttribute('body','data-state'),'menu');
  return page;
}
async function save(name,bytes){
  assert.ok(bytes.length>3000);
  await writeFile(captures+'/'+name+'.jpg',bytes);
  // Small contact prints for review in environments with read-only access to logs.
  if(process.env.CI){
    const data=bytes.toString('base64');
    for(let i=0;i<data.length;i+=6000) console.log('CAP_'+name+' '+data.slice(i,i+6000));
  }
}
async function snap(page,name){
  await save(name,await page.screenshot({type:'jpeg',quality:78}));
}
try{
  const page=await scene('port');
  await snap(page,'menu');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  await snap(page,'dock');
  await page.evaluate(async()=>{
    const pc=await import('playcanvas');
    const app=pc.Application.getApplication();
    const cam=app.root.findByName('View');
    const mount=cam.findByName('Impulse projector');
    window.takeView=async(pos,target)=>{
      const frame=await new Promise(resolve=>{
        window.qaNextView?.(pos,target);
        app.once('prerender',()=>{
          cam.setPosition(...pos);
          cam.lookAt(...target);
          mount.enabled=false;
        });
        app.once('postrender',()=>resolve(app.graphicsDevice.canvas.toDataURL('image/jpeg',.84)));
      });
      mount.enabled=true;
      return frame.split(',')[1];
    };
  });
  const view=async(name,pos,target)=>{
    const encoded=await page.evaluate(([a,b])=>window.takeView(a,b),[pos,target]);
    await save(name,Buffer.from(encoded,'base64'));
  };
  await view('vehicle',[11,2.3,17],[7,.8,13]);
  if(version==='v3'){
    const dockside=[-36,3.6,-35],hoist=[-27,13,-62];
    await view('hoist',dockside,hoist);
    await view('lock',[-45,2.1,-51],[-45,2.3,-87]);
    await view('hotel',[15,10,12],[26,9,-5]);
    await view('hotelFar',[14,10,44],[26,9,-5]);
    await view('terrace',[21,6.7,1.8],[25.3,6.3,-4]);
    await view('rearQuay',[10,3.2,-18],[1,4.2,-9]);
    await view('windows',[5,5.1,5],[3,5.4,0]);
    await view('trees',[-6,3.7,9],[-12,2.75,3]);
    await view('junction',[6,12,23],[14,0,10]);
    await view('apron',[2.5,1.45,5.55],[4.8,.65,1]);
    await view('coupe',[-11,2.05,10.6],[-7,.85,7]);
    await view('coupeDetail',[-9.4,1.05,10.35],[-8.25,.615,8]);
    await view('freight',[31,3.1,11],[26,1.3,7]);
    await view('pickup',[7.6,3,39],[3,.87,35]);
    const evening=async checked=>page.evaluate(on=>{
      const el=document.querySelector('#dusk');
      el.checked=on;
      el.dispatchEvent(new Event('input'));
      return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))));
    },checked);
    await view('dayQuay',[11,2.3,17],[3,3,3]);
    await evening(true);
    await view('hoistDusk',dockside,hoist);
    await view('duskQuay',[11,2.3,17],[3,3,3]);
    await view('duskHotel',[15,10,12],[26,9,-5]);
    await view('lamps',[1,4,20],[5,1,11]);
    await evening(false);
  }
  await view('facade',[10,5,11],[0,4,-2]);
  await page.evaluate(()=>{
    if(window.rangeReport)window.impactFrame=window.rangeReport().rows.length;
    window.qaHit(0,1.4,0);
  });
  await view('flash',[3,2,9],[0,2,0]);
  await view('smoke',[3,2,9],[0,2,0]);
  if(version==='v3'){
    // Sample the soot after the initial flash using simulated time.
    await page.waitForFunction(()=>window.rangeReport().rows.slice(window.impactFrame).reduce((sum,r)=>sum+r.simMs,0)>=900 ||
      window.rangeReport().rows.at(-1)?.particles===0);
    await view('soot',[3,2,9],[0,2,0]);
    await page.waitForFunction(()=>window.rangeReport().rows.at(-1)?.particles===0);
    await view('breach',[1,1.64,5],[0,2,-5]);
    await view('trace',[2.8,4.9,4],[0,0,0]);
    await view('inside',[.2,1.64,-3],[1.3,1.8,-9]);
  }
  await page.evaluate(()=>{for(const [x,z] of [[0,-9],[-4,-8],[4,-8],[-4,-2],[4,-2],[-7,-7],[7,-7],[-7,-2],[7,-2]])window.qaHit(x,.45,z);});
  for(let i=0;i<4;i++)await view('drop'+i,[12,6,17],[0,3,-3]);
  await page.waitForFunction(()=>window.inspectRange().secondary>0);
  if(version==='v3'){
    await view('crest',[12,6,17],[0,3,-3]);
    const landing=await page.evaluate(()=>window.inspectRange().lastLanding);
    assert.ok(landing?.every(Number.isFinite));
    const [lx,ly,lz]=landing;
    await view('landing',[lx+4,ly+2,lz+8],landing);
    await page.waitForFunction(()=>window.inspectRange().groups===0);
  }
  await view('rubble',[12,6,17],[0,3,-3]);
  if(version==='v3')await view('chips',[2.1,1.8,4],[.3,.1,-1.7]);
  if(version==='v3'){
    await page.keyboard.press('r');
    await page.waitForFunction(()=>window.inspectRange().destroyed===0);
    await page.evaluate(()=>{
      for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2]])window.qaHit(x,6.4,z);
    });
    await page.waitForFunction(()=>window.inspectRange().elevatedPiles>0);
    await view('upper',[7,12,12],[0,3,-4]);
    await page.evaluate(()=>window.qaHit(7,.86,13.95));
    await page.waitForFunction(()=>window.inspectRange().wrecks>0);
    await view('ignition',[11,2.3,17],[7,.8,13]);
    await view('cinders',[11,2.3,17],[7,.8,13]);
    for(let i=0;i<8;i++)await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(true))));
    const [x,y,z]=await page.evaluate(()=>window.inspectRange().wreckPosition);
    await view('wreck',[x+5,y+3,z+5],[x,y+.6,z]);
    await view('cabin',[x+1,y+1.38,z+3.12],[x,y+.25,z]);
    // Isolate the second hit from stray debris. Only pose the wreck.
    // Use normal shot travel, Rapier impact and a moving camera target.
    await page.evaluate(()=>{
      window.qaRollWreck({x:7,y:4,z:13},{x:0,y:0,z:0});
      window.qaFireFrom([7,4,16],[7,4,13]);
    });
    await page.waitForFunction(()=>window.inspectRange().stripped===1,null,{timeout:10000});
    await page.waitForFunction(()=>window.inspectRange().reload===0);
    const [wx,wy,wz]=await page.evaluate(()=>window.inspectRange().wreckPosition);
    await view('stripped',[wx+1,wy+1.65,wz+4],[wx,wy,wz]);
    await view('fold',[wx+3.4,wy+1.96,wz+2.8],[wx+.75,wy+.22,wz]);
    await page.evaluate(()=>window.qaRollWreck({x:0,y:1.15,z:23},{x:0,y:0,z:0}));
    await page.waitForFunction(()=>{
      const p=window.inspectRange().wreckPosition;
      return p&&p[2]>22.5&&p[1]<.54;
    });
    await view('grounded',[-.64,.78,19.55],[0,.47,23]);

    await page.evaluate(()=>window.qaHit(26.8,2.6,7.95));
    await page.waitForFunction(()=>window.inspectRange().cargo[0]?.[0]>27.65);
    await view('cargo',[34,6,13],[26,1.5,6]);
    await page.keyboard.press('r');
    await page.waitForFunction(()=>window.inspectRange().destroyed===0);
    await page.evaluate(()=>{for(const hit of [[-7,2,-4],[4,2,-5],[5,4,-7],[6,1,-9],[-5,2,-9]])window.qaHit(...hit);});
    await view('joint',[12,4,10],[0,4,-4]);
    await page.waitForFunction(()=>window.inspectRange().warningPuffs>=2);
    await view('sift',[1.9,3.4,6.4],[0,2.52,0]);
    await page.waitForFunction(()=>window.inspectRange().maxCompound===67);
    await view('jointFall',[12,4,10],[0,4,-4]);
    await page.waitForFunction(()=>window.inspectRange().groups===0);
    await view('jointRest',[12,4,10],[0,4,-4]);
    await page.keyboard.press('r');
    await page.waitForFunction(()=>window.inspectRange().destroyed===0);
    await page.evaluate(()=>{
      for(const hit of [[1,3,-1],[3,4,-4],[-4,3,-3],[-5,0,-5],[-1,3,-4]])window.qaHit(...hit);
    });
    const angle=[-11,3.1,10],center=[0,4,-4];
    await view('lastDeck',angle,center);
    await page.waitForFunction(()=>window.inspectRange().maxCompound===62);
    // Compound pivot starts at 8.13. Wait for actual travel rather than
    // capturing a second frame at the moment the connection breaks.
    await page.waitForFunction(()=>{
      const s=window.inspectRange();
      return s.secondary>0||s.sections.some(p=>p[1]<6.6);
    });
    await view('lastDrop',angle,center);
    await page.waitForFunction(()=>window.inspectRange().secondary>0&&!window.inspectRange().groups);
    await view('lastRest',angle,center);
    await page.keyboard.press('r');
    await page.waitForFunction(()=>window.inspectRange().destroyed===0);
    const status=await page.evaluate(()=>{
      for(const hit of [[6,1.68,-9],[3,3.48,-7.5],[-6,1.68,-9],[6,.45,0]])window.qaHit(...hit);
      return window.inspectRange().unstable;
    });
    assert.equal(status,1);
    const outside=[15,4,-17],facade=[0,4,-4];
    await view('corners',outside,facade);
    await page.waitForFunction(()=>window.inspectRange().sections.some(p=>p[1]<6.4)||window.inspectRange().secondary);
    await view('cornersFall',outside,facade);
    await page.waitForFunction(()=>window.inspectRange().secondary>0&&!window.inspectRange().groups);
    const landing=await page.evaluate(()=>window.inspectRange());
    console.log('CORNER_DROP',landing.cascades,landing.maxCompound,landing.warningPuffs,landing.secondary);
    assert.equal(landing.maxCompound,67);
    assert.equal(landing.warningPuffs,4);
    await view('cornersRest',outside,facade);
    // Trigger a real projectile from above the released Patio roof and
    // sample from the same elevated camera before and after the cut.
    await page.keyboard.press('p');
    await page.selectOption('#scenario','yard');
    await page.selectOption('#playMode','air');
    await page.click('#settingsButton');
    await page.locator('#gravity').fill('2');
    await page.click('#closeSettings');
    await page.click('#start');
    await page.waitForFunction(()=>window.inspectRange().colliders===89);
    const overhead=[3,16,1],roof=[0,3,-4.5];
    await view('roofBefore',overhead,roof);
    await page.evaluate(()=>{
      for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2],[4,-2]])window.qaHit(x,.45,z);
    });
    await page.waitForFunction(()=>window.inspectRange().airWindow>0);
    await snap(page,'aimWindow');
    await page.evaluate(()=>{
      window.qaFireFrom([0,7,-4.5],[0,0,-4.5]);
    });
    await page.waitForFunction(()=>window.inspectRange().airHits===1,null,{timeout:15000}).catch(async error=>{
      console.log('ROOF_TRACE',JSON.stringify(await page.evaluate(()=>window.inspectRange())));
      throw error;
    });
    await snap(page,'cutWin');
    await view('roofCut',overhead,roof);
    await page.waitForFunction(()=>window.inspectRange().groups===0||window.inspectRange().sections.some(p=>p[1]<2.45));
    await view('roofFall',overhead,roof);
    await page.waitForFunction(()=>{
      const s=window.inspectRange();
      return !s.groups&&s.piles>0&&!s.reload&&!s.particles;
    },null,{timeout:45000});
    const [hx,hy,hz]=await page.evaluate(()=>window.qaRubblePoint());
    const heapAngle=[hx+4.8,hy+2.2,hz+6.8],heapAim=[hx,hy+.65,hz];
    await view('heapStill',heapAngle,heapAim);
    await page.evaluate(()=>{
      const [x,y,z]=window.qaRubblePoint();
      window.qaFireFrom([x,y+1.2,z],[x,y,z]);
    });
    await page.waitForFunction(()=>window.inspectRange().rubbleLifted>0);
    await view('heapPulse',heapAngle,heapAim);
    await view('heapArc',heapAngle,heapAim);
    await page.waitForFunction(()=>window.inspectRange().droppingPiles===0);
    await view('heapRest',heapAngle,heapAim);
    await page.keyboard.press('r');
    await page.waitForFunction(()=>!window.inspectRange().destroyed);
    await page.evaluate(()=>window.qaFireFrom([-12,1.4,6],[-12,1.4,3]));
    await page.waitForFunction(()=>window.qaTrees()[0]?.up<.89);
    await view('treeFall',[-6,3.7,9],[-12,2.75,3]);
    await page.waitForFunction(()=>window.qaTrees()[0]?.up<.56&&window.inspectRange().reload===0);
    await view('treeDrift',[-6,3.7,9],[-12,2.75,3]);
    const tree=await page.evaluate(()=>window.qaTrees()[0].at);
    await view('treeRest',[tree[0]+6,4,tree[2]+7],tree);
    await page.waitForFunction(()=>window.rangeReport().rows.at(-1)?.particles===0,null,{timeout:40000});
    const fallen=await page.evaluate(()=>window.qaTrees()[0]);
    console.log('TREE_SIDE',JSON.stringify(fallen));
    await view('treeSide',[-6.8,3.6,3],[-12,1.4,1.45]);
    await page.keyboard.press('r');
    await page.waitForFunction(()=>!window.inspectRange().destroyed);
    await view('waterfront',[-42,3.6,1],[-45,.8,10]);
    await view('deck',[-37,2.1,12.5],[-45,.18,10]);
    await view('gates',[-45,1.65,10],[-61,3.5,10]);
    await page.evaluate(()=>window.qaFireFrom([-45,2.1,10],[-45,.43,5.1]));
    await page.waitForFunction(()=>window.inspectRange().destroyed>0);
    await view('railBreak',[-42,3.6,1],[-45,.8,10]);
    await page.keyboard.press('r');
    await page.waitForFunction(()=>window.inspectRange().destroyed===0);
    await page.evaluate(()=>window.qaFireFrom([-45,5,0],[-45,0,0]));
    await page.waitForFunction(()=>window.inspectRange().splashes===1);
    await view('spray',[-43,2.2,-5],[-45,1.14,0]);
    await page.waitForFunction(()=>window.inspectRange().reload<.42);
    await view('wake',[-43,5,-5],[-45,0,0]);
    await page.keyboard.press('r');
    await page.waitForFunction(()=>!window.inspectRange().splashes);
    await page.evaluate(()=>{
      window.qaHit(7,.8,13);
      if(!window.qaRollWreck({x:-45,y:3,z:0},{x:0,y:-4,z:0}))throw Error('wreck missing');
    });
    await page.waitForFunction(()=>window.inspectRange().waterLandings>0);
    await view('wetCar',[-43,2.2,-5],[-45,.6,0]);
    await view('wetSide',[-40,3.7,-3],[-45,.45,0]);
    await page.waitForFunction(()=>window.inspectRange().steamPuffs>=3);
    await view('steam',[-43,2.2,-5],[-45,1.25,0]);
  }
  await page.close();
  const mobile=await scene('yard',true);
  if(version==='v3'){
    await mobile.selectOption('#playMode','circuit');
    await snap(mobile,'trioMenu');
  }
  await mobile.tap('#start');
  await mobile.waitForFunction(()=>window.inspectRange().position[1]<2);
  if(version==='v3'){
    await mobile.waitForSelector('#objective');
    await snap(mobile,'trio');
    await mobile.tap('#pause');
    await mobile.selectOption('#playMode','free');
    await mobile.tap('#start');
    await mobile.waitForSelector('#objective',{state:'hidden'});
  }
  await snap(mobile,'mobile');
  if(version==='v3'){
    await mobile.tap('#focusAim');
    await mobile.waitForFunction(()=>window.inspectRange().fov<45);
    await snap(mobile,'focus');
    await mobile.tap('#slow');
    // Observe the mobile shot in flight, before Rapier reports the impact.
    await mobile.evaluate(async()=>{
      const pc=await import('playcanvas');
      const app=pc.Application.getApplication();
      window.flightFrame=new Promise(resolve=>{
        const inspect=()=>{
          const node=app.root.findByName('Pulso 25');
          if(!node?.enabled||node.getPosition().z>13)return;
          app.off('postrender',inspect);
          resolve(app.graphicsDevice.canvas.toDataURL('image/jpeg',.92).split(',')[1]);
        };
        app.on('postrender',inspect);
      });
    });
    await mobile.tap('#fire');
    await mobile.waitForSelector('#feedback');
    await snap(mobile,'feedback');
    const flight=await mobile.evaluate(async()=>{
      const pc=await import('playcanvas');
      if(pc.Application.getApplication().root.findByName('Pulso 25')?.enabled)throw Error('Pulse remained after hit');
      return Promise.race([window.flightFrame,new Promise(resolve=>setTimeout(()=>resolve(null),500))]);
    });
    assert.ok(flight,'no live pulse captured');
    await save('flight',Buffer.from(flight,'base64'));
    await mobile.tap('#pause');
    await mobile.tap('#reset');
    await mobile.waitForFunction(()=>window.inspectRange().fov===70);
    await mobile.tap('#pause');
    await mobile.tap('#settingsButton');
    await mobile.check('#leftHand');
    await mobile.check('#autoRun');
    await mobile.locator('#padInset').fill('40');
    await mobile.locator('#padSize').fill('115');
    await mobile.tap('#closeSettings');
    await mobile.tap('#start');
    await snap(mobile,'southpaw');
    const cdp=await mobile.context().newCDPSession(mobile);
    const b=await mobile.locator('#stick').boundingBox();
    const point={id:1,x:b.x+b.width/2,y:b.y+b.height/2};
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    point.y-=b.height*.48;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point]});
    await mobile.waitForFunction(()=>window.inspectRange().running);
    await snap(mobile,'sprint');
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await mobile.tap('#pause');
    await mobile.selectOption('#playMode','air');
    await mobile.tap('#settingsButton');
    await mobile.check('#showFps');
    await mobile.tap('#closeSettings');
    await mobile.tap('#start');
    for(const [name,width,height] of [['compact',480,270],['upright',360,740]]){
      await mobile.setViewportSize({width,height});
      await mobile.waitForSelector('#objective');
      await mobile.waitForFunction(()=>window.inspectRange().position[1]<1.64);
      await snap(mobile,name);
    }
    // The rear lens and both sides of its rim must project inside the
    // portrait viewport at rest and under magnification.
    for(const zoom of [false,true]){
      if(zoom){
        await mobile.tap('#focusAim');
        await mobile.waitForFunction(()=>window.inspectRange().fov<45);
      }
      const rim=await mobile.evaluate(async()=>{
        const pc=await import('playcanvas');
        const cam=pc.Application.getApplication().root.findByName('View');
        const model=cam.findByName('Impulse projector').getWorldTransform();
        return [-30,0,30].map(x=>{
          const world=model.transformPoint(new pc.Vec3(x,103,81));
          const p=cam.camera.worldToScreen(world);
          return [p.x/innerWidth,p.y/innerHeight];
        });
      });
      console.log('PORTRAIT_OPTIC',zoom,JSON.stringify(rim));
      assert.ok(rim.every(([x,y])=>x>0&&x<1&&y>.5&&y<1));
      if(zoom)await snap(mobile,'uprightFocus');
    }
    // Real touch inputs only. A separate run keeps gravity and sensitivity
    // independent of the synthetic overhead camera and left-hand presets.
    const pad=await scene('yard',true);
    try{
      await pad.selectOption('#playMode','air');
      await pad.tap('#settingsButton');
      await pad.locator('#gravity').fill('2');
      await pad.tap('#closeSettings');
      await pad.tap('#start');
      await pad.waitForFunction(()=>window.inspectRange().position[1]<1.64);
      const controls=await pad.context().newCDPSession(pad);
      async function aim(dx,dy){
        for(const [type,x,y] of [['touchStart',350,181],['touchMove',350+dx,181+dy],['touchEnd',0,0]])
          await controls.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{id:8,x,y}]:[]});
      }
      async function trace(){
        const state=await pad.evaluate(()=>window.inspectRange());
        console.log('PLAYER_ROUTE',state.shots,state.destroyed,state.groups,state.airRecord,state.direction,state.position,state.sections,state.lastPulse);
        return state;
      }
      for(const [i,[dx,dy]] of [[0,35],[0,-11],[105,7]].entries()){
        await aim(dx,dy);
        await pad.tap('#fire');
        await pad.waitForFunction(n=>{
          const s=window.inspectRange();
          return s.shots===n&&s.reload===0;
        },i+1);
        await trace();
        // Allow loose chips from the two earlier shots to clear the sightline.
        // They have real colliders and can intercept a later shot. This is
        // ordinary simulation time, without a reset or an injected impact.
        if(i<2)await pad.waitForFunction(()=>window.inspectRange().debris===0,null,{timeout:75000});
      }
      await aim(-105,-72);
      await pad.waitForFunction(()=>window.inspectRange().groups>0,null,{timeout:8000}).catch(async error=>{
        await trace();
        await snap(pad,'missedRelease');
        throw error;
      });
      await pad.tap('#fire');
      await pad.waitForFunction(()=>window.inspectRange().airRecord>0||!window.inspectRange().groups);
      const result=await trace();
      await snap(pad,result.airRecord?'touchCut':'touchMiss');
      const pulses=await pad.evaluate(async()=>{
        const pc=await import('playcanvas');
        const nodes=pc.Application.getApplication().root.find(n=>n.name==='Pulso 25');
        return nodes.map(n=>n.enabled);
      });
      assert.deepEqual(pulses,[false],'four sequential shots should reuse one pulse');
      assert.equal(result.airRecord,4,'the four-touch route must cut a moving group');
      await pad.tap('#pause');
      await pad.waitForSelector('#breakdown');
      await snap(pad,'touchScore');
      for(const [width,height] of [[800,420],[660,350],[480,270]]){
        await pad.setViewportSize({width,height});
        const bounds=await pad.evaluate(()=>{
          const visible=[...document.querySelectorAll('#menu button,#menu select,#menu .hint,#record,#breakdown')]
            .map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height);
          return [Math.ceil(Math.max(...visible.map(r=>r.right))),Math.ceil(Math.max(...visible.map(r=>r.bottom)))];
        });
        console.log('PAUSE_BOUNDS',width,height,...bounds);
        if(width===480)await snap(pad,'pauseCompact');
        assert.ok(bounds[0]<=width&&bounds[1]<=height,'pause outside mobile viewport');
      }
      await pad.selectOption('#scenario','port');
      await pad.waitForFunction(()=>document.getElementById('record').textContent.includes('—'));
      await snap(pad,'changeMap');
      await pad.selectOption('#playMode','points');
      await pad.tap('#undoSelection');
      assert.equal(await pad.inputValue('#scenario'),'yard');
      assert.equal(await pad.inputValue('#playMode'),'air');
      await pad.waitForFunction(()=>document.getElementById('record').textContent.includes('mapa · 4'));
      assert.equal(await pad.evaluate(()=>window.inspectRange().airRecord),4);
    }finally{await pad.close();}
  }
  await mobile.close();
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
