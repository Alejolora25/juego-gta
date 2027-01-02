// Original mono samples generated once at first user interaction. The mixer and
// audio PRNG never step gameplay or visual simulation.
const rate=24000;
const tau=2*Math.PI;

function bake(ctx){
  const bank={};
  let seed=85;
  const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1;
  function sample(name,duration,render){
    const buffer=ctx.createBuffer(1,Math.ceil(rate*duration),rate);
    const data=buffer.getChannelData(0);
    // Mix overlapping attacks and resonances into one reusable voice.
    function grain(at,length,amp,hz,fall,graininess,cutoff){
      const start=Math.floor(at*rate);
      const n=Math.min(data.length-start,Math.floor(length*rate));
      let phase=0,low=0;
      for(let i=0;i<n;i++){
        const t=i/n,tail=(1-t)*(1-t);
        phase+=tau*(hz+fall*tail*tail)/rate;
        low+=(noise()-low)*(cutoff*(1-.8*t));
        const ring=Math.sin(phase)+.24*Math.sin(2.13*phase)+.09*Math.sin(4.2*phase);
        data[start+i]+=Math.min(1,i/55)*tail*amp*(ring*(1-graininess)+low*graininess);
      }
    }
    render(grain);
    let peak=.05;
    for(const v of data)peak=Math.max(peak,Math.abs(v));
    for(let i=0;i<data.length;i++)data[i]/=peak;
    bank[name]=buffer;
  }
  sample('launch',.67,g=>{
    g(0,.14,.75,606,910,.28,.98);
    g(.018,.39,.85,57,207,.36,.52);
    g(.04,.63,1.35,88,20,.93,.15);
    g(.092,.2,.45,321,440,.78,.67);
  });
  sample('cell',.4,g=>{
    g(0,.13,.76,395,471,.8,.92);
    g(.041,.31,.19,1360,-760,.4,.39);
    g(.17,.09,.88,172,180,.68,.94);
    g(.204,.18,.42,846,63,.42,.61);
  });
  // Short mechanical detent and a longer metallic confirmation.
  sample('detent',.19,g=>{
    g(0,.05,.8,310,480,.58,.87);
    g(.018,.16,.45,1145,-612,.14,.49);
  });
  sample('cleave',.53,g=>{
    g(0,.11,.86,290,-80,.49,.8);
    g(.028,.48,.64,1572,329,.06,.4);
    g(.038,.26,.35,2314,925,.18,.63);
  });
  sample('blast',1.94,g=>{
    g(0,.19,1,129,132,.88,.95);
    g(.012,.76,.62,38,97,.27,.27);
    g(.021,1.89,2.8,54,24,.985,.1);
    for(let i=0;i<13;i++)g(.025+i*.052,.36,.81,132,0,1,.3+.16*noise());
  });
  sample('collapse',2.35,g=>{
    for(let i=0;i<27;i++){
      const at=.052*i+.036*noise()+.04;
      g(at,.77,.95,58+21*noise(),35,.93,.08);
      g(at,.27,.44,238+130*noise(),96,.85,.54);
    }
  });
  sample('glass',.97,g=>{
    for(let i=0;i<27;i++)g(i*.029,.08+.17*(1-i/27),.72*(1-i/30),2710+1350*noise(),36,.51,.89);
  });
  sample('steel',.87,g=>{
    g(0,.35,.9,169,91,.72,.8);
    for(const h of [182,297,571,1385])g(.01,.84,.23,h,12,.19,.6);
  });
  sample('gravel',.58,g=>{
    for(let i=0;i<12;i++)g(i*.031,.18,1-i/14,425+312*noise(),40,.79,.75);
  });
  // Panel creak, scattered ticks and a fading hiss on a vehicle hit.
  sample('wreck',2.86,g=>{
    g(.06,1.35,.76,143,263,.32,.51);
    g(.09,2.7,.84,209,153,.996,.69);
    for(let i=0;i<23;i++)g(.17+i*.112+.04*noise(),.09,.68-i*.023,
      879+noise()*420,175,.7,.96);
  });
  sample('step',.29,g=>{
    g(0,.11,.86,86,44,.76,.16);
    g(.06,.19,.68,142,27,.88,.42);
    for(let i=0;i<7;i++)g(.07+.015*i,.064,.16,212,73,.96,.89);
  });
  // Slowly changing wind through the gantries, with passing low motor notes.
  const air=ctx.createBuffer(2,rate*6,rate);
  for(let c=0;c<2;c++){
    const data=air.getChannelData(c);
    let low=0,band=0;
    for(let i=0;i<data.length;i++){
      const t=tau*i/data.length;
      low+=.043*(noise()-low);
      band+=.016*(low-band);
      const gust=.58+.22*Math.sin(3*t+c)+.19*Math.sin(5*t);
      data[i]=(low-band)*gust+.35*band+.018*Math.sin(270*t+Math.sin(3*t)*8)*gust;
    }
  }
  // Match loop boundaries to avoid a periodic click.
  for(let c=0;c<2;c++){
    const data=air.getChannelData(c);
    for(let i=0;i<256;i++){
      data[i]*=i/256;
      data[data.length-i-1]*=i/256;
    }
  }
  bank.air=air;
  sample('traffic',4,g=>{
    g(.02,3.9,.58,72,44,.42,.12);
    g(.14,3.7,.47,147,87,.93,.065);
  });
  // A hollow knock followed by splinters, and a short rubber bounce.
  sample('wood',.73,g=>{
    g(0,.22,.83,126,74,.49,.38);
    g(.012,.16,.31,349,23,.33,.65);
    for(let i=0;i<14;i++)g(.03+i*.041+.018*noise(),.09,.67-i*.04,713+461*noise(),92,.82,.97);
  });
  sample('tyre',.32,g=>{
    g(0,.23,.74,73,39,.36,.12);
    g(.01,.31,.69,145,95,.94,.19);
  });
  // Three creaks grow closer together, followed by a separate tearing sound.
  // Keep this after the other samples to preserve their seeded waveforms.
  sample('strain',.64,g=>{
    for(const [at,pitch] of [[0,186],[.26,155],[.42,118]]){
      g(at,.21,.45,pitch,91,.42,.37);
      g(at+.012,.17,.17,pitch*3,143,.66,.46);
      g(at+.03,.13,.72,94,0,.96,.18);
    }
  });
  sample('tear',1.14,g=>{
    g(0,.58,.61,66,145,.76,.45);
    g(.07,.78,.36,105,65,.48,.52);
    for(let i=0;i<18;i++)g(.016+i*.045,.28,.69,347+noise()*200,68,.96,.46);
  });
  // Separate sole contact, scuff and landing. Distinct buffers allow one
  // voice per step even on the low profile.
  sample('road',.24,g=>{
    g(0,.095,.7,102,37,.57,.32);
    for(let i=0;i<16;i++)g(.025+i*.008,.07,.22,876+173*noise(),48,.99,.8);
  });
  sample('deck',.46,g=>{
    g(0,.09,.83,119,130,.72,.65);
    for(const f of [104,187,259,471])g(.007,.44,.14,f,3,.29,.43);
    g(.077,.12,.34,647,34,.94,.74);
  });
  sample('water',.37,g=>{
    g(0,.19,.85,138,65,.93,.33);
    for(let i=0;i<17;i++)g(.024+.014*i,.10,.23,510+301*noise(),-110,.92,.71);
  });
  sample('land',.43,g=>{
    g(0,.29,.85,61,68,.44,.24);
    g(.012,.24,1.23,96,36,.94,.21);
    g(.074,.23,.38,152,42,.85,.34);
  });
  // A short double buckle followed by loose, uneven rattles.
  sample('crush',.81,g=>{
    g(0,.29,.9,81,136,.54,.42);
    g(.048,.58,.39,133,64,.61,.48);
    for(let j=0;j<9;j++)g(.085+j*.061,.19,.42-j*.035,339+noise()*187,83,.79,.82);
  });
  // Metallic ratchets at the container yard, against the softer traffic of
  // the practice map. Leave quiet stretches between machine passes.
  sample('gantry',7.6,g=>{
    for(const t of [.35,4.6]){
      g(t,2.65,.66,67,43,.52,.085);
      g(t+.11,1.92,.22,311,-103,.37,.26);
      for(let j=0;j<8;j++)g(t+.17*j,.22,.26,178+12*noise(),88,.84,.47);
      g(t+1.78,.67,.44,131,176,.6,.27);
      g(t+1.86,.42,.19,778,37,.36,.49);
    }
  });
  sample('wash',3.8,g=>{
    for(let j=0;j<48;j++){
      const t=.063*j;
      g(t,.68,.3+.12*Math.sin(4*t),103,0,1,.23);
      g(t,.13,.055,246,-80,.97,.93);
    }
  });
  sample('splash',1.48,g=>{
    g(0,.54,.84,63,141,.79,.42);
    g(.013,1.14,1.19,178,-42,.99,.51);
    for(let i=0;i<41;i++)g(.06+i*.03+.035*noise(),.16,.19,488+359*noise(),-142,.85,.73);
  });
  // A short split and loose fittings bounce against the receding chassis.
  // Render as one mono voice so this effect fits the mobile voice limit.
  sample('shear',1.17,g=>{
    g(0,.32,.85,98,269,.46,.55);
    g(.032,.44,.54,388,-173,.49,.36);
    for(const [i,t] of [.18,.38,.54,.67,.77,.84,.89].entries()){
      const a=.52/(1+i*.36);
      g(t,.18,a,167,62,.72,.42);
      g(t+.008,.26,a*.59,712+noise()*85,58,.28,.76);
    }
  });
  // Short hiss and droplets on hot metal. Appended so the seeded sounds
  // above retain their original waveforms.
  sample('quench',1.63,g=>{
    g(0,1.32,.94,240,90,1,.89);
    g(.06,1.55,.53,420,120,1,.46);
    for(let i=0;i<16;i++)
      g(.15+i*.078+.023*noise(),.082,.28,1275+480*noise(),-390,.67,.99);
  });
  // A short return stroke and a longer sliding contact share the cell's
  // original voice. Add detail after baking so other seeded clips are stable.
  const pcm=bank.cell.getChannelData(0);
  let rub=0,peak=1;
  for(let i=0;i<pcm.length;i++){
    const t=i/rate;
    rub+=.19*(noise()-rub);
    const sweep=Math.sin(Math.PI*Math.min(1,t/.164));
    const lock=Math.max(0,1-Math.abs(t-.192)/.014);
    const spring=Math.max(0,1-Math.abs(t-.274)/.056);
    pcm[i]=.86*pcm[i]+rub*(sweep*sweep*.64+lock*1.13)+
      spring*(.075*Math.sin(tau*622*t)+.059*Math.sin(tau*1097*t));
    peak=Math.max(peak,Math.abs(pcm[i]));
  }
  if(peak>1)for(let i=0;i<pcm.length;i++)pcm[i]/=peak;
  // One layered crack and leaf rustle in the original wood voice slot.
  sample('foliage',1.27,g=>{
    g(0,.27,.88,103,144,.55,.5);
    g(.027,.19,.46,257,62,.48,.83);
    for(let i=0;i<40;i++){
      const delay=.043+i*.024;
      g(delay,.14+.064*noise(),.29*(1-delay*.65),460+320*noise(),65,.96,.79);
    }
  });
  return bank;
}

