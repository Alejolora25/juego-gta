// Resolve after each simulation step, including ticks with queued projectiles.
// The attempt ends when the fifth action settles, or the player goes on to six.
export const goal=1500;
export const allowance=5;

// A held touch must not spend the next shot while the last one is settling.
// A separate press can still end the attempt and continue in the sandbox.
export function canRepeat(stats,settings){
  if(!settings.challenge||stats.shots!==allowance)return true;
  if(settings.goalMode==='points')return !!stats.result;
  if(settings.goalMode==='circuit')return !!stats.circuitResult;
  return true;
}
export function resolveAttempt(stats,inFlight){
  if(stats.result||!stats.shots)return;
  if(stats.shots>allowance){
    stats.result='finished';
    stats.pending=false;
    return;
  }
  stats.attemptScore=stats.score;
  if(stats.score>=goal){
    stats.result='won';
    stats.won=true;
  }else if(stats.shots===allowance){
    stats.pending=!!(inFlight||stats.unstable||stats.groups);
    if(!stats.pending)stats.result='finished';
  }
  if(stats.result)stats.pending=false;
}

export function objective(stats,enabled){
  if(enabled&&stats.result==='won')return 'RETO LOGRADO · '+stats.attemptScore;
  if(enabled&&stats.result==='finished')return stats.attemptScore+' / '+goal+' · FIN DEL RETO';
  if(stats.unstable)return 'SECCIÓN INESTABLE';
  if(!enabled)return '';
  if(stats.pending)return 'ÚLTIMO PULSO EN CURSO';
  const left=allowance-stats.shots;
  return stats.score+' / '+goal+' · '+left+(left===1?' disparo':' disparos');
}

// Three distinct targets in any order. Repeated hits never fill another slot.
const targets=['Cristal','Caja','Vehículo'];
export function targetFlags(broken){
  let flags=0;
  for(const p of broken){
    if(p.kind==='glass')flags|=1;
    if(p.kind==='prop'&&p.finish==='wood')flags|=2;
    if(p.kind==='car')flags|=4;
  }
  return flags;
}

export function resolveCircuit(s,inFlight){
  if(s.circuitResult||!s.shots)return;
  if(s.shots>allowance){
    s.circuitResult='finished';
    return;
  }
  if(s.targets===7){
    s.circuitResult='won';
    s.circuitShots=s.shots;
  }else if(s.shots===allowance&&!inFlight&&!s.groups&&!s.unstable){
    s.circuitResult='finished';
  }
}

export function circuitText(s){
  if(s.circuitResult==='won')return 'TRÍO LOGRADO · '+s.circuitShots+' / 5';
  if(s.circuitResult==='finished')return 'FIN DEL TRÍO · REINICIA';
  if(s.shots===allowance)return 'ÚLTIMO PULSO EN CURSO';
  const todo=targets.filter((_,i)=>!(s.targets&(1<<i)));
  return todo.join(' · ')+'  |  '+(allowance-s.shots);
}

// The first physical release opens a short aiming window. Splitting it does
// not grant another charge. The user still has to hit a live Rapier collider.
export function advanceAir(s,dt){
  if(s.airRecord)return null;
  if(s.airHits>s.airBaseline){
    s.airRecord=s.shots;
    s.airWindow=0;
    return 'cut';
  }
  s.airWindow=Math.max(0,s.airWindow-dt);
  if(!s.groups){
    s.airWindow=0;
    s.airReady=true;
  }else if(s.airReady){
    s.airReady=false;
    s.airWindow=.75;
    s.reload=0;
    return 'ready';
  }
  return null;
}

export function airText(s){
  if(s.airRecord)return 'CORTE LOGRADO · '+s.airRecord+(s.airRecord===1?' pulso':' pulsos');
  if(s.groups)return '¡AHORA! · ACIERTA EN CAÍDA';
  if(s.unstable)return 'APUNTA A LA SECCIÓN INESTABLE';
  return s.collapses?'Intenta otro derrumbe o reinicia':'Desprende una sección y acierta al caer';
}

// Each lifetime counter changes once per removed object or released section.
export const points={piece:10,drop:250,car:50};
export function totalScore(s){
  return s.destroyed*points.piece+s.collapses*points.drop+s.carsBroken*points.car;
}
