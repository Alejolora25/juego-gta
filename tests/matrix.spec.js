import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {auditSeries} from '../tools/audit-series.mjs';
import {site} from './site.js';

test('mobile matrix completes two runs and exports verified data',async({browser})=>{
  test.setTimeout(210000);
  const page=await browser.newPage({viewport:{width:500,height:310},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.goto(site+'bench.html');
    await expect(page.locator('#profiles input')).toHaveCount(6);
    await expect(page.locator('#cases input:checked')).toHaveCount(8);
    await page.locator('#cases input').evaluateAll(els=>els.forEach(e=>e.checked=['shot','resets'].includes(e.value)));
    await page.selectOption('#map','yard');
    await page.selectOption('#light','dusk');
    await expect(page.locator('#reference')).toBeHidden();
    await page.tap('#go');
    await expect(page.locator('#message')).toContainText('Serie terminada',{timeout:190000});
    await expect(page.locator('#device')).toBeVisible();
    await expect(page.locator('#comparison')).toBeHidden();
    await expect(page.locator('tbody tr').last().locator('td').nth(2)).toHaveText(/\d+ × \d+/);
    await expect(page.locator('tbody tr').last().locator('td').nth(6)).toHaveText(/^\d+\.\d$/);
    for(const format of ['json','csv']){
      const event=page.waitForEvent('download');
      await page.tap('#'+format);
      const data=await readFile(await (await event).path(),'utf8');
      if(format==='json'){
        const reports=JSON.parse(data);
        expect(reports.map(r=>r.case)).toEqual(['shot','resets']);
        expect(reports.map(r=>r.seriesIndex)).toEqual([1,2]);
        expect(reports.every(r=>r.seriesStatus==='complete'&&r.seriesCount===2&&r.seriesTarget===2&&!r.summaryOnly)).toBe(true);
        expect(reports.every(r=>r.initial.dusk&&r.valid&&r.done&&r.summary.width>0&&r.warmup===60)).toBeTruthy();
        expect(reports.every(r=>r.summary.firstPlayMs>=r.menuMs&&r.summary.clickToPlayMs>=0)).toBeTruthy();
        expect(reports[0].build).toMatch(/^3\.\d+\.\d+[^+]*\+(?:[a-f0-9]{12}|local)$/);
        for(const report of reports){
          const {rows,summary}=report;
          expect(report.status).toBe('complete');
          expect(summary.gpuStatus).toBe(!summary.gpuTimerAvailable?'unavailable':summary.gpuSamples?'sampled':'no-samples');
          if(!summary.gpuSamples){
            expect(summary.gpuMeanMs).toBeNull();
            expect(summary.gpuP95Ms).toBeNull();
          }
          expect(rows.every(r=>r.dusk)).toBe(true);
          expect(summary.measuredSteps).toBe(600);
          expect(summary.renderSamples).toBe(rows.length);
          const samples=rows.filter(r=>Number.isFinite(r.gpuMs)).length;
          expect(summary.gpuSamples).toBe(samples);
          expect(summary.gpuMissingFrames).toBe(rows.length-samples);
          await expect(page.locator('tbody tr').nth(reports.indexOf(report)).locator('td').last())
            .toHaveText(samples+' / '+rows.length);
          expect(rows.every(r=>r.draws>0&&r.triangles>1000&&Number.isFinite(r.renderCpuMs))).toBe(true);
          expect(summary.peakTriangles).toBe(Math.max(...rows.map(r=>r.triangles)));
          expect(summary.peakDraws).toBe(Math.max(...rows.map(r=>r.draws)));
          expect(summary.gpuSamples).toBe(rows.filter(r=>r.gpuMs!==null).length);
          expect(summary.peakUpdateCpuMs).toBe(Math.max(...rows.map(r=>r.updateCpuMs)));
          expect(rows.every(r=>r.updateCpuMs+.0001>=r.effectsCpuMs+r.syncCpuMs+r.physicsMs+r.playerMs)).toBe(true);
          if(!summary.gpuTimerAvailable)expect(summary.gpuSamples).toBe(0);
          expect(rows.reduce((n,row)=>n+row.steps,0)).toBe(600);
          expect(summary.simulatedMs).toBeCloseTo(10000,5);
          expect(report.exercised&&summary.stableSettings&&summary.stableResolution).toBe(true);
          expect(summary.stalls).toBe(rows.filter(r=>r.ms>=50).length);
          expect(summary.worstMs).toBeGreaterThanOrEqual(summary.p99);
        }
        expect(reports[0].summary.v2Fps).toBeNull();
        expect(reports[1].summary.resets).toBe(9);
        expect(reports[1].summary.scheduledResets).toBe(9);
        expect(reports[1].summary.resetScheduleValid).toBe(true);
        const boundaries=[];
        let steps=0;
        for(const row of reports[1].rows){
          if(row.resetEvent){
            expect(row.resetAfterStep).toBe(steps);
            boundaries.push(steps);
          }else expect(row.resetAfterStep).toBeNull();
          steps+=row.steps;
        }
        expect(boundaries).toEqual([61,121,181,241,301,361,421,481,541]);
        expect(reports[0].summary.peakPostResetMs).toBeNull();
        expect(reports[0].summary.peakResetMs).toBeNull();
        expect(reports[1].summary.peakResetMs).toBeGreaterThanOrEqual(0);
        expect(reports[1].summary.postResetSamples).toBe(9);
        expect(reports[1].summary.peakPostResetMs).toBeGreaterThan(0);
        console.log('RESTART_COST',JSON.stringify(reports[1].summary));
      }else{
        expect(data.trim().split('\n')).toHaveLength(3);
        for(const key of ['softFlash','steadyView','seriesStatus','seriesIndex','seriesTarget','seriesCount','peakPostResetMs','build','longFrames','stalls','longestRun','worstMs','gpuP95Ms','contactLandings'])
          expect(data.split('\n')[0]).toContain(key);
      }
    }
    await page.reload();
    await page.tap('#recover');
    await expect(page.locator('tbody tr')).toHaveCount(2);
    const recovered=page.waitForEvent('download');
    await page.tap('#json');
    const backup=JSON.parse(await readFile(await (await recovered).path(),'utf8'));
    expect(backup.map(r=>r.case)).toEqual(['shot','resets']);
    expect(backup.every(r=>r.summaryOnly&&!r.rows&&r.seriesStatus==='complete')).toBe(true);
    expect(backup[1].summary.resets).toBe(9);
    expect(backup[0].seriesId).toBeTruthy();
    expect(backup[0].seriesId).toBe(backup[1].seriesId);
    // A duplicate valid row must not count as a completed second trial.
    await page.evaluate(()=>{
      const base='zona-cero:series:1:';
      const bank=sessionStorage.getItem(base+'active')==='next'?base+'next:':base;
      sessionStorage.setItem(bank+1,sessionStorage.getItem(bank+0));
    });
    await page.reload();
    await page.tap('#recover');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.locator('#message')).toContainText('1 de 2. Copia incompleta');
    await page.tap('#discard');
    await expect(page.locator('#backup')).toBeHidden();
    expect(errors).toEqual([]);
  }finally{await page.close();}
});

