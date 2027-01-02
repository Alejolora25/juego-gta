// Metres, Y up. Each detail is local to its owning panel, so the trim,
// shutters and signs leave the facade when that panel breaks.
const ink='#243e4c', ocean='#187e87', sand='#f5e1b4', orange='#f47335';
const gold='#ffc43f', white='#fff4d9', rubber='#172736', steel='#73929c';
const paint=[ocean,orange,'#4874a6','#a64837','#29716e'];

export const roads=[-23,14,39],avenues=[-32,10,38];

// Ground decals have no individual colliders. Classify only when a step sounds.
export function surfaceAt({x,y,z}){
  if(y>3)return 'deck';
  if(Math.abs(x+45)<7&&Math.abs(z-10)<5)return 'deck';
  if(Math.abs(x+45)<6)return 'water';
  if(x<=-52&&x>=-60&&Math.abs(z-10)<5)return 'road';
  if(roads.some(r=>Math.abs(x-r)<5.5)||x>=-38&&avenues.some(r=>Math.abs(z-r)<5.5))return 'road';
  return 'step';
}

// Project the vehicle's local long axis into the channel plane. The paired
// banks of spray follow its heading even when the first tyre is on the far side.
export function splashRim(center,q,cargo,index,count){
  const ax=1-2*(q.y*q.y+q.z*q.z),az=2*(q.x*q.z-q.w*q.y);
  const norm=Math.hypot(ax,az);
  const x=norm>.05?ax/norm:1,z=norm>.05?az/norm:0;
  const side=index%2?1:-1;
  const along=2*((index*.61803398875+.5/count)%1)-1;
  const u=(cargo?1.25:1.91)*along;
  const v=side*(cargo?1.14:1.21);
  const rim={x:center.x+x*u-z*v,y:.12,z:center.z+z*u+x*v};
  if(Math.abs(rim.z)>=60||surfaceAt(rim)!=='water')return null;
  return {...rim,dx:x*along*.46-z*side,dz:z*along*.46+x*side};
}

