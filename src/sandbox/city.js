// Metres, Y up. Each detail is local to its owning panel, so the trim,
// shutters and signs leave the facade when that panel breaks.
const ink='#243e4c', ocean='#187e87', sand='#f5e1b4', orange='#f47335';
const gold='#ffc43f', white='#fff4d9', rubber='#172736', steel='#73929c';
const paint=[ocean,orange,'#4874a6','#a64837','#29716e'];

export function buildCity(add,scenario='port'){
  const port=scenario==='port';
  const box=(kind,x,y,z,w,h,d,color,details=[],group,level)=>
    add({kind,x,y,z,w,h,d,color,details,group,level});
  const ground=(x,z,w,d,color,y=.016)=>box('decor',x,y,z,w,.01,d,color);
  const post=(x,z,h,color=ink)=>box('prop',x,h/2,z,.22,h,.22,color,[
    [0,.5*h,0,1.35,.2,.46,ink],[0,.5*h-.12,0,1.1,.06,.4,white],
    [0,.4-h/2,0,.36,.8,.36,gold]
  ]);

  // Long boulevard, dock access and service streets.
  ground(0,0,120,120,'#c6bba2',.002);
  const roads=[-23,14,39];
  const avenues=[-32,10,38];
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

  // Glass occupies the actual opening. No wall or full-building proxy behind it.
  function building(id,cx,front,bays,rows,levels,accent,body=sand){
    const width=3*bays, depth=3*rows, left=cx-width/2, back=front-depth;
    const gate=Math.floor(bays/2);
    for(let l=0;l<levels;l++){
      const base=l*3.6;
      function panel(kind,x,y,z,w,h,d,color,details){
        box(kind,x,base+y,z,w,h,d,color,details,id,l);
      }
      for(let j=0;j<bays;j++){
        const x=left+3*j+1.5;
        const bay=j===gate;
        if(!l && bay){
          const trim=[
            [-1.37,0,.21,.22,3.36,.35,accent],[1.37,0,.21,.22,3.36,.35,accent],
            [0,1.48,.49,3,.29,1.32,accent],[0,1.25,.23,2.52,.12,.16,white],
            [0,-.98,.155,2.48,.19,.08,gold],[0,-.65,.16,2.48,.09,.09,gold]
          ];
          for(let i=0;i<6;i++)trim.push([0,-.45+i*.27,.14,2.48,.07,.08,steel]);
          panel('door',x,1.68,front,3,3.36,.28,ink,trim);
        }else{
          const ledge=[
            [0,.39,.17,3,.16,.47,white],[-1.36,0,.19,.25,.88,.18,accent],
            [0,-.32,.17,2.4,.09,.08,accent]
          ];
          panel('wall',x,.45,front,3,.9,.3,body,ledge);
          const frames=[
            [-1.36,0,.07,.28,2.46,.36,accent],[1.34,0,.03,.32,2.46,.31,body],
            [0,1.03,.13,2.49,.4,.66,body],[0,.05,.1,.08,2,.1,ink],
            [0,.64,.12,2.46,.08,.1,ink],[0,-.98,.1,2.46,.12,.1,ink],
            [-.6,.85,.08,1.11,.25,.08,steel]
          ];
          if(l===1&&bay){
            // Port authority "07" tile with raised numerals.
            frames.push([0,0,.29,2.6,2.44,.22,accent],
              [-.57,.02,.43,.83,1.36,.11,white],[-.57,.02,.5,.31,.86,.08,accent],
              [.56,.57,.42,.87,.26,.1,white],[.84,.01,.42,.31,1.34,.1,white]);
          }
          panel('glass',x,2.13,front,3,2.46,.15,(j+l)%3?'#31637a':'#477d90',frames);
        }
        panel('wall',x,1.68,back,3,3.36,.3,body,[
          [0,.3,-.17,2.32,1.58,.1,ink],[0,1.09,-.25,2.5,.16,.46,accent],
          [0,.29,-.24,.09,1.55,.08,body]
        ]);
        for(let k=0;k<rows;k++){
          const end=l===levels-1;
          const trim=[];
          if(!k)trim.push([0,.06,.26,3,.42,.6,end?accent:white]);
          if(end && k===rows-1)trim.push([0,.08,-.16,3,.46,.4,accent]);
          if(end && k===1 && j===1)trim.push([0,.55,0,2.4,.86,1.35,steel],
            [0,.62,.68,2,.52,.06,ink],[0,1,0,2.6,.15,1.5,white]);
          panel(end?'roof':'floor',x,3.48,front-k*3-1.5,3,.24,3,steel,trim);
        }
      }
      for(const side of [-1,1])for(let k=0;k<rows;k++){
        const extras=[[.16*side,0,1,.18,3.36,.3,accent],[.2*side,.6,0,.17,.9,1.68,ink]];
        for(let v=0;v<3;v++)extras.push([.3*side,.28+v*.26,0,.15,.08,1.69,steel]);
        const gap=k===0||k===rows-1;
        panel('wall',cx+side*(width/2-.15),1.68,
          front-k*3-1.5+(k===0 ? -.075 : k===rows-1 ? .075 : 0),.3,3.36,gap ? 2.85 : 3,
          body,extras);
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

  function vehicle(x,z,color,truck=false){
    const details=[
      [0,-.12,1.01,3.86,.13,.09,white],[0,.5,0,2.48,.53,1.91,ink],
      [0,.81,0,2.68,.14,2,color],[0,.5,0,.16,.64,2,color],
      [-2,-.16,0,.12,.23,1.54,ink]
    ];
    for(const sign of [-1,1]){
      details.push([-2,.02,sign*.65,.16,.17,.42,white],[2,.04,sign*.65,.12,.16,.39,orange]);
      for(const end of [-1,1])details.push(
        [end*1.27,-.43,sign*.91,.74,.75,.36,rubber],[end*1.27,-.43,sign*1.1,.4,.4,.1,steel]);
    }
    if(truck)details.push([.78,1.08,0,2.65,1.62,2.16,white],[.78,.92,1.09,2.65,.4,.08,color]);
    box('car',x,.81,z,4,.92,2,color,details);
  }
  vehicle(-7,7,orange);
  vehicle(7,13,paint[2]);
  vehicle(26,7,gold,true);
  vehicle(3,35,ocean);
  vehicle(-10,-29,'#c3493d',true);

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
    ]);

  for(const x of [-16,7,21,32])for(const z of [3.5,17.6,-25])post(x,z,4.85);
  for(const x of [-32,-12,23,31,54])for(const z of [3,19,48]){
    const h=3+.2*Math.abs(x%6);
    box('tree',x,h/2,z,.59,h,.59,'#71533a',[
      [0,h/2,0,3.33,1.65,2.95,'#386c59'],[-.65,h/2+.75,.25,2.56,1.65,2.18,'#689547'],
      [.6,h/2+.88,-.34,2.15,1.41,2.3,'#7aa853'],[0,h/2+1.8,0,1.99,.86,1.95,'#a3bd5a']
    ]);
  }

  // Shallow tidal channel with a quay and a road bridge.
  ground(-45,0,12,120,'#2a8e9e',.045);
  for(let i=0;i<64;i++)ground(-49+i*7%9,-59+i*17%119,1+i%3,.09,'#73c3bd',.059);
  ground(-45,10,14,10,'#586873',.077);
  for(const x of [-51,-39])for(const z of [-28,37.75])
    box('solid',x,.33,z,.41,.66,z<0?64:44.5,steel);
  for(const sign of [-1,1]){
    for(let i=0;i<6;i++)box('prop',-50+i*2,.52,10+sign*4.9,2,1,.34,orange,
      [[0,.39,0,2,.16,.48,white]]);
    ground(-45,10+sign*.18,14,.09,gold,.09);
  }
  // Far silhouettes are outside the playing ground.
  for(let i=0;i<21;i++){
    const h=7+(i*13)%22;
    const c=['#668597','#87a1ab','#88aeb7'][i%3];
    for(const [x,z] of [[i*8-80,-77],[i*8-80,76],[74,i*8-80],[-74,i*8-80]])
      box('decor',x,h/2,z,7,h,7,c,[[0,h/2+.75,0,4,1.5,4,c]]);
  }
  for(const x of [-29,30]){
    box('decor',x,11,-62,1.6,22,1.6,orange,[
      [3,10,0,24,1,1.2,orange],[-7,9,0,4,2,2,ink],[1,9,0,2,2,2,sand],
      [10,6.5,0,.1,6,.12,ink],[10,3.5,0,.65,.7,.7,ink],[0,11.8,0,.4,1.6,.4,orange]
    ]);
  }
}