test('one mobile session repairs two breaches and a collapse without reloading',async({browser})=>{
  test.setTimeout(210000);
  const page=await browser.newPage({viewport:{width:460,height:270},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.goto(site+'bench.html');
    await page.selectOption('#mode','endurance');
    await expect(page.locator('#cases')).toBeHidden();
    const extra=page.locator('#profiles input[value="medium"]');
    await extra.check();
    await page.tap('#go');
    await expect(page.locator('#message')).toContainText('un solo perfil');
    await extra.uncheck();
    let sessions=0;
    page.on('frameattached',()=>sessions++);
    await page.tap('#go');
    await expect(page.locator('#message')).toContainText('Partida completa',{timeout:190000});
    await expect(page.locator('#trends')).toBeHidden();
    expect(sessions).toBe(1);
    await expect(page.locator('iframe')).toHaveCount(0);
    const event=page.waitForEvent('download');
    await page.tap('#json');
    const reports=JSON.parse(await readFile(await (await event).path(),'utf8'));
    const audit=auditSeries(reports);
    expect(audit).toMatchObject({mode:'endurance',verified:0,summaryOnly:3,comparison:{cycles:3}});
    console.log('SUSTAINED',JSON.stringify(reports.map(({valid,summary:s,initial:i})=>
      [valid,s.cycle,s.pattern,s.maxRepaired,s.secondary,i.batches,s.endBatches,s.endColliders])));
    expect(reports.map(r=>r.summary.pattern)).toEqual(['breach','breach','collapse']);
    for(const [i,r] of reports.entries()){
      expect(r.valid&&r.done&&r.synthetic).toBeTruthy();
      expect(r.rows).toBeUndefined();
      expect(r.summary.cycle).toBe(i+1);
      expect(r.summary.measuredSteps).toBe(360);
      expect(r.summary.simulatedMs).toBeCloseTo(6000,5);
      expect(r.summary.deltaFps).toBeNull();
      expect(r.summary.deltaP99Ms).toBeNull();
      expect(r.summary.peakTraces).toBeGreaterThan(0);
      expect(r.summary.resets).toBe(1);
      expect(r.summary.scheduledResets).toBe(1);
      expect(r.summary.resetScheduleValid).toBe(true);
      if(i===2)expect(r.summary.contactLandings).toBeGreaterThan(0);
      expect(r.summary.endColliders).toBe(794);
      expect(r.summary.endBatches).toBe(r.initial.batches);
      expect(r.summary.totalElapsedMs).toBeGreaterThan(reports[i-1]?.summary.totalElapsedMs??0);
    }
    // Read the same three cycles twice. A damaged cycle number cannot be
    // relabelled as the next measurement or complete a truncated session.
    await page.reload();
    await page.tap('#recover');
    await expect(page.locator('tbody tr')).toHaveCount(3);
    await page.evaluate(()=>{
      const key='zona-cero:series:1:';
      const active=sessionStorage.getItem(key+'active');
      const prefix=active==='next'?key+'next:':key;
      const row=JSON.parse(sessionStorage.getItem(prefix+'2'));
      row.summary.cycle=2;
      sessionStorage.setItem(prefix+'2',JSON.stringify(row));
    });
    await page.reload();
    await page.tap('#recover');
    await expect(page.locator('tbody tr')).toHaveCount(2);
    await expect(page.locator('#message')).toContainText('2 de 3. Copia incompleta');
    expect(errors).toEqual([]);
  }finally{await page.close();}
});

test('screen lock is optional and a late grant after stopping is released',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'wakeLock',{value:{request:()=>new Promise(resolve=>{
      window.grant=()=>resolve({release:async()=>{window.releases=(window.releases??0)+1;}});
    })}});
  });
  await page.goto(site+'bench.html');
  await page.evaluate(()=>{
    document.getElementById('go').click();
    document.getElementById('stop').click();
    window.grant();
  });
  await page.waitForFunction(()=>window.releases===1);
  await expect(page.locator('iframe')).toHaveCount(0);
});

