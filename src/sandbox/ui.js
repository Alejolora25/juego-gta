import {objective,circuitText,airText,points} from './challenge.js';
import {recordBook} from './records.js';
const byId = id => document.getElementById(id);
const touch = matchMedia('(any-pointer:coarse)').matches;

export function createUI() {
  const canvas = byId('game');
  const input = {x:0,z:0,lookX:0,lookY:0,jump:false,crouch:false,run:false,fire:false,
    focusAim:false,reset:false,paused:true,fly:false,slow:false};
  const settings = {scenario:'port'};
  const keys = new Set();
  let started = false;
  let lockTime = 0;
  let drag = null, triggerDrag = null;
  let stick = null;
  const held = new Set();
  const owners = new Map();
  function release(element,id){
    if(element.hasPointerCapture(id))element.releasePointerCapture(id);
  }
  let latched=false,physicalCrouch=false;

  // Restore ergonomics only for play. Lab runs always start from defaults.
  const options=new URLSearchParams(location.search);
  const fixed=['bench','matrix','diagnostic','qa'].some(k=>options.has(k));
  // Keep automated runs reproducible. A saved play preference may override
  // the system default. Vibration is always opt-in and never used in a bench.
  const automated=options.has('bench')||options.has('matrix')||options.has('diagnostic');
  byId('steadyView').defaultChecked=!fixed&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  byId('pulseOption').hidden=automated||!touch||typeof navigator.vibrate!=='function';
  const prefKey='zona-cero:controls:1';
  const savedKeys=['volume','sfx','ambience','softImpact','sensitivity','focusGain','fov','padSize','padInset',
    'leftHand','holdFire','steadyView','softFlash','pulseTouch','toggleCrouch','tapShot','autoRun','swipeTurn','showFps'];
  const note=byId('prefsNote');
  function saveControls(){
    if(fixed)return;
    try{
      localStorage.setItem(prefKey,JSON.stringify(Object.fromEntries(savedKeys.map(k=>[k,settings[k]]))));
      note.textContent='Controles y audio guardados en este navegador.';
    }catch{note.textContent='Almacenamiento restringido. Los ajustes duran esta partida.';}
  }
  if(fixed)note.textContent='Diagnóstico con preferencias independientes.';
  else try{
    const saved=JSON.parse(localStorage.getItem(prefKey));
    for(const k of savedKeys){
      const el=byId(k),v=saved?.[k];
      if(el.type==='checkbox'&&typeof v==='boolean')el.checked=v;
      if(el.type==='range'&&Number.isFinite(v))el.value=v;
    }
  }catch{note.textContent='Se usarán los controles predeterminados.';}
  byId('resetControls').onclick=()=>{
    for(const k of savedKeys){
      const el=byId(k);
      if(el.type==='checkbox')el.checked=el.defaultChecked;
      else el.value=el.defaultValue;
      el.oninput();
    }
    saveControls();
  };
  byId('shadows').checked = !touch;
  for (const el of document.querySelectorAll('#options input')) {
    const sync = () => {
      settings[el.id] = el.type === 'checkbox' ? el.checked : +el.value;
      if(el.id==='toggleCrouch'&&!el.checked&&latched){
        latched=false;
        move();
      }
      if(el.id==='pulseTouch'&&byId('pulseOption').hidden)settings.pulseTouch=false;
      if(el.type==='range') byId(el.id+'Value').value=el.value;
      if(el.id==='padSize')byId('hud').style.setProperty('--requested',settings.padSize/100);
      if(el.id==='padInset')byId('hud').style.setProperty('--inset',settings.padInset+'px');
      if(el.id==='leftHand')byId('hud').classList.toggle('left-hand',settings.leftHand);
      byId('fps').hidden = !settings.showFps;
    };
    el.oninput = sync;
    if(!fixed&&savedKeys.includes(el.id))el.addEventListener('change',saveControls);
    sync();
  }
  const round=byId('round'),mode=byId('goalMode');
  const playMode=byId('playMode');
  // The menu is a preview. Switching back before confirming preserves the run.
  let playingMode=null;
  const scenario=byId('scenario');
  const mapChange=()=>started&&scenario.value!==settings.scenario;
  const freshAttempt=()=>mapChange()||started&&settings.challenge&&playMode.value!==playingMode;
  function startLabel(){
    byId('start').firstElementChild.textContent=!started?'Entrar al distrito':
      mapChange()?'Cambiar de escenario':freshAttempt()?'Iniciar nuevo reto':'Continuar';
    const changed=started&&(mapChange()||playMode.value!==playingMode);
    byId('reset').hidden=!started||changed;
    byId('undoSelection').hidden=!changed;
    byId('attemptStats').hidden=freshAttempt();
  }
  playMode.onchange=()=>{
    const enabled=playMode.value!=='free';
    byId('challenge').checked=settings.challenge=enabled;
    if(enabled)mode.value=playMode.value;
    selectRound();
  };
  byId('undoSelection').onclick=()=>{
    scenario.value=settings.scenario;
    playMode.value=playingMode;
    playMode.onchange();
    byId('start').focus({preventScroll:true});
  };
  function selectRound(){
    playMode.value=settings.challenge?mode.value:'free';
    byId('summary').textContent={
      free:'Derriba muros. Abre tu propio camino.',
      points:'Suma 1.500 puntos en cinco pulsos.',
      air:'Provoca una caída y vuelve a disparar durante la cámara lenta.',
      circuit:'Cinco pulsos para romper cristal, caja y vehículo.'
    }[playMode.value];
    settings.goalMode=mode.value;
    round.hidden=!settings.challenge;
    if(started)startLabel();
    byId('goalHelp').textContent=mode.value==='air'
      ?'Al desprender una sección, recuperas la carga y el tiempo se ralentiza. Acierta antes de que toque el suelo. Gana con el mínimo de pulsos.'
      :mode.value==='circuit'
      ?'Rompe un cristal, una caja de madera y un vehículo en cualquier orden. La lista indica qué falta y cuántos pulsos quedan.'
      :'Suma 1.500 puntos en cinco pulsos. Los derrumbes dan puntos extra.';
  }
  byId('challenge').addEventListener('change',selectRound);
  mode.onchange=selectRound;
  selectRound();
  const profile=byId('profile');
  function syncAdaptive(){
    const available=!fixed&&settings.scale>.72;
    byId('adaptiveRow').hidden=!available;
    settings.adaptive=available&&byId('adaptive').checked;
  }
  const custom=options.get('profile')==='custom';
  const knobs=['scale','debrisLimit','particleLimit','far','exposure'];
  if(custom){
    // Use native range clamping and snapping, as for the actual options form.
    for(const key of [...knobs,'effects']){
      const v=options.get(key),el=byId(key);
      if(v?.trim()&&Number.isFinite(+v)){
        el.value=String(+v);
        el.oninput();
      }
    }
    for(const key of ['filterLevel','shadowSize']){
      const el=byId(key);
      if([...el.options].some(o=>o.value===options.get(key)))el.value=options.get(key);
    }
  }
  // Preserve explicit shadow choices independently of the forced Low preset.
  const shadowChoices=new Map();
  const graphicsKey='zona-cero:graphics:1';
  const remember=byId('rememberGraphics');
  const graphicsNote=byId('graphicsNote');
  const graphicsKeys=[...knobs,'effects','filterLevel','shadowSize','adaptive','profile'];
  const canRemember=!fixed&&!options.has('profile');
  byId('rememberRow').hidden=!canRemember;
  function graphicsStatus(message){
    graphicsNote.hidden=!message;
    graphicsNote.textContent=message;
  }
  function storeGraphics(){
    try{
      if(!remember.checked){
        localStorage.removeItem(graphicsKey);
        graphicsStatus('Al volver se usará el perfil automático.');
        return;
      }
      const prefs={shadows:Object.fromEntries(shadowChoices)};
      for(const key of graphicsKeys){
        const el=byId(key);
        prefs[key]=el.type==='range'?+el.value:el.type==='checkbox'?el.checked:el.value;
      }
      localStorage.setItem(graphicsKey,JSON.stringify(prefs));
      graphicsStatus('Gráficos guardados en este navegador.');
    }catch{
      graphicsStatus('No se pudo actualizar la preferencia guardada. Los cambios se aplican a esta partida.');
    }
  }
  if(canRemember){
    try{
      const prefs=JSON.parse(localStorage.getItem(graphicsKey));
      if(prefs&&[...profile.options].some(o=>o.value===prefs.profile)){
        for(const key of graphicsKeys){
          const el=byId(key),v=prefs[key];
          if(el.options){
            if([...el.options].some(o=>o.value===v))el.value=v;
          }else{
            if(el.type==='checkbox'&&typeof v==='boolean')el.checked=v;
            if(el.type==='range'&&Number.isFinite(v))el.value=String(v);
            el.oninput();
          }
        }
        for(const {value} of profile.options){
          if(typeof prefs.shadows?.[value]==='boolean')shadowChoices.set(value,prefs.shadows[value]);
        }
        remember.checked=true;
      }
    }catch{graphicsStatus('No se pudieron leer los gráficos guardados.');}
    remember.onchange=storeGraphics;
    byId('options').addEventListener('change',event=>{
      if(remember.checked&&[...graphicsKeys,'shadows','low'].includes(event.target.id))storeGraphics();
    });
  }
  byId('shadows').addEventListener('change',()=>{
    if(!settings.low)shadowChoices.set(profile.value,byId('shadows').checked);
  });
  function selectQuality(){
    settings.profile=profile.value;
    const constrained=touch&&((navigator.deviceMemory??8)<=4||devicePixelRatio>2);
    const mode=settings.profile==='auto'?(touch?(constrained?'low':'medium'):'high'):settings.profile;
    settings.effective=mode;
    settings.low=byId('low').checked=mode==='low';
    const values={
      low:[.72,38,52,140],medium:[1,62,92,175],high:[1.4,100,140,240],
      ultra:[2,120,140,280]
    }[mode];
    settings.filterLevel=values?2:+byId('filterLevel').value;
    settings.shadowSize=values?(mode==='ultra'?2048:1024):+byId('shadowSize').value;
    for(const [i,key] of knobs.entries()){
      settings[key]=values?(values[i]??1):Number(byId(key).value);
    }
    syncAdaptive();
    byId('custom').hidden=mode!=='custom';
    const defaultShadows=mode==='high'||mode==='ultra'||mode==='custom';
    settings.shadows=byId('shadows').checked=!settings.low&&(shadowChoices.get(profile.value)??defaultShadows);
    byId('shadows').disabled=settings.low;
  }
  byId('scale').addEventListener('input',()=>{
    if(settings.profile==='custom')syncAdaptive();
  });
  for(const key of ['filterLevel','shadowSize']){
    byId(key).onchange=()=>{settings[key]=+byId(key).value;};
  }
  profile.onchange=selectQuality;
  byId('low').onchange=()=>{
    profile.value=byId('low').checked?'low':'high';
    selectQuality();
  };
  if(['low','medium','high','ultra','custom'].includes(options.get('profile')))profile.value=options.get('profile');
  if(options.get('light')==='dusk')settings.dusk=byId('dusk').checked=true;
  if(options.get('map')==='yard')settings.scenario=byId('scenario').value='yard';
  selectQuality();
  if(custom&&options.get('shadows')==='0')settings.shadows=byId('shadows').checked=false;
  for (const hint of document.querySelectorAll('.hint')) {
    hint.textContent = touch
      ? 'Arrastra por la escena para apuntar. Usa la lupa para apuntar con precisión. Puedes arrastrar desde Disparar. En vuelo, usa Saltar y Bajar.'
      : 'WASD mover · Ratón o arrastre · Q enfoque · Clic disparar · Espacio saltar · C agacharse · Shift correr · F vuelo · T cámara lenta · R reiniciar · P pausa';
  }
  function show(state) {
    document.body.dataset.state = state;
    byId('overlay').hidden = state === 'playing';
    byId('hud').hidden = state !== 'playing';
    byId('retry').hidden=state!=='error';
    byId('status').hidden = !['error','loading'].includes(state);
    byId('menu').hidden = !['menu','paused'].includes(state);
    byId('options').hidden = state !== 'settings';
    byId('stats').hidden = byId('reset').hidden = !started;
    byId('summary').hidden = started;
    byId('title').innerHTML = started ? 'Pausa' : 'ZONA <em>CERO</em>';
    startLabel();
  }
  function move() {
    if (!stick) {
      input.x = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
      input.z = Number(keys.has('KeyW')) - Number(keys.has('KeyS'));
    }
    input.ascend = keys.has('Space') || held.has('jump');
    input.repeatFire=settings.holdFire&&held.has('fire');
    input.crouch = latched || held.has('crouch') || keys.has('KeyC') || keys.has('ControlLeft');
    input.run = !input.crouch && (held.has('run') || keys.has('ShiftLeft') || keys.has('ShiftRight') || !!stick?.sprinting);
    stance(physicalCrouch);
  }
  function stop() {
    // A rotated screen or pause doesn't always end an Android pointer.
    // Drop ownership now so another thumb can use the button immediately.
    if(drag)release(canvas,drag.id);
    if(stick)release(byId('stick'),stick.id);
    for(const [button,id] of owners)release(button,id);
    owners.clear();
    drag = triggerDrag = stick = null;
    keys.clear();
    held.clear();
    // Release live fingers on pause and rotation. A deliberate toggle is
    // part of the current attempt, not a contact that might get stuck.
    byId('stick').firstElementChild.style.transform = '';
    input.cancelBuffered=true;
    input.fire = input.jump = false;
    input.lookX = input.lookY = 0;
    move();
  }
  function pause() {
    if (input.paused) return;
    stop();
    input.paused = true;
    if (document.pointerLockElement) document.exitPointerLock();
    show('paused');
  }
  function begin() {
    if(freshAttempt()&&!input.reset)reset();
    settings.scenario=scenario.value;
    playingMode=playMode.value;
    started = true;
    input.paused = false;
    show('playing');
    if (!touch && !options.has('matrix') && canvas.requestPointerLock) {
      try { canvas.requestPointerLock()?.catch(() => {}); }
      catch { /* Mouse drag remains available in embedded browsers. */ }
    }
  }
  function toggle(id, next = !input[id]) {
    input[id] = next;
    if(id==='fly'){
      latched=input.jump=false;
      byId('jump').textContent=next?'Subir':'Saltar';
      move();
    }
    if(id==='focusAim'){
      if(drag)drag.travel=0;
      if(triggerDrag)triggerDrag.travel=0;
    }
    byId(id).setAttribute('aria-pressed', String(next));
  }
  function reset() {
    latched=false;
    stop();
    input.reset = true;
    toggle('fly',false);
    toggle('slow',false);
    toggle('focusAim',false);
  }
  byId('start').onclick = begin;
  byId('pause').onclick = pause;
  byId('reset').onclick = () => {reset(); begin();};
  byId('settingsButton').onclick = () => show('settings');
  byId('closeSettings').onclick = () => show(started ? 'paused' : 'menu');
  scenario.onchange = () => {
    // Only the initial menu has a live map preview. Never dispose the
    // paused world, projectiles or audio until the player confirms.
    if(started)return startLabel();
    settings.scenario=scenario.value;
    reset();
  };
  byId('fly').onclick = () => toggle('fly');
  byId('focusAim').onclick = () => toggle('focusAim');
  byId('slow').onclick = () => toggle('slow');
  document.addEventListener('pointerlockchange', () => {
    lockTime = performance.now();
    if (!document.pointerLockElement) pause();
    else if (input.paused) document.exitPointerLock();
  });
  // Rotation can leave captured pointers relative to the old joystick centre.
  // Leave the selected stance in place while cancelling stale drags.
  if(touch){
    const orientation=matchMedia('(orientation: portrait)');
    orientation.addEventListener('change',()=>{
      // A tap may have ended while its shot is still in the reload buffer.
      stop();
    });
  }
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => {if (document.hidden) pause();});
  window.addEventListener('keydown', e => {
    if (input.paused || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.code === 'Space') e.preventDefault();
    keys.add(e.code);
    move();
    if (e.repeat) return;
    switch (e.code) {
      case 'KeyP': case 'Escape': pause(); break;
      case 'Space': input.jump = true; break;
      case 'KeyQ': toggle('focusAim'); break;
      case 'KeyF': toggle('fly'); break;
      case 'KeyT': toggle('slow'); break;
      case 'KeyR': reset(); break;
    }
  });
  window.addEventListener('keyup', e => {keys.delete(e.code); move();});
  document.addEventListener('mousemove', e => {
    if (input.paused || document.pointerLockElement !== canvas) return;
    // Ignore the synthetic warp to the centre when pointer capture starts.
    if (performance.now()-lockTime<100 || Math.abs(e.movementX)>innerWidth*.4 ||
        Math.abs(e.movementY)>innerHeight*.4) return;
    input.lookX += e.movementX;
    input.lookY += e.movementY;
  });
  canvas.onpointerdown = e => {
    if (e.button !== 0 || drag || input.paused) return;
    if(triggerDrag)triggerDrag.travel=0;
    if (document.pointerLockElement === canvas) input.fire = true;
    else {
      canvas.setPointerCapture(e.pointerId);
      drag = {id:e.pointerId,x:e.clientX,y:e.clientY,distance:0,aimOnly:!!triggerDrag};
    }
  };
  function sweep(d){
    // Preserve the first 24 CSS pixels. Gain then ramps from 1 to 2.5.
    const v=Math.max(0,d-24);
    return d+(v<180?v*v/240:1.5*v-135);
  }
  canvas.onpointermove = e => {
    const source=e.pointerId===drag?.id?drag:e.pointerId===triggerDrag?.id?triggerDrag:null;
    if(!source)return;
    const dx=e.clientX-source.x,dy=e.clientY-source.y;
    source.x=e.clientX;
    source.y=e.clientY;
    // Scene thumb has priority. Keep the held trigger origin current so
    // lifting that thumb never applies the other finger's accumulated drag.
    if(drag&&source===triggerDrag)return;
    source.distance+=Math.hypot(dx,dy);
    let turn=dx;
    if(e.pointerType==='touch'&&settings.swipeTurn&&!input.focusAim){
      // Integrate over horizontal travel, independent of event coalescing.
      // A reversal starts a precision correction. Never let a long swipe
      // accelerate the first pixels back onto a target. Ignore vertical moves.
      if(dx){
        const sign=Math.sign(dx);
        const old=sign===source.sign?source.travel:0;
        source.sign=sign;
        source.travel=old+Math.abs(dx);
        turn=sign*(sweep(source.travel)-sweep(old));
      }
    }else source.travel=0;
    input.lookX+=turn;
    input.lookY+=dy;
  };
  canvas.onpointerup = e => {
    if (drag?.id !== e.pointerId) return;
    if (!drag.aimOnly&&!triggerDrag&&drag.distance<6&&(e.pointerType!=='touch'||settings.tapShot))input.fire=true;
    drag = null;
  };
  canvas.onlostpointercapture = e => {if (drag?.id === e.pointerId) drag = null;};
  const pad = byId('stick');
  pad.onpointerdown = e => {
    if (stick||input.paused) return;
    const rect = pad.getBoundingClientRect();
    pad.setPointerCapture(e.pointerId);
    stick = {id:e.pointerId,radius:rect.width/2,x:rect.left+rect.width/2,y:rect.top+rect.height/2};
    pad.onpointermove(e);
  };
  pad.onpointermove = e => {
    if (stick?.id !== e.pointerId) return;
    const dx = e.clientX-stick.x, dy = e.clientY-stick.y;
    const distance=Math.hypot(dx,dy);
    const gain=Math.min(1,Math.max(0,distance-4)/(stick.radius*30/57));
    input.x = gain*dx/(distance||1);
    input.z = -gain*dy/(distance||1);
    // Hysteresis avoids a walk/run flicker near the edge of the pad.
    stick.sprinting=settings.autoRun&&distance>stick.radius*(stick.sprinting ? .68 : .88);
    move();
    pad.firstElementChild.style.transform = 'translate('+34*input.x+'px,'+-34*input.z+'px)';
  };
  pad.onlostpointercapture = e => {if(stick?.id!==e.pointerId)return;stick = null;pad.firstElementChild.style.transform = '';move();};
  for (const id of ['run','crouch','fire','jump']) {
    const button = byId(id);
    if(id==='fire')button.onpointermove=canvas.onpointermove;
    button.onpointerdown = e => {
      if(input.paused||owners.has(button))return;
      const owner=e.pointerId;
      button.setPointerCapture(owner);
      owners.set(button,owner);
      // A second thumb can track a target during reload without firing twice.
      if(id==='fire'&&e.pointerType==='touch'){
        if(drag)drag.aimOnly=true;
        triggerDrag={id:owner,x:e.clientX,y:e.clientY,distance:0};
      }
      if(id==='crouch'&&settings.toggleCrouch&&!input.fly)latched=!latched;
      else held.add(id);
      if (id === 'jump' || id === 'fire') input[id] = true;
      move();
    };
    button.onpointercancel = button.onpointerup = button.onlostpointercapture = e => {
      if(e.pointerId!==owners.get(button))return;
      if(triggerDrag?.id===e.pointerId)triggerDrag=null;
      owners.delete(button);
      held.delete(id);
      move();
    };
  }
  const feedback=byId('feedback');
  let lastHit=null;
  const readouts=['destroyed','shots','collapses','debris','score','ammo','fps'].map(byId);
  // A blocked storage getter must not disable a challenge.
  const bestFor=recordBook(fixed?null:()=>localStorage);
  if(!fixed)window.addEventListener('storage',event=>bestFor.refresh(event.key));
  let lastScore=-1;
  function stance(crouched){
    const button=byId('crouch');
    const pressed=String(input.crouch||crouched);
    if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
    byId('run').classList.toggle('sprinting',input.run&&!crouched);
  }
  function update(stats,fps,crouched) {
    if(physicalCrouch!==crouched){
      physicalCrouch=crouched;
      stance(crouched);
    }
    if(!input.paused)lastScore=-1;
    if(lastHit!==stats.feedback){
      lastHit=stats.feedback;
      feedback.hidden=!lastHit;
      if(lastHit){
        feedback.dataset.kind=lastHit.kind;
        feedback.textContent=lastHit.label;
      }
    }
    for(const el of readouts){
      const id=el.id;
      const value = id === 'ammo' && settings.infinite ? '∞'
        : id === 'fps' ? Math.round(fps)+' FPS'+(settings.adaptive?' · '+canvas.width+'×'+canvas.height:'') : String(stats[id]);
      if(el.textContent!==value)el.textContent=value;
    }
    const info=profile.selectedOptions[0].textContent+(profile.value==='auto'?' / '+profile.querySelector('[value="'+settings.effective+'"]').textContent:'')+ (settings.adaptive?' · Dinámica':'')+' · '+canvas.width+' × '+canvas.height+
      (settings.profile==='custom'?' · Filtro '+settings.effectiveFilter+'×'+(settings.antialias?' · AA':''):'');
    if(byId('renderInfo').textContent!==info)byId('renderInfo').textContent=info;
    const goal=byId('objective');
    const circuit=settings.challenge&&settings.goalMode==='circuit';
    const air=settings.challenge&&settings.goalMode==='air';
    if(air&&stats.airWindow>0)goal.style.setProperty('--timer',(stats.airWindow/.75).toFixed(3));
    else if(goal.style.getPropertyValue('--timer'))goal.style.removeProperty('--timer');
    const hint=air?airText(stats):circuit?circuitText(stats):objective(stats,settings.challenge);
    const won=!!settings.challenge&&(air?stats.airRecord>0:circuit?stats.circuitResult==='won':stats.won);
    if(goal.dataset.win!==String(won))goal.dataset.win=String(won);
    if(goal.hidden===!!hint)goal.hidden=!hint;
    if(goal.textContent!==hint)goal.textContent=hint;
    if(input.paused&&started&&lastScore!==stats.score){
      lastScore=stats.score;
      const panel=byId('breakdown');
      if(panel.hidden===!!stats.score)panel.hidden=!stats.score;
      for(const [id,value] of [['piecePoints',stats.destroyed*points.piece],['dropPoints',stats.collapses*points.drop],['carPoints',stats.carsBroken*points.car]]){
        const el=byId(id);
        if(el.textContent!==String(value))el.textContent=value;
      }
    }
    const record=byId('record');
    if(record.hidden===!!settings.challenge)record.hidden=!settings.challenge;
    if(settings.challenge){
      const map=scenario.value+':'+settings.goalMode;
      const lower=air||circuit;
      const value=lower?(air?stats.airRecord:stats.circuitShots)||null:stats.result?stats.attemptScore:null;
      const best=bestFor(map,freshAttempt()?null:value);
      const text=best.temporary?'Récord de sesión · '+best.value:
        (lower?'Menos pulsos en este mapa · ':'Mejor intento en este mapa · ')+(best.value??'—');
      if(record.textContent!==text)record.textContent=text;
    }
    if(byId('reload').value!==1-stats.reload) byId('reload').value=1-stats.reload;
  }
  return {
    input, settings, update,
    ready: () => show('menu'),
    graphicsLost(interrupted){
      if(input.paused)stop();
      else pause();
      byId('message').textContent=interrupted
        ? 'Se interrumpió la prueba gráfica. Repite este ensayo para obtener una medición válida.'
        : 'Gráficos en pausa. Esperando al navegador. Si no vuelve la imagen, reintenta para cargar una partida nueva.';
      show('error');
    },
    graphicsRestored(){show(started?'paused':'menu');},
    error(message) {stop(); input.paused = true; byId('message').textContent = message; show('error');}
  };
}