export function soundscape(camera,settings,obstructed){
  let suspension,ctx,bank,master,fx,air,echo,airFilter,impactBus,sheltered=false,paused=false,nextImpact=0,nextLanding=0;
  const voices=new Set(),loops=new Map();
  let waterfront=0,nextSoak=0,checks=0;
  const filteredLimit=()=>settings.low?3:6;
  function loop(slot,name,level,pan=false){
    let state=loops.get(slot);
    if(state?.name===name)return state;
    if(state){
      state.source.stop();
      state.source.disconnect();
      state.gain.disconnect();
      state.pan?.disconnect();
      loops.delete(slot);
    }
    if(!name)return;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=bank[name];
    source.loop=true;
    gain.gain.value=level;
    const stereo=pan&&ctx.createStereoPanner?ctx.createStereoPanner():null;
    source.connect(gain);
    if(stereo)gain.connect(stereo).connect(air);
    else gain.connect(air);
    state={name,source,gain,pan:stereo};
    loops.set(slot,state);
    source.start();
    return state;
  }
  function district(){
    const port=settings.scenario==='port';
    loop('district',port?'gantry':'traffic',port ? .068 : .038);
  }
  function shoreline(){
    // The channel runs along x=-45 on both maps. Fade before freeing its
    // single mono source. Hysteresis avoids churn along the outer edge.
    const pos=camera.getPosition(),dx=-45-pos.x;
    const d=Math.hypot(dx,Math.max(0,pos.y-2));
    if(d>=21){if(loops.has('water'))loop('water',null);return;}
    if(d>17&&!loops.has('water'))return;
    const water=loop('water','wash',0,true);
    const level=.19*Math.max(0,1-(d/18)**2);
    water.gain.gain.setTargetAtTime(level,ctx.currentTime,.13);
    water.pan?.pan.setTargetAtTime(camera.right.x*dx/(3+d),ctx.currentTime,.09);
  }
  const rand=(a,b)=>a+Math.random()*(b-a);
  function mix(){
    if(!ctx)return;
    const adjust=(node,gain)=>{
      if(node.target===gain)return;
      node.target=gain;
      node.gain.setTargetAtTime(gain,ctx.currentTime,.032);
    };
    adjust(master,paused?0:settings.volume);
    adjust(fx,settings.sfx??1);
    // Reduce the direct sound and the echo of loud events together.
    // Preserve the level of ambience, footsteps and reload cues.
    adjust(impactBus,settings.softImpact?.42:1);
    adjust(air,(settings.ambience??1)*(sheltered ? .54 : 1));
    adjust(echo,sheltered ? .29 : .15);
    // Keep the direct mix untouched. Distant dock returns lose more highs
    // than the nearby reflections under a deck. Smooth the existing filter.
    const cutoff=sheltered?3450:settings.scenario==='port'?1430:960;
    if(echoFilter.target!==cutoff){
      echoFilter.target=cutoff;
      echoFilter.frequency.setTargetAtTime(cutoff,ctx.currentTime,.045);
    }
  }
  let delay,echoFilter,echoUsed=false;
  function detachEcho(){
    fx.disconnect(delay);
    delay.disconnect();
    echoFilter.disconnect();
  }
  function freshEcho(){
    // A stopped source can still have 167 ms of PCM inside the delay.
    // Replace only that path. Ambient loops and the shared master stay live.
    if(delay)detachEcho();
    delay=ctx.createDelay(.25);
    delay.delayTime.value=.167;
    echoFilter=ctx.createBiquadFilter();
    echoFilter.frequency.value=settings.scenario==='port'?1430:960;
    fx.connect(delay).connect(echoFilter).connect(echo);
    echoUsed=false;
  }
  function init(){
    ctx=new AudioContext();
    bank=bake(ctx);
    master=ctx.createGain();
    master.gain.value=0;
    fx=ctx.createGain();
    air=ctx.createGain();
    master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
    fx.connect(master);
    impactBus=ctx.createGain();
    impactBus.gain.value=settings.softImpact?.42:1;
    impactBus.connect(fx);
    airFilter=ctx.createBiquadFilter();
    airFilter.type='lowpass';
    airFilter.frequency.value=12000;
    air.connect(airFilter).connect(master);
    echo=ctx.createGain();
    echo.gain.value=.21;
    echo.connect(master);
    freshEcho();
    loop('wind','air',.51);
    district();
    mix();
  }
  function spatial(v){
    const here=camera.getPosition(),right=camera.right;
    const x=v.point.x-here.x,y=v.point.y-here.y,z=v.point.z-here.z;
    const distance=Math.hypot(x,y,z);
    const side=(x*right.x+y*right.y+z*right.z)/(.1+distance);
    if(v.side===undefined||Math.abs(v.side-side)>.015){
      v.side=side;
      v.pan?.pan.setTargetAtTime(side,ctx.currentTime,.02);
    }
    if(v.filter&&checks>0&&ctx.currentTime>=v.nextCheck){
      checks--;
      v.nextCheck=ctx.currentTime+.12;
      const blocked=obstructed(here,v.point,distance);
      if(v.blocked!==blocked){
        v.blocked=blocked;
        v.filter.frequency.setTargetAtTime(blocked?1150:16500,ctx.currentTime,.026);
        v.distance=undefined;
      }
    }
    if(v.distance===undefined||Math.abs(v.distance-distance)>.2){
      v.distance=distance;
      v.gain.gain.setTargetAtTime(v.level*(v.blocked ? .57 : 1)/(1+.036*distance),ctx.currentTime,.008);
    }
  }
  // Do not wait for a queued onended callback to detach a cancelled voice.
  // The audio timeline may be suspended when switching maps or resetting.
  function freeVoice(v,cancel=false){
    if(!voices.delete(v))return;
    v.source.onended=null;
    if(cancel)v.source.stop();
    v.source.disconnect();
    v.gain.disconnect();
    v.pan?.disconnect();
    v.filter?.disconnect();
  }
  function sound(name,level,point=null,delay=0,important=false){
    if(!ctx||paused||!settings.volume||settings.sfx===0)return;
    const limit=settings.low?12:24;
    if(voices.size>=limit-3&&!important)return;
    if(voices.size>=limit){
      const oldest=[...voices].find(v=>!v.important)??voices.values().next().value;
      freeVoice(oldest,true);
    }
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    const bus=loud.has(name)?impactBus:fx;
    const v={source,gain,level,point,important};
    gain.gain.value=level;
    source.buffer=bank[name];
    source.playbackRate.value=name==='cell'?rand(.97,1.03):rand(.91,1.08);
    source.connect(gain);
    if(point){
      gain.gain.value=0;
      let out=gain;
      if(ctx.createStereoPanner){
        v.pan=ctx.createStereoPanner();
        out=gain.connect(v.pan);
      }
      // Reserve filters for prominent spatial cues. Keep small impacts,
      // first-person actions and the ambient bus off the query path.
      if(important&&obstructed){
        let used=0;
        for(const other of voices)if(other.filter)used++;
        if(used<filteredLimit()){
          v.nextCheck=0;
          v.filter=ctx.createBiquadFilter();
          v.filter.type='lowpass';
          v.filter.frequency.value=16500;
          v.filter.Q.value=-3;
          out=out.connect(v.filter);
        }
      }
      out.connect(bus);
      spatial(v);
    }else gain.connect(bus);
    voices.add(v);
    echoUsed=true;
    source.onended=()=>freeVoice(v);
    source.start(ctx.currentTime+delay);
  }
  const loud=new Set(['launch','blast','collapse','tear','crush','shear','wreck','splash','quench','foliage']);
  const material=kind=>({
    glass:'glass',car:'steel',prop:'steel',metal:'steel',door:'steel',
    wood:'wood',tree:'foliage',tyre:'tyre',water:'water'
  })[kind]??'gravel';
  return {
    async unlock(){
      if(!window.AudioContext)return false;
      // Some browsers expose Web Audio but deny context creation. Leave
      // no partially initialized mixer for the next update or reset.
      if(!ctx){
        try{init();}
        catch{
          loops.clear();
          if(ctx)ctx.close().catch(()=>{});
          ctx=bank=delay=echoFilter=null;
          return false;
        }
      }
      try{
        if(ctx.state!=='running')await ctx.resume();
        return ctx.state==='running';
      }catch{return false;}
    },
    destroy(){
      if(!ctx)return;
      clearTimeout(suspension);
      paused=true;
      for(const slot of loops.keys())loop(slot,null);
      for(const v of voices)freeVoice(v,true);
      detachEcho();
      echo.disconnect();
      air.disconnect();
      airFilter.disconnect();
      impactBus.disconnect();
      fx.disconnect();
      master.disconnect();
      ctx.close().catch(()=>{});
    },
    pause(on){
      clearTimeout(suspension);
      paused=on;
      mix();
      if(!ctx)return;
      if(on){
        // Fade first. Freeze the audio clock, including delayed voices.
        suspension=setTimeout(()=>{
          if(paused&&ctx.state==='running')ctx.suspend().catch(()=>{});
        },150);
      }else if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    },
    reset(){
      nextLanding=nextImpact=waterfront=nextSoak=0;
      checks=filteredLimit();
      for(const v of voices)freeVoice(v,true);
      if(!ctx)return;
      if(echoUsed)freshEcho();
      if(sheltered){
        sheltered=false;
        airFilter.frequency.cancelScheduledValues(ctx.currentTime);
        airFilter.frequency.setValueAtTime(12000,ctx.currentTime);
        mix();
      }
      district();
      mix();
      loop('water',null);
    },
    update(inside){
      if(ctx&&inside!==sheltered){
        sheltered=inside;
        airFilter.frequency.setTargetAtTime(inside?930:12000,ctx.currentTime,.09);
      }
      if(ctx&&ctx.currentTime>=waterfront){
        waterfront=ctx.currentTime+.12;
        shoreline();
      }
      mix();
      for(const v of voices)if(v.point)spatial(v);
      checks=filteredLimit();
    },
    strain(p){sound('strain',.59,p,0,true);},
    separate(p,count){sound('tear',Math.min(.87,.36+.012*count),p,0,count>=8);},
    step(surface,run,crouch){
      sound(surface,rand(.18,.23)*(run ? 1.24 : crouch ? .54 : 1));
    },
    land(surface,speed){
      sound('land',Math.min(.52,.04*speed));
      sound(surface,.29,null,.038);
    },
    fire(){sound('launch',.79,null,0,true);},
    load(){sound('cell',.34,null,0,true);},
    airCue(cue){
      sound(cue==='cut'?'cleave':'detent',.51,null,.045,true);
    },
    landing(p,force,glass){
      if(!ctx||ctx.currentTime<nextLanding)return;
      // Adjacent panels can hit in a single tick. Leave room for the launcher.
      nextLanding=ctx.currentTime+.13;
      sound('collapse',.56+force*.96,p,0,true);
      sound(glass?'glass':'gravel',.21+force*.31,p,rand(.055,.14));
      if(force>.68)sound('gravel',.37,p,rand(.42,.69));
    },
    shear(p){sound('shear',.82,p,.055,true);},
    crush(p,wood){
      sound('crush',.79,p,0,true);
      sound(wood?'wood':'steel',.47,p,.075);
    },
    drench(p,speed,hot){
      if(!ctx||ctx.currentTime<nextSoak)return;
      nextSoak=ctx.currentTime+.32;
      sound('splash',Math.min(.92,.38+.067*speed),p,0,true);
      sound('steel',.24,p,.065);
      if(hot)sound('quench',.31,p,.12,true);
    },
    collide(p,kind,speed=6){
      if(!ctx||ctx.currentTime<nextImpact)return;
      nextImpact=ctx.currentTime+.08;
      sound(material(kind),Math.min(.46,.08+.033*speed),p);
    },
    explode(p,count,kind,wreckPoint){
      if(kind==='water'){
        sound('splash',1.31,p,0,true);
        sound('water',.31,p,.33);
        return;
      }
      sound(kind==='collapse'?'collapse':'blast',1.54,p,0,true);
      sound(material(kind),.48,p,rand(.03,.1));
      if(count>4)sound('gravel',.47,p,rand(.21,.37));
      if(kind==='car')sound('wreck',.58,wreckPoint??p,.21,true);
    }
  };
}