test('reference summary survives recovery and flags a missing reset sample',async({page})=>{
  await page.goto(site+'bench.html');
  await page.evaluate(()=>{
    // Synthetic recovery fixture. No timing in this test is a measurement.
    const keys=['idle','walk','shot','burst','partial','collapse','debris','resets'];
    const prefix='zona-cero:series:1:';
    sessionStorage.setItem(prefix+'count','8');
    keys.forEach((name,i)=>sessionStorage.setItem(prefix+i,JSON.stringify({
      summaryOnly:true,referenceRun:true,build:'fixture',browser:'Test',dpr:1,case:name,
      warmup:60,ticks:600,limit:600,seed:25,done:true,valid:true,exercised:true,
      adapter:{renderer:'SwiftShader',api:'WebGL 2.0',acceleration:'software'},
      initial:{profile:'low',effective:'low',scenario:'port',shadows:false},
      summary:{stableResolution:true,stableSettings:true,width:557,height:213,
        resets:9,postResetSamples:9,scheduledResets:9,resetScheduleValid:true,fps:55,p95:25,p99:26+i}
    })));
  });
  await page.reload();
  await page.click('#recover');
  const panel=page.locator('#comparison');
  await expect(panel).toContainText('55.00 FPS');
  await expect(panel).toContainText('Reinicios (33.0 ms)');
  await expect(panel).toContainText('Sin comparación física');
  await page.evaluate(()=>{
    const key='zona-cero:series:1:7';
    const row=JSON.parse(sessionStorage.getItem(key));
    row.summary.postResetSamples--;
    sessionStorage.setItem(key,JSON.stringify(row));
  });
  await page.reload();
  await page.click('#recover');
  await expect(panel).toContainText('sin comparación global');
});