export function buildCity(add,scenario='port'){
  const port=scenario==='port';
  const box=(kind,x,y,z,w,h,d,color,details=[],group,level,finish)=>
    add({kind,x,y,z,w,h,d,color,details,group,level,finish});
  const ground=(x,z,w,d,color,y=.016)=>box('decor',x,y,z,w,.01,d,color);
  const post=(x,z,h,color=ink)=>box('prop',x,h/2,z,.22,h,.22,color,[
    [0,.5*h,0,1.35,.2,.46,ink],[0,.5*h-.12,0,1.1,.06,.4,white],
    [0,.4-h/2,0,.36,.8,.36,gold]
  ]);

  // Long boulevard, dock access and service streets.
  ground(0,0,120,120,'#c6bba2',.002);
  for(const x of roads){
    ground(x,0,11,120,'#455463',.012);
    for(let z=-58;z<=58;z+=5)if(avenues.every(a=>Math.abs(a-z)>7))
      ground(x,z,.15,2.6,gold,.035);
  }
  for(const z of avenues){
    ground(11,z,98,11,'#455463',.024);
    for(let x=-36;x<60;x+=4)if(roads.every(r=>Math.abs(r-x)>7)){
      ground(x,z,2,.14,gold,.035);
      for(const sign of [-1,1])ground(x,z+4.6*sign,4,.12,white,.035);
    }
    for(const x of roads)for(let i=-4;i<=4;i++)ground(x+i,z+5,.54,2.6,white,.04);
  }
  for(let x=-16;x<9;x+=2.5)ground(x,4.1,2.4,.32,(x+16)%5===0?ink:gold,.032);
  for(let i=0;i<7;i++)ground(-13+i*2.4,2,.078,3.4,white,.03);

  // Palette: deep dock enamel, tinted glazing and warm cast concrete.
  // These colours are vertex values, not screen-space hex swatches.
  const enamel='#032028', shadow='#02090e', amber='#f18012';
  const pane=['#081c27','#0a2933','#0f3446','#263d47'];
  function dockSign(){
    const sign=[[0,0,.22,2.94,2.24,.22,enamel]];
    // Raised 25, using the same strokes mirrored for the second digit.
    for(const side of [-1,1]){
      const x=side*.52;
      for(const y of [-.68,0,.68])sign.push([x,y,.36,.81,.18,.12,amber]);
      for(const y of [-.34,.34])sign.push([x-side*Math.sign(y)*.315,y,.36,.18,.5,.12,amber]);
    }
    return sign;
  }

  // Glass occupies the actual opening. No wall or full-building proxy behind it.
  function building(id,cx,front,bays,rows,levels,accent,body=sand){
    const width=3*bays, depth=3*rows, left=cx-width/2, back=front-depth;
    const gate=Math.floor(bays/2);
    const dock=id==='terminal', hotel=id==='hotel', loft=id==='lofts';
    const industrial=dock||id==='warehouse'||id==='customs'||id==='annex';
    const rib=dock?enamel:loft?'#431409':accent;
    const plaster=dock?'#ceb88a':body;
    for(let l=0;l<levels;l++){
      const base=l*3.6;
      function panel(kind,x,y,z,w,h,d,color,details){
        const sign=kind==='roof'&&z===front-1.5&&x===cx?
          (dock?(port?'port':'yard'):hotel?'hotel':loft?'loft':null):null;
        box(kind,x,base+y,z,w,h,d,color,details,id,l,sign??undefined);
      }
      for(let j=0;j<bays;j++){
        const x=left+3*j+1.5;
        const bay=j===gate;
        const edge=j===0||j===bays-1;
        const glazing=pane[(j+l*2+bays)%pane.length];
        if(!l && bay){
          const trim=[
            [0,1.43,.42,3,.29,1.26,rib],[0,1.25,.38,2.47,.08,.29,white],
            [0,-1.26,.17,2.42,.17,.12,amber],
            [0,.48,.18,2.16,.46,.12,shadow],[0,.47,.24,2.04,.32,.06,glazing]
          ];
          for(const side of [-1,1]){
            trim.push([side*1.35,0,.2,.3,3.36,.46,rib],
              [side*1.35,-1.04,.23,.31,1.23,.47,amber],
              [side*1.35,-.92,.25,.32,.24,.48,shadow],
              [side*.53,.46,.26,.08,.42,.11,shadow]);
          }
          for(let i=0;i<4;i++)trim.push([0,-1.02+i*.29,.15,2.4,.045,.08,steel]);
          panel('door',x,1.68,front,3,3.36,.28,industrial?'#192830':rib,trim);
        }else{
          const rail=dock&&l===1;
          const ledge=[
            [0,.39,.18,3,.14,.5,rail?amber:plaster],
            [-1.35,0,.19,.3,.88,.36,rib]
          ];
          if(rail)ledge.push([0,-.05,.22,2.21,.1,.12,amber]);
          if(!l)ledge.push([0,-.32,.18,3,.25,.2,shadow]);
          panel('wall',x,.45,front,3,.9,.3,rail?enamel:plaster,ledge);
          const frames=[
            [-1.35,0,.11,.3,2.46,.52,rib],[1.38,0,.07,.24,2.46,.45,plaster],
            [0,1.05,.18,2.55,.36,.72,rib],
            [0,-.78,.09,2.54,.33,.05,'#04111b'],
            [0,.61,.11,2.55,.37,.1,j%2?'#384e5a':'#26404b'],
            [0,.4,.15,2.55,.09,.12,shadow]
          ];
          if(hotel||loft){
            // Projecting terraces on alternating stacks of apartments.
            if(l>0&&(hotel||!edge))frames.push(
              [0,-1.11,.5,2.88,.21,1.45,plaster],[0,-.55,1.12,2.78,.72,.1,rib],
              [0,-.15,1.12,2.84,.09,.14,shadow]);
            else frames.push([-.37,.86,.49,1.8,.12,.66,rib]);
          }else if(dock&&bay&&l===1){
            // Replace the glazing details with the raised terminal number.
            frames.splice(2,frames.length-2,...dockSign());
          }else if(industrial){
            // Recessed, divided sash and deep loading-bay sunshades.
            for(const sign of [-1,1])frames.push([.43*sign,0,.15,.075,2,.13,shadow]);
            if(!l)frames.push([0,.9,.51,2.68,.18,.74,amber]);
          }
          if(!industrial)frames.push([0,0,.15,.09,2,.13,shadow]);
          panel('glass',x,2.13,front,3,2.46,.15,glazing,frames);
        }
        const rear=[
          [0,.3,-.17,2.32,1.58,.1,glazing,'rearPane'],[0,1.09,-.25,2.5,.16,.46,rib],
          [0,.29,-.24,.09,1.55,.08,enamel]
        ];
        // Rear wall carries the interior utility rail and lighting. Nothing
        // decorative floats in the breach or obstructs player movement.
        if(industrial){
          rear.push([0,-.41,.17,3,.37,.07,rib]);
          if(bay)rear.push([0,1.28,.21,2.08,.15,.25,white]);
          else if(!l&&(j===0||j===bays-1)){
            rear.push([.17,-.32,.31,1.63,2.48,.29,enamel],
              [.17,.95,.34,1.74,.1,.4,steel]);
            for(const s of [-1,1]){
              rear.push([.17+s*.395,-.29,.47,.76,2.38,.05,j===0?steel:ocean],
                [.17+s*.11,-.24,.52,.045,.33,.07,amber],
                [.17+s*.395,.49,.51,.48,.26,.037,shadow]);
            }
          }
        }
        panel('wall',x,1.68,back,3,3.36,.3,plaster,rear);
        for(let k=0;k<rows;k++){
          const end=l===levels-1;
          const trim=[];
          if(!k){
            trim.push([0,.06,1.53,3,.32,.54,end?rib:plaster]);
            if(end&&dock)trim.push([0,.28,1.53,3,.13,.58,amber]);
            if(!end&&hotel)trim.push([0,-.21,1.69,3,.14,.35,rib]);
          }
          if(end && k===rows-1)trim.push([0,.08,-.16,3,.46,.4,accent]);
          if(end && k===1 && j===1)trim.push([0,.55,0,2.4,.86,1.35,steel],
            [0,.62,.68,2,.52,.06,ink],[0,1,0,2.6,.15,1.5,white]);
          if(industrial&&bay&&k===1)trim.push([0,-.17,0,1.57,.12,.35,white]);
          panel(end?'roof':'floor',x,3.48,front-k*3-1.5,3,.24,3,steel,trim);
        }
      }
      for(const side of [-1,1])for(let k=0;k<rows;k++){
        const extras=[[.16*side,0,1,.18,3.36,.3,rib]];
        if(industrial){
          extras.push([.2*side,.6,0,.17,.9,1.68,shadow]);
          for(let v=0;v<3;v++)extras.push([.3*side,.28+v*.26,0,.15,.08,1.69,steel]);
        }else{
          extras.push([.16*side,.23,0,.15,1.91,1.54,pane[(k+l)%4],'sidePane'],
            [.29*side,-.73,0,.45,.16,1.72,plaster],
            [.24*side,.21,0,.1,1.92,.1,rib]);
        }
        const gap=k===0||k===rows-1;
        panel('wall',cx+side*(width/2-.15),1.68,
          front-k*3-1.5+(k===0 ? -.075 : k===rows-1 ? .075 : 0),.3,3.36,gap ? 2.85 : 3,
          plaster,extras);
      }
    }
  }
  building('terminal',0,0,port?5:3,3,port?3:1,port?ocean:orange);
  if(port){
    building('hotel',26,-4,5,4,5,orange,'#ebcf9b');
    building('lofts',-11,-15,3,3,4,'#a44d39','#e39c65');
    building('warehouse',-30,1,3,4,2,'#255e76',white);
    building('annex',-7,33,5,3,2,orange,white);
    building('customs',27,30,3,3,3,ocean,'#d7d9bb');
    building('bungalow',-6,-41,3,2,1,'#bc4931',white);
    building('tower',47,-20,3,3,4,steel,white);
  }

  // The visual loft and the Rapier convex envelope use the same local rings.
  // Each ring contains height, front, rear and half-width. The origin stays
  // fixed when the parked vehicle becomes a dynamic wreck.
  function vehicle(x,z,color,model){
    const truck=model==='freight',pickup=model==='pickup',sport=model==='coupe';
    const shell=[
      [-.77,-1.79,1.78,.94],[-.44,-1.96,1.93,.85],[-.15,-2.11,2.04,.98],
      [.15,-2.07,2,.98],[.31,truck?-2.01:-1.56,1.85,.9],
      [.31,truck?-2:-1.21,truck?-.59:pickup?.39:1.5,.91],
      [truck?1.35:sport?.82:pickup?1.06:.95,truck?-1.81:-.52,truck?-.65:pickup?.29:sport?.72:.93,.74]
    ];
    if(truck)shell.push([2.035,-.61,2,1.03]);
    add({kind:'car',x,y:.81,z,w:4,h:.92,d:2,color,model,shell});
  }
  vehicle(-7,7,orange,'coupe');
  vehicle(7,13,paint[2],'sedan');
  vehicle(26,7,gold,'freight');
  vehicle(3,35,ocean,'pickup');
  vehicle(-10,-29,'#c3493d','freight');

  function container(x,z,c){
    const ribs=[];
    for(let i=-3;i<=3;i++)ribs.push([i*.74,0,1.23,.1,2.5,.12,c]);
    for(const sign of [-1,1])ribs.push([0,sign*1.21,1.21,5.94,.13,.18,ink],
      [sign*3,0,0,.09,2.4,.1,white]);
    ribs.push([-1.4,.52,1.31,1.6,.64,.07,white],[-1.4,.52,1.36,1.24,.24,.06,ink]);
    box('prop',x,1.3,z,5.96,2.6,2.4,c,ribs);
  }
  container(-13,-2,ocean);
  container(24,0,orange);
  for(let i=0;i<4;i++)container(48,20+3*i,paint[i]);
  for(const [x,z] of [[4.5,1],[5.8,1],[-4,2],[19,1],[-11,22],[9,-14]])
    box('prop',x,.59,z,1.18,1.18,1.18,'#b47840',[
      [0,0,-.39,1.23,1.22,.12,sand],[0,0,.39,1.23,1.22,.12,sand],
      [-.4,0,0,.12,1.22,1.23,sand],[.4,0,0,.12,1.22,1.23,sand]
    ],undefined,undefined,'wood');

  for(const x of [-16,7,21,32])for(const z of [3.5,17.6,-25])post(x,z,4.85);
  for(const x of [-32,-12,23,31,54])for(const z of [3,19,48]){
    const h=3+.2*Math.abs(x%6);
    box('tree',x,h/2,z,.59,h,.59,'#71533a',[
      [0,h/2,0,3.33,1.65,2.95,'#386c59'],[-.65,h/2+.75,.25,2.56,1.65,2.18,'#689547'],
      [.6,h/2+.88,-.34,2.15,1.41,2.3,'#7aa853'],[0,h/2+1.8,0,1.99,.86,1.95,'#a3bd5a']
    ]);
  }

  // Shallow tidal channel with a quay and a road bridge.
  ground(-45,10,14,10,'#586873',.077);
  for(const x of [-51,-39])for(const z of [-28,37.75])
    box('solid',x,.33,z,.41,.66,z<0?64:44.5,steel);
  for(const sign of [-1,1]){
    for(let i=0;i<6;i++)box('prop',-50+i*2,.52,10+sign*4.9,2,1,.34,orange,
      [[0,.39,0,2,.16,.48,white]]);
    ground(-45,10+sign*.18,14,.09,gold,.09);
  }
  // A short turnaround reaches the service gates beyond the west edge.
  // Keep the entire drivable apron level and clear of decorative walls.
  box('decor',-56,.024,10,8,.01,10,'#455463',[],null,0,'apron');
  for(const side of [-1,1]){
    box('decor',-63,3.7,10+side*11,5,7.4,21.8,side>0?ocean:'#b84d28',[],null,0,'depot');
  }
  // Far silhouettes stay outside the play area and leave a view down every street.
  for(let edge=0;edge<4;edge++){
    const horizontal=edge<2,sign=edge%2?1:-1;
    const lanes=horizontal?roads:avenues;
    for(let i=0;i<21;i++){
      const a=i*8-80,index=i+edge*31;
      const street=lanes.some(n=>Math.abs(n-a)<9)||horizontal&&Math.abs(a+45)<9;
      const back=sign*(street?98:75+(index*7)%5);
      const h=8+(index*13+edge*5)%23;
      const style=(i*3+edge)%4;
      const color=['#aec2ca','#82a9bc','#d2b098','#9aadb8'][style];
      box('decor',horizontal?a:back,h/2,horizontal?back:a,7,h,7,color,[],null,style,'skyline');
    }
    if(edge!==2)for(const lane of lanes){
      box('decor',horizontal?lane:sign*77,.012,horizontal?sign*77:lane,
        horizontal?11:34,.01,horizontal?34:11,'#455463',[],null,0,'outlet');
    }
  }
  // Continue both banks up to the lock gates. Only distant scenery lives
  // past z = ±60. Leave both the water and the three street outlets open.
  for(const side of [-1,1]){
    box('decor',-45,1.42,90.5*side,13,2.84,1,ink,[],null,0,'lock');
    for(const x of [-51,-39])box('decor',x,.33,75*side,.41,.66,30,steel,[],null,0,'pier');
    for(const [i,x] of [-56,-34,1,26,53].entries()){
      for(let layer=0;layer<1+(i+(side>0?1:0))%3;layer++)
        box('decor',x,1.3+layer*2.6,66*side,7.5,2.6,2.7,paint[(i+layer)%paint.length],[],null,layer,'stack');
    }
  }
  // Crane rigs stay behind the map edge. They belong to the skyline,
  // never to the collider or damage lists.
  for(const x of [-32.5,29])box('decor',x,13,-62.25,7.4,26,4.2,orange,[],null,0,'crane');
}
