// Voluntary play impressions. Never infer ratings from a synthetic run.
const aspects=[
  ['buildings','Edificios',2],['vehicles','Vehículos',1],['smoothness','Fluidez',3],
  ['touch','Controles táctiles',3],['launcher','Pulso 25',3],['effects','Explosiones, humo y partículas',1],
  ['collapse','Derrumbes',1],['sound','Sonido',1],['freedom','Diversión y libertad',2]
];
export function reviewForm(profiles,labels){
  const form=document.getElementById('rating');
  const submit=document.getElementById('saveRating');
  const status=document.getElementById('ratingResult');
  const fields=document.getElementById('scores');
  const build=document.querySelector('meta[name="zc-build"]')?.content??'source';
  profiles.forEach((id,i)=>form.elements.profile.add(new Option(labels[i],id)));
  for(const [id,title] of aspects){
    const group=document.createElement('fieldset');
    const legend=document.createElement('legend');
    legend.textContent=title;
    group.append(legend);
    for(let i=1;i<=5;i++){
      const label=document.createElement('label');
      const input=document.createElement('input');
      input.type='radio';
      input.name=id;
      input.value=String(i);
      input.required=true;
      const face=document.createElement('span');
      face.textContent=i;
      label.append(input,face);
      group.append(label);
    }
    fields.append(group);
  }
  function score(){
    const answers=new FormData(form);
    const read=id=>answers.get(id);
    const items=aspects.filter(([id])=>read(id)).map(([id,title,v2])=>({id,title,v2,v3:Number(read(id))}));
    const n=items.length;
    const mean=key=>Number((items.reduce((total,item)=>total+item[key],0)/n).toFixed(2));
    const complete=n===aspects.length;
    const v2=complete?mean('v2'):null,v3=complete?mean('v3'):null;
    submit.disabled=!complete||!read('scenario')||!read('profile')||!read('audio');
    status.textContent=complete?'Tu valoración · '+v3+' / 5 · Referencia V2 · '+v2+' / 5'+
      (submit.disabled?' · Selecciona mapa, perfil y escucha.':''):n+' de '+aspects.length;
    return {kind:'play-review',build,scenario:read('scenario'),profile:read('profile'),audio:read('audio'),v2,v3,items};
  }
  form.onchange=score;
  // Native reset fires before the default action clears the fields. A microtask
  // can still read the old radio values on a real tap. Clear the UI now and
  // recompute from the final values after the event (even if it was canceled).
  form.onreset=()=>{
    submit.disabled=true;
    status.textContent='0 de '+aspects.length;
    setTimeout(score,0);
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const data=score();
    if(submit.disabled)return;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.download='zona-cero-valoracion-'+Date.now()+'.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
  score();
}