test('optional mobile review exports nine human ratings separate from timings',async({browser})=>{
  const page=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,isMobile:true});
  try{
    await page.goto(site+'bench.html');
    await page.tap('#review summary');
    await page.selectOption('#rating [name=scenario]','both');
    await page.selectOption('#rating [name=profile]','low');
    await page.selectOption('#rating [name=audio]','speaker');
    const ratings=page.locator('#scores fieldset');
    await expect(ratings).toHaveCount(9);
    for(let i=0;i<9;i++){
      await expect(page.locator('#saveRating')).toBeDisabled();
      await ratings.nth(i).locator('label').nth(2).tap();
    }
    await expect(page.locator('#ratingResult')).toContainText('1.89');
    await expect(page.locator('#json')).toBeDisabled();
    const download=page.waitForEvent('download');
    await page.tap('#saveRating');
    const data=JSON.parse(await readFile(await (await download).path(),'utf8'));
    expect(data).toMatchObject({kind:'play-review',scenario:'both',audio:'speaker',profile:'low',v2:1.89,v3:3});
    expect(data.items).toHaveLength(9);
    expect(data.build).toMatch(/^3\..+\+(?:[a-f0-9]{12}|local)$/);
    await page.tap('#rating [type=reset]');
    await expect(page.locator('#saveRating')).toBeDisabled();
    await expect(page.locator('#ratingResult')).toHaveText('0 de 9');
    await expect(page.locator('#scores input:checked')).toHaveCount(0);
    for(const select of await page.locator('#rating select').all())await expect(select).toHaveValue('');
    await ratings.first().locator('label').last().tap();
    await expect(page.locator('#ratingResult')).toHaveText('1 de 9');
    await expect(page.locator('#saveRating')).toBeDisabled();
    await expect(page.locator('#cases input:checked')).toHaveCount(8);
  }finally{await page.close();}
});

test('a custom mobile series measures its selected workload and exports effective settings',async({browser})=>{
  test.setTimeout(120000);
  const page=await browser.newPage({viewport:{width:460,height:280},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.goto(site+'bench.html');
    await page.uncheck('#profiles [value="low"]');
    await page.check('#profiles [value="custom"]');
    await expect(page.locator('#customLoad')).toBeVisible();
    await page.locator('#cases input').evaluateAll(els=>els.forEach(e=>e.checked=e.value==='idle'));
    await page.selectOption('#customLoad [name=shadowSize]','0');
    await page.selectOption('#customLoad [name=filterLevel]','4');
    await page.uncheck('#customLoad [name=aa]');
    await page.fill('#customLoad [name=scale]','0.85');
    await page.fill('#customLoad [name=debrisLimit]','50');
    await page.fill('#customLoad [name=particleLimit]','80');
    await page.fill('#customLoad [name=effects]','0.7');
    await page.tap('#go');
    await expect(page.locator('#message')).toContainText('Serie terminada',{timeout:90000});
    for(const format of ['json','csv']){
      const download=page.waitForEvent('download');
      await page.tap('#'+format);
      const data=await readFile(await (await download).path(),'utf8');
      if(format==='json'){
        const [report]=JSON.parse(data);
        expect(report).toMatchObject({valid:true,done:true,case:'idle',
          initial:{profile:'custom',filterLevel:4,scale:.85,debrisLimit:50,particleLimit:80,
            shadows:false,effects:.7,antialias:false},summary:{measuredSteps:600,stableSettings:true}});
        expect(report.initial.effectiveFilter).toBeGreaterThanOrEqual(1);
        expect(report.initial.effectiveFilter).toBeLessThanOrEqual(4);
        console.log('CUSTOM_QUALITY',JSON.stringify(report.initial));
      }else{
        for(const key of ['effectiveFilter','antialias','shadows','particleLimit','debrisLimit','effects'])
          expect(data.split('\n')[0]).toContain(key);
      }
    }
    await page.tap('#xiaomi');
    await expect(page.locator('#customLoad')).toBeHidden();
    await expect(page.locator('#profiles input:checked')).toHaveCount(1);
    await expect(page.locator('#profiles input[value="low"]')).toBeChecked();
    expect(errors).toEqual([]);
  }finally{await page.close();}
});

test('quick comparison isolates normal resolutions from the Xiaomi V2 preset',async({page})=>{
  await page.setViewportSize({width:375,height:740});
  await page.goto(site+'bench.html');
  await page.click('#xiaomi');
  await page.click('#field');
  const chosen=id=>page.locator('#'+id+' input:checked').evaluateAll(els=>els.map(e=>e.value));
  expect(await chosen('profiles')).toEqual(['low','medium','high']);
  expect(await chosen('cases')).toEqual(['walk','collapse','resets']);
  await expect(page.locator('#reference')).toBeHidden();
  await expect(page.locator('#fieldNote')).toBeVisible();
  await page.selectOption('#light','dusk');
  await expect(page.locator('#fieldNote')).toBeHidden();
  await page.click('#xiaomi');
  expect(await chosen('profiles')).toEqual(['low']);
  await expect(page.locator('#reference')).toBeVisible();
});

test('restored profile comparison runs only the missing trial and rejects a changed viewport',async({page})=>{
  // Exercise the parent and real sessionStorage without measuring an imaginary GPU.
  await page.setViewportSize({width:670,height:350});
  await page.goto(site+'bench.html');
  await page.evaluate(()=>{
    const build=document.querySelector('meta[name="zc-build"]').content;
    const prefix='zona-cero:series:1:';
    const reports=['low','medium','high'].flatMap((profile,i)=>['walk','collapse','resets'].map(name=>({
      summaryOnly:true,fieldRun:true,referenceRun:false,build,browser:navigator.userAgent,dpr:devicePixelRatio,
      viewportWidth:innerWidth,viewportHeight:innerHeight,case:name,seed:25,elapsedMs:300,
      warmup:60,ticks:600,limit:600,done:true,valid:true,exercised:true,
      adapter:{renderer:'fixture',api:'WebGL 2.0',acceleration:'software'},
      initial:{scenario:'port',profile,effective:profile,dusk:false},
      summary:{width:500+i*100,height:220+i*60,stableResolution:true,stableSettings:true,
        measuredSteps:600,resets:9,postResetSamples:9,scheduledResets:9,resetScheduleValid:true,fps:40,p95:25,p99:36}
    })));
    const last=reports.pop();
    sessionStorage.setItem('synthetic-last',JSON.stringify(last));
    sessionStorage.setItem(prefix+'count',String(reports.length));
    reports.forEach((r,i)=>sessionStorage.setItem(prefix+i,JSON.stringify(r)));
  });
  await page.reload();
  await page.click('#recover');
  await expect(page.locator('#remaining')).toContainText('Alto · Reinicios (9 de 9)');
  let runs=0;
  await page.route('**/?matrix=1*',route=>{
    const q=new URL(route.request().url()).searchParams;
    expect([q.get('profile'),q.get('bench')]).toEqual(['high','resets']);
    runs++;
    return route.fulfill({contentType:'text/html',body:`<body data-state="menu"><button id="start"></button>
      <script>window.benchmarkDone=()=>true;window.rangeReport=()=>JSON.parse(sessionStorage.getItem('synthetic-last'))</script>`});
  });
  await page.setViewportSize({width:350,height:670});
  await page.click('#continue');
  await expect(page.locator('#message')).toContainText('Se conserva la serie previa');
  await expect(page.locator('tbody tr')).toHaveCount(8);
  const partial=page.waitForEvent('download');
  await page.click('#json');
  const saved=JSON.parse(await readFile(await (await partial).path(),'utf8'));
  expect(saved.at(-1)).toMatchObject({seriesStatus:'interrupted',seriesIndex:8,seriesTarget:9,seriesCount:8,summaryOnly:true});
  await page.setViewportSize({width:670,height:350});
  await page.click('#continue');
  await expect(page.locator('#fieldResult')).toContainText('Serie reanudada');
  await expect(page.locator('#continuation')).toBeHidden();
  expect(runs).toBe(2);
  const done=page.waitForEvent('download');
  await page.click('#json');
  const final=JSON.parse(await readFile(await (await done).path(),'utf8'));
  expect(final.slice(0,8).map(r=>r.summary)).toEqual(saved.map(r=>r.summary));
  expect(final.at(-1)).toMatchObject({seriesStatus:'complete',seriesIndex:9,seriesCount:9,resumed:true});
  // An unnumbered legacy prefix is migrated together into the other bank.
  expect(await page.evaluate(()=>{
    const base='zona-cero:series:1:';
    const bank=sessionStorage.getItem(base+'active')==='next'?base+'next:':base;
    return JSON.parse(sessionStorage.getItem(bank+8));
  })).toMatchObject({fieldRun:true,resumed:true,referenceRun:false,case:'resets',seriesIndex:9});
  await page.reload();
  await page.click('#recover');
  await expect(page.locator('tbody tr')).toHaveCount(9);
  await expect(page.locator('#continuation')).toBeHidden();
});

test('a failed first write preserves the previous series and recovery stops at a gap',async({page})=>{
  // Synthetic storage fixture. No synthetic timing is used as device evidence.
  await page.goto(site+'bench.html');
  await page.evaluate(()=>{
    const prefix='zona-cero:series:1:';
    const old={case:'shot',summaryOnly:true,seriesTarget:3,initial:{profile:'low',effective:'low'},
      summary:{fps:41,p95:31,p99:38,width:310,height:164},valid:true,adapter:{}};
    sessionStorage.setItem(prefix+'count','3');
    sessionStorage.setItem(prefix+'complete','3');
    sessionStorage.setItem(prefix+0,JSON.stringify(old));
    sessionStorage.setItem(prefix+1,'{');
    sessionStorage.setItem(prefix+2,JSON.stringify({...old,case:'walk'}));
    const set=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(k===prefix+'active')throw new DOMException('full','QuotaExceededError');
      return set.call(this,k,v);
    };
    for(const el of document.querySelectorAll('#profiles input'))el.checked=el.value==='low';
    for(const el of document.querySelectorAll('#cases input'))el.checked=el.value==='shot';
  });
  await page.route('**/?matrix=1*',route=>route.fulfill({contentType:'text/html',
    body:`<body data-state="menu"><button id="start"></button><script>
    window.benchmarkDone=()=>true;
    window.rangeReport=()=>({case:'shot',valid:true,initial:{profile:'low',effective:'low'},
      summary:{fps:60,p95:17,p99:19,width:310,height:164},adapter:{},rows:[]});
    </script>`}));
  await page.click('#go');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.locator('#backupNote')).toContainText('no disponible');
  await expect(page.locator('tbody tr')).toContainText('60.0');
  await page.reload();
  await page.click('#recover');
  await expect(page.locator('#message')).toContainText('1 de 3. Copia incompleta');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.locator('tbody tr')).toContainText('41.0');
  const download=page.waitForEvent('download');
  await page.click('#json');
  const saved=JSON.parse(await readFile(await (await download).path(),'utf8'));
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({case:'shot',summaryOnly:true,seriesStatus:'interrupted',seriesCount:1});
});

test('a corrupt GPU field preserves earlier summaries without a fabricated reading',async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(site+'bench.html');
  await page.evaluate(()=>{
    const prefix='zona-cero:series:1:';
    const base={case:'walk',summaryOnly:true,initial:{profile:'low',effective:'low'},adapter:{},
      summary:{fps:45,p95:26,p99:33,frames:11,gpuSamples:0,gpuMeanMs:null}};
    sessionStorage.setItem(prefix+'count','2');
    sessionStorage.setItem(prefix+'0',JSON.stringify(base));
    sessionStorage.setItem(prefix+'1',JSON.stringify({...base,summary:{...base.summary,gpuMeanMs:'missing'}}));
  });
  await page.reload();
  await page.click('#recover');
  await expect(page.locator('#message')).toContainText('1 de 2. Copia incompleta');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.locator('tbody td').last()).toHaveText('0 / 11');
  expect(errors).toEqual([]);
});
