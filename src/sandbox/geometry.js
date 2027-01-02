import {roads,avenues} from './city.js';
import {lightPools} from './lightPools.js';
import * as pc from 'playcanvas';
import {coveredFaces,embeddedFaces} from './occlusion.js';
import {dockAtlas,eveningAtlas} from './detail.js';

const cubeFaces=[
  [0,1,2,1],[0,2,1,-1],[1,2,0,1],[1,0,2,-1],[2,0,1,1],[2,1,0,-1]
];
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
const ink='#030b12',rubber='#010305',nickel='#8d9ca0',white='#fff7d4';
const gloss=[48,22,206,15,14,10,82,62,208,24,46,60,14,55,18,30,216,186,24,38,232,85,85,85,85,9,0,0,115,72,41,52];
const marquees={port:21,yard:22,hotel:23,loft:24};

function vertex(b,p,normal,hex,light,tile,u,v){
  b.positions.push(...p);
  b.normals.push(...normal);
  b.colors.push((hex>>16)*light,((hex>>8)&255)*light,(hex&255)*light,gloss[tile]??0);
  if(tile===10||tile>=29&&tile<=31){
    const i=tile===10?0:tile-28;
    b.uv.push((4+i%2+.04+.92*u)/8,(4+(i>>1)+.04+.92*v)/8);
  }else if(tile===0)b.uv.push(.006,.006);
  else if(tile===26||tile===27)b.uv.push(5.5/512,(261.5+(tile-26)*12)/512);
  else if(tile===8||tile===20)b.uv.push(((tile===8?0:.5)+.025+.45*u)/4,(2.025+.95*v)/4);
  else if(tile===25)b.uv.push((2.525+.45*u)/4,(3.025+.95*v)/4);
  else if(tile===14||tile===28)b.uv.push((2.025+.45*u)/4,(3.025+(tile===28?.5:0)+.45*v)/4);
  else if(tile===15)b.uv.push((3.025+.44*u)/4,(3.025+.95*v)/4);
  else if(tile>=21)b.uv.push((3.525+.45*u)/4,(3+(tile-21+.05+.9*v)/4)/4);
  else if(tile>=16)b.uv.push((tile%2+.105+.79*u)/8,(Math.floor((tile-16)/2)+.105+.79*v)/8);
  else b.uv.push((tile%4+.025+.95*u)/4,((tile>>2)+.025+.95*v)/4);
}

// One vertex-coloured mesh per spatial cell. Details share their parent's lifetime.
function appendBox(b,x,y,z,w,h,d,color,tile=0,topOnly=false,mask=0,finish=null,thin=-1){
  const center=[x,y,z],half=[w/2,h/2,d/2],hex=parseInt(color.slice(1),16);
  for(const [axis,u,v,sign] of cubeFaces){
    if(mask&(1<<(axis*2+(sign<0?1:0))))continue;
    if(topOnly&&(axis!==1||sign<0))continue;
    const surface=finish?.[axis*2+(sign<0?1:0)];
    const normal=[0,0,0];
    normal[axis]=sign;
    const base=b.positions.length/3;
    for(const [a,s] of corners){
      const p=center.slice();
      p[axis]+=half[axis]*sign;
      p[u]+=half[u]*a;
      p[v]+=half[v]*s;
      const shade=axis===1?(sign>0?1:.46):p[1]<y?.68:.97;
      const tx=axis===0?-sign*(p[2]-z)/d:(axis===1?1:sign)*(p[0]-x)/w;
      const ty=axis===1?(p[2]-z)/d:(y-p[1])/h;
      vertex(b,p,normal,surface?.color??hex,shade*(surface?.gain??1),surface?.tile??tile,.5+(surface?.mirror?-tx:tx),.5+ty);
    }
    // At a distance, only omit the narrow return faces of thin trim.
    // Keep both broad faces, their UVs, and all structural geometry.
    const indices=thin>=0&&axis!==thin?b.trim:b.indices;
    indices.push(base,base+1,base+2,base,base+2,base+3);
  }
}

// Faceted patches use their own normals so roof, windshield, hood and wheel
// arches retain highlights even on a single static mesh.
function patch(b,points,color,tile=0,shade=1,foot=1){
  const base=b.positions.length/3,hex=parseInt(color.slice(1),16);
  const [p,q,r]=points;
  const u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2];
  const x=r[0]-p[0],y=r[1]-p[1],z=r[2]-p[2];
  const a=v*z-w*y,c=w*x-u*z,d=u*y-v*x,len=Math.hypot(a,c,d)||1;
  const normal=[a/len,c/len,d/len];
  for(let i=0;i<points.length;i++)
    vertex(b,points[i],normal,hex,i<2?shade*foot:shade,tile,i===0||i===3?0:1,i<2?1:0);
  b.indices.push(base,base+1,base+2);
  if(points.length===4)b.indices.push(base,base+2,base+3);
}

function wheel(b,x,y,z,r,d,color,exposed=0){
  const hex=parseInt(color.slice(1),16),n=14,base=b.positions.length/3;
  for(let i=0;i<n;i++){
    const angle=i*Math.PI*2/n,u=Math.cos(angle),v=Math.sin(angle);
    for(const sign of [-1,1]){
      vertex(b,[x+u*r,y+v*r,z+sign*d/2],[u*.6,v*.6,sign*.8],hex,1,0,.5,.5);
    }
    const j=base+i*2,k=base+((i+1)%n)*2;
    b.indices.push(j,k,k+1,j,k+1,j+1);
    // Nested trim hides the inner disc. Tyres still need both sides.
    if(i>0&&i<n-1){
      if(exposed<=0)b.indices.push(base,k,j);
      if(exposed>=0)b.indices.push(base+1,j+1,k+1);
    }
  }
}

// The tyre already closes the dark well. Build only the outward annulus,
// paired blades or steel slots and centre cap, with no buried cylinders.
function rim(b,x,y,z,side,model,paint){
  // Share the seam and both contours around the wheel. Continuous normals
  // carry the existing lighting across the bevel without extra textures.
  function ring(n,inner,outer,h,k,tint){
    const base=b.positions.length/3;
    const hex=parseInt(tint.slice(1),16);
    const slope=(h-k)/(outer-inner),length=Math.hypot(1,slope);
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,normal=[Math.cos(a)*slope/length,Math.sin(a)*slope/length,side/length];
      for(const pt of [point(inner,a,h),point(outer,a,k)]){
        vertex(b,pt,normal,hex,1,0,0,0);
        b.colors[b.colors.length-1]=gloss[8];
      }
      const j=base+2*i,l=base+2*((i+1)%n);
      if(side>0)b.indices.push(j,j+1,l+1,j,l+1,l);
      else b.indices.push(j,l+1,j+1,j,l,l+1);
    }
  }
  const sport=model==='coupe',utility=model==='freight'||model==='pickup';
  const metal=utility?'#73838d':'#c0ced2',dark='#13212b';
  const point=(r,a,h)=>[x+r*Math.cos(a),y+r*Math.sin(a),z+side*h];
  const face=(points,color)=>patch(b,side>0?points:points.reverse(),color);
  const sector=(a,d,r,t,h,k,color)=>face([
    point(r,a,h),point(t,a,k),point(t,d,k),point(r,d,h)
  ],color);
  const count=sport?5:utility?8:7;
  ring(16,utility?.204:.246,.279,1.105,1.078,metal);
  ring(count,.045,.092,1.137,1.11,utility?dark:metal);
  const cap=b.positions.length/3,hex=parseInt((utility?metal:paint).slice(1),16);
  for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count;
    vertex(b,point(.045,a,1.137),[0,0,side],hex,1,0,0,0);
    if(i>1)b.indices.push(cap,cap+i-(side>0?1:0),cap+i-(side>0?0:1));
  }
  for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count;
    if(sport){
      for(const t of [-1,1]){
        const u=a+t*.17;
        face([point(.065,a-.14,1.114),point(.254,u-.067,1.101),
          point(.254,u+.067,1.101),point(.065,a+.14,1.114)],t>0?metal:'#6d899e');
      }
    }else{
      const width=utility?.266:.095;
      face([point(.072,a-.35,1.116),point(.254,a-width,1.097),
        point(.254,a+width,1.097),point(.072,a+.35,1.116)],metal);
    }
  }
  if(sport)sector(2.65,3.63,.135,.217,1.074,1.074,'#ee3611');
}

// Share the freight shell between the stationary batch and its own body.
function cargoBox(b,x,y,z,paint){
  const box=(u,v,w,...rest)=>appendBox(b,x+u-.69,y+v-1.14,z+w,...rest);
  for(const sign of [-1,1]){
    box(.69,1.13,sign*1.013,2.58,1.61,.056,'#d5c9b0',7);
    box(.69,.56,sign*1.045,2.59,.24,.03,paint);
  }
  box(.69,1.14,0,2.58,1.66,1.99,'#b9b5a5',11);
  box(.69,1.99,0,2.68,.09,2.09,nickel);
  box(2,1.15,0,.08,1.7,.07,rubber);
  for(const s of [-1,1]){
    // Rear doors are pressed panels. Only their outer face can be seen,
    // including after the entire load separates from the chassis.
    const back=(v,w,h,d,color,tile=0,at=2.01)=>box(at,v,s*w,.012,h,d,color,tile,false,62);
    back(1.19,.5,1.41,.88,ink);
    back(1.19,.5,1.33,.81,'#39848c',6,2.019);
    for(const v of [.62,1.78])back(v,.5,.037,.78,nickel,8,2.028);
    for(let i=0;i<4;i++)back(.44,.18+.2*i,.071,.185,i%2?'#ed4520':white,i%2?27:26,2.064);
    box(2.047,1.15,.58*s,.05,1.51,.045,nickel,8);
    box(2.069,.92,.43*s,.06,.067,.37,ink);
    box(2.031,.44,.5*s,.06,.107,.9,paint);
    for(const h of [.65,1.69])box(2.02,h,.91*s,.048,.11,.19,ink);
  }
}

function vehicle(b,p,x,y,z,wreck){
  const truck=p.model==='freight',sport=p.model==='coupe',pickup=p.model==='pickup';
  const paint=p.color,coat=wreck?28:8;
  const box=(u,v,w,...rest)=>appendBox(b,x+u,y+v,z+w,...rest);
  // Horizontal sections of a pressed body. Each row defines height, nose,
  // tail and half width. The cabin narrows in both directions.
  // Chamfered plan sections give the belt line, hood and boot distinct
  // highlights without another material or changing Rapier's shell.
  function ring([v,a,c,r],corner){
    const f=(u,w)=>[x+u,y+v,z+w];
    const inset=Math.min(corner,(c-a)*.24);
    return [f(a+inset,r),f(c-inset,r),f(c,r-inset),f(c,inset-r),
      f(c-inset,-r),f(a+inset,-r),f(a,inset-r),f(a,r-inset)];
  }
  function loft(from,to,color,tile,corner=.135,lid=false){
    const lower=ring(from,corner),upper=ring(to,corner);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      patch(b,[lower[i],lower[j],upper[j],upper[i]],color,tile,i%2?.91:1);
    }
    if(lid){
      patch(b,[upper[0],upper[1],upper[4],upper[5]],color,tile);
      for(const i of [1,5])
        patch(b,[upper[i],upper[i+1],upper[i+2],upper[(i+3)%8]],color,tile);
    }
  }
  // The upper face sits entirely inside the sill.
  box(0,-.43,0,3.96,.12,1.77,rubber,0,false,4);
  const [,base,belt,shoulder,hood,sill,cap]=p.shell;
  loft(base,belt,ink,coat);
  loft(belt,shoulder,paint,coat);
  loft(shoulder,hood,paint,coat,.135,true);
  const [,start,end]=sill,[height,left,right]=cap;
  const roof=height*(wreck?.63:1);
  if(!wreck){
    loft(sill,[roof,left,right,.74],'#d8e8ee',20,.072);
  }else{
    // Missing glazing exposes a dark cabin with seats and an uneven fringe
    // of safety glass. Geometry rides the existing wreck, never a new body.
    const span=end-start;
    box((start+end)/2,.32,0,span,.025,1.65,ink);
    for(const sign of [-1,1]){
      const back=start+span*.43;
      box(back,.39,sign*.39,.18,.18,.51,'#896647',9);
      box(back+.03,.49,sign*.39,.14,.12,.28,'#58453e');
      for(let i=0;i<9;i++){
        const u=start+.12+(span-.31)*i/9;
        const h=(roof-.31)*(.08+.27*(.5+.5*Math.sin(i*42+sign)));
        const jag=[ [x+u,y+.31,z+sign*.91],
          [x+u+(span-.31)/9,y+.31,z+sign*.91],
          [x+u+.07,y+.31+h,z+sign*(.91-.17*h/(roof-.31))] ];
        patch(b,sign>0?jag:jag.reverse(),i%3?'#8eacad':'#accbd8',20);
      }
    }
    // Black headliner seen through the openings.
    box((left+right)/2,roof,0,right-left,.025,1.31,rubber);
    if(p.missing&2){
      // Fold a lip away from the rear deck only after that end is struck.
      const dent=(u,v,w)=>[x+u,y+v,z+w*p.flank];
      const rim=[dent(1.51,.321,.15),dent(1.99,.29,.2),dent(2.06,.42,.77),dent(1.66,.58,.84)];
      for(const face of [[rim[0],rim[3],rim[2]],[rim[0],rim[2],rim[1]]]){
        patch(b,p.flank>0?face:face.reverse(),paint,28);
        patch(b,face.reverse(),ink,6);
      }
      // Exposed dark metal and a broken edge underneath the lifted panel.
      patch(b,[rim[3],dent(1.65,.31,.92),dent(1.99,.19,.93),rim[2]],rubber,6);
      box(1.91,.2,p.flank*.925,.24,.06,.12,'#9d6753',28);
    }
    if(!truck&&(p.missing&1)){
      const crease=(u,v,w)=>[x+u,y+v,z+w];
      for(const sign of [-1,1]){
        const fold=[crease(-2.06,.17,sign*.81),crease(-1.51,.32,sign*.81),
          crease(-1.25,.32,0),crease(-1.88,.54,-.16)];
        patch(b,sign>0?fold:fold.reverse(),paint,28);
        patch(b,[...fold].reverse(),ink,6);
      }
      patch(b,[crease(-2.06,.17,.81),crease(-1.88,.54,-.16),crease(-2.06,.17,-.81)],rubber,6);
    }
  }
  loft([roof,left,right,.74],[roof+.065,left+.092,right-.09,.68],paint,coat,.072,true);
  const trim=wreck?rubber:nickel;
  if(!truck&&!pickup){
    // A recessed tail panel and a thin connected lamp strip.
    box(2.034,.066,0,.064,.192,1.68,ink);
    box(2.076,.106,0,.023,.037,1.58,wreck?rubber:'#e63217');
    box(2.079,-.038,0,.028,.125,.46,trim);
    box(2.028,-.19,0,.085,.142,1.66,rubber);
    if(!wreck&&sport){
      for(const side of [-1,1]){
        const stripe=(u,v,w)=>[x+u,y+v,z+side*w];
        const inlay=[stripe(-2.075,.16,.105),stripe(-1.543,.321,.105),
          stripe(-1.543,.321,.205),stripe(-2.075,.16,.205)];
        patch(b,side>0?inlay.reverse():inlay,ink,8);
      }
    }
  }
  for(const sign of [-1,1]){
    // Pillars follow the window taper.
    for(const [a,c,w] of [[start,left,.09],[(start+end)/2,(left+right)/2,.11],[end-.17,right-.17,.17]]){
      const pt=(u,v,s)=>[x+u,y+v,z+sign*s];
      const pts=[pt(a,.31,.926),pt(a+w,.31,.926),pt(c+w,roof,.75),pt(c,roof,.75)];
      patch(b,sign>0?pts:pts.reverse(),paint,coat);
    }
    // The sill and shoulder follow the taper instead of floating over the doors.
    const side=(u,v,w)=>[x+u,y+v,z+sign*w];
    const line=[side(start+.035,.27,.927),side(end-.09,.27,.927),
      side(end-.09,.312,.911),side(start+.035,.312,.911)];
    patch(b,sign>0?line:line.reverse(),truck?ink:trim,8);
    if(!truck){
      box(-.21,-.122,sign*.986,1.63,.035,.018,sport?rubber:trim);
      box(.29,-.204,sign*.968,1.38,.073,.043,ink);
    }
    if(!wreck){
      box(start+.19,.42,sign,.19,.11,.31,ink);
      box(start+.25,.42,1.1*sign,.1,.09,.12,nickel);
      box(start+.083,.414,1.08*sign,.014,.026,.142,'#ffc445');
    }else{
      // Remaining stripe of bodywork and exposed hub at the empty arch.
      box(.12,.104,.994*sign,1.43,.083,.026,p.color,8);
      if(p.missing===3){
        const plate=(u,v,w)=>[x+u,y+v,z+w*sign];
        // Torn rocker panels leave a dark seam on the flattened shell.
        for(const [at,depth] of [[-.65,.13],[.04,.21],[.49,.09]]){
          const flap=[plate(at,.05,1),plate(at+.33,.13,1),
            plate(at+.46,-depth,1.14),plate(at+.17,-.28,1.08)];
          patch(b,sign>0?flap.reverse():flap,paint,28);
          patch(b,flap.reverse(),rubber,6);
        }
      }
    }
    box(0,-.18,sign*.99,3.73,.044,.038,truck?'#ffc43f':ink);
    box(truck?-1:.09,.185,.985*sign,.19,.045,.04,nickel);
    if(!truck&&!pickup){
      box(.12,-.01,sign*.989,.018,.32,.018,ink);
      box(.89,.185,.985*sign,.19,.045,.04,nickel);
    }
    box(-2.084,.07,sign*.69,.055,.165,.49,rubber);
    // Recessed daylight strips on the coupé, paired lenses on utility models.
    const lamp=(u,v,a,d,h,color,tile)=>{
      const pt=(k,j)=>[x+u,y+j,z+sign*k];
      const lens=[pt(a,v),pt(d,v),pt(d,v+h),pt(a,v+h)];
      patch(b,u*sign<0?lens:lens.reverse(),color,tile);
    };
    if(!wreck){
      lamp(-2.121,.115,.469,.91,.025,white,26);
      if(sport){
        lamp(-2.122,.056,.547,.89,.023,white,26);
        lamp(-2.123,.056,.884,.913,.068,white,26);
      }else{
        lamp(-2.122,.038,.474,.633,.06,white,26);
        lamp(-2.122,.038,.665,.81,.06,white,26);
      }
      lamp(-2.122,.037,.851,.916,.06,'#ff8d0c',26);
    }
    box(2.035,.08,sign*.64,.07,.16,.59,wreck?ink:'#970f08');
    if(!wreck){
      lamp(2.074,.103,.39,.91,.036,'#ff6831',27);
      lamp(2.075,.028,.795,.91,.078,'#ff5a35',27);
      lamp(2.074,.031,.615,.757,.032,white,0);
    }
    if(!truck&&!pickup){
      box(2.067,-.206,sign*.592,.055,.07,.205,trim);
      box(2.1,-.206,sign*.592,.027,.048,.163,rubber);
    }

    if(pickup){
      box(1.18,.43,.845*sign,1.48,.32,.12,paint,coat);
      box(1.18,.61,.845*sign,1.53,.06,.16,ink);
    }
    for(const axle of [-1.33,1.32]){
      // Swept wheel lips with an exposed empty arch after wheel separation.
      const edge=(a,r,s)=>[x+axle+r*Math.cos(a),y-.33+r*Math.sin(a),z+sign*s];
      for(let i=0;i<8;i++){
        const a=i*Math.PI/8,d=a+Math.PI/8;
        const lip=[edge(a,.47,1.068),edge(a,.55,1.018),edge(d,.55,1.018),edge(d,.47,1.068)];
        patch(b,sign>0?lip:lip.reverse(),ink,8);
      }
      if(wreck&&(p.missing&(axle<0?1:2))){
        wheel(b,x+axle,y-.318,z+sign*1.01,.162,.11,ink);
        wheel(b,x+axle,y-.318,z+sign*1.073,.093,.026,'#876356');
        continue;
      }
      wheel(b,x+axle,y-.33,z+.934*sign,.462,.26,rubber);
      rim(b,x+axle,y-.33,z,sign,p.model,paint);
    }
  }
  if(!wreck){
    // A shadowed lower intake, split chin and sloped fender returns.
    const nose=(u,v,w)=>[x+u,y+v,z+w];
    const edge=truck?-2.082:-2.134;
    for(const s of [-1,1]){
      const panel=[nose(-2.092,.004,s*.38),nose(-2.09,.004,s*.93),
        nose(edge,-.21,s*.84),nose(-2.151,-.21,s*.56)];
      patch(b,s>0?panel.reverse():panel,paint,coat);
      box(-2.131,-.105,s*.71,.027,.078,.235,rubber,6);
      box(-2.15,-.087,s*.71,.02,.017,.19,trim);
      const light=[nose(-2.101,.164,s*.9),nose(-1.833,.22,s*.965),
        nose(-1.814,.107,s*.988),nose(-2.102,.03,s*.913)];
      patch(b,s>0?light.reverse():light,'#ffa120',26);
    }
    box(-2.113,-.241,0,.154,.064,1.795,ink);
    box(-2.156,-.162,0,.045,.112,1.14,rubber,6);
    box(-2.181,-.219,0,.035,.026,1.53,sport?paint:trim);
  }
  box(-2.11,-.021,0,.063,.258,.87,rubber,6);
  box(-2.152,.047,0,.036,.042,.87,nickel);
  box(-2.176,-.112,0,.04,.116,.43,white);
  if(truck||pickup)box(2.042,-.029,0,.028,.17,.51,white);
  if(truck){
    if(!wreck)cargoBox(b,x+.69,y+1.14,z,paint);
    else{
      for(const side of [-1,1])box(.75,.34,.6*side,2.35,.12,.08,ink);
      box(.7,.35,0,1.18,.14,.84,rubber,6);
    }
    box(-1.18,roof+.11,0,.38,.09,1.28,wreck?ink:'#fa790a',wreck?0:26);
    if(!wreck)for(const side of [-1,1]){
      box(-1.36,1.467,.46*side,.064,.086,.25,'#ff731a',27,false,1);
      box(-.664,-.22,side*1.016,.31,.071,.2,nickel,8,false,8);
    }
  }else if(pickup){
    box(1.16,.323,0,1.45,.018,1.59,rubber,6);
    box(1.88,.44,0,.14,.31,1.64,paint,coat);
    // A recessed tailgate with a liner, grab handle and split step.
    box(1.955,.437,0,.016,.235,1.43,ink,0,false,2);
    box(1.968,.427,0,.012,.15,1.32,paint,coat,false,2);
    box(1.99,.5,0,.04,.065,.35,ink);
    if(!wreck){
      for(let i=-4;i<=4;i++)box(1.14,.344,i*.151,1.28,.01,.052,'#42606e',6,true);
      for(const s of [-1,1]){
        box(1.3,.375,s*.69,.76,.128,.19,ink,6,false,8);
        box(2.081,-.155,s*.636,.174,.104,.58,ink,0,false,2);
        box(2.165,-.141,s*.636,.032,.051,.46,nickel,8,false,62);
        box(1.99,.347,.544*s,.048,.048,.19,nickel,8,false,2);
      }
      box(.53,1.09,0,.14,.058,.52,'#ff3c17',27,false,62);
    }
    for(const s of [-1,1])box(.53,.7,.71*s,.12,.78,.1,nickel,8);
    box(.53,1.1,0,.12,.09,1.54,nickel,8);
  }else if(sport&&!wreck){
    for(const s of [-1,1])box(1.79,.46,.555*s,.12,.32,.086,ink);
    box(1.79,.65,0,.34,.09,2.03,ink);
  }
}

// Irregular ash trees with sloped crowns and a darker underside. The crowns
// share the trunk's collider lifecycle. No alpha-tested planes or texture files.
function canopy(b,p,x,y,z,fallen=false){
  const base=y-p.h*.5;
  if(!fallen){
    appendBox(b,x,base+.023,z,1.78,.01,1.78,'#463e32',0,true);
    appendBox(b,x,base+.037,z,1.64,.01,1.64,'#252c2c',6,true);
    appendBox(b,x,base+.048,z,.95,.01,.95,'#170e09',9,true);
  }else appendBox(b,x,base,z,.41,.065,.41,'#edc38d',9);
  // Taper the trunk and carry two forks into the crown. The collision proxy
  // stays unchanged. Use the foliage swatch on the original canopy triangles.
  const trunk=(start,end,r,s)=>{
    const ring=([a,h,c],rad,i)=>[a+Math.cos(i*Math.PI/3)*rad,h,c+Math.sin(i*Math.PI/3)*rad];
    for(let i=0;i<6;i++){
      patch(b,[ring(start,r,i+1),ring(start,r,i),ring(end,s,i),ring(end,s,i+1)],'#513c2c',9);
    }
  };
  const fork=[x+.08,base+p.h*.67,z-.08];
  trunk([x,base,z],fork,.32,.19);
  for(const dir of [-1,1])trunk(fork,[x+dir*.73,base+p.h+.42,z+dir*.33],.17,.083);
  // Rotate the crown per plot and break up the silhouette with opaque,
  // folded leaf sprays. Seed by world address so rebuilding a cell is stable.
  const turn=p.x*1.31+p.z*.87;
  const cs=Math.cos(turn),sn=Math.sin(turn);
  for(const [u,v,w,width,h,depth] of p.details){
    const px=x+(u*cs-w*sn)*1.58,py=y+v,pz=z+(u*sn+w*cs)*1.52;
    const sides=7;
    // Keep the opaque crown closed at both distances. Shared normals and
    // alternating UVs keep both rings apart on the atlas. The odd seventh
    // segment uses a half span so the seam still has nonzero area.
    const sweep=[.04,.94,.12,.98,.06,.92,.49];
    const bottom=b.positions.length/3,top=bottom+1;
    const cool=Math.sin(turn+v)>.2;
    vertex(b,[px,py-h*.61,pz],[0,-1,0],0x223927,1,25,.5,1);
    vertex(b,[px,py+h*.69,pz],[0,1,0],cool?0x84ac4d:0xacbc43,1,25,.5,0);
    for(let j=0;j<sides;j++){
      const theta=j*Math.PI*2/sides+px*.13;
      for(let k=0;k<2;k++){
        const phi=theta+k*.29,dx=Math.cos(phi),dz=Math.sin(phi);
        const radius=(k?.39:.46)*(1+.16*Math.sin(phi*9+p.x));
        const point=[px+dx*radius*width,py+h*(k*.46-.14+.17*Math.cos(phi*4)),pz+dz*radius*depth];
        const shade=.89+.1*Math.cos(phi*3+turn);
        vertex(b,point,[dx*.8,k?.6:-.6,dz*.8],k?(cool?0x699741:0x91ac3a):0x34592e,
          shade,25,sweep[j],k?.23:.77);
      }
      const a=top+1+j*2,c=top+1+(j+1)%sides*2;
      b.indices.push(a,c,bottom,c,a,a+1,c,a+1,c+1,c+1,a+1,top);
    }
    // Small folded sprays live in the optional range of the same mesh.
    // Keep a darker underside, with a shared bright ridge along the fold.
    if(fallen)continue;
    const indices=b.trim??b.indices;
    if(b.trim)b.leafTriangles=(b.leafTriangles??0)+sides*4;
    for(let j=0;j<sides;j++){
      const phase=turn+j*49+v;
      const theta=j*Math.PI*2/sides+px*.13+.29;
      const dx=Math.cos(theta),dz=Math.sin(theta);
      const root=b.positions.length/3;
      const y0=py+h*(.12+.21*Math.sin(phase));
      const leaf=(r,t,up,ny,tint,tu,tv)=>{
        const scale=Math.sqrt(1-ny*ny);
        vertex(b,[px+(dx*r-dz*t)*width,y0+up*h,pz+(dz*r+dx*t)*depth],
          [dx*scale,ny,dz*scale],tint,1,25,tu,tv);
      };
      leaf(.23,0,.17,.82,0x46662d,0,.5);
      leaf(.42,.16,-.04,.28,0x658536,.42,0);
      leaf(.56+.07*Math.sin(phase),.035,.11*Math.cos(phase),.67,cool?0x91b95e:0xb5bd48,1,.5);
      leaf(.41,-.15,-.06,.37,0x75963b,.42,1);
      leaf(.45,0,-.24,-.86,0x27442b,0,.5);
      indices.push(root,root+1,root+2,root,root+2,root+3,
        root+1,root+4,root+2,root+2,root+4,root+3);
    }
  }
}

// Paint shares the surface batch and has no physics handles.
function loadingBay(b,x,y,z){
  const strip=(u,v,w,d)=>appendBox(b,x+u,y,z+v,w,.01,d,'#e99121',0,true);
  for(const side of [-1,1]){
    strip(side*1.58,0,.095,3.32);
    for(const end of [-1,1])strip(side*1.14,end*1.62,.79,.095);
    for(const offset of [-.28,.28]){
      const u=x+side*1.14,v=z+offset;
      patch(b,[[u-.22,y+.005,v+.17],[u+.22,y+.005,v+.17],[u,y+.005,v-.12]],'#e6d5ac');
    }
  }
}
// Flush curb stones follow the streets, skipping the junctions. Thin top
// faces live in the existing street batch and leave crossings unobstructed.
function curbs(b,p,x,y,z){
  const horizontal=p.w>11;
  const crossings=horizontal?roads:avenues;
  const start=horizontal?x-p.w/2:z-p.d/2;
  const end=horizontal?x+p.w/2:z+p.d/2;
  for(const sign of [-1,1]){
    const paint=(from,to)=>{
      const length=to-from,at=(from+to)*.5;
      const across=sign*5.69;
      const start=b.uv.length;
      appendBox(b,horizontal?at:x+across,y+.005,horizontal?z+across:at,
        horizontal?length:.38,.004,horizontal?.38:length,'#918675',12,true);
      // Use the long texture axis for the joints on both street directions.
      if(!horizontal)for(let i=start;i<b.uv.length;i+=2){
        const t=b.uv[i];b.uv[i]=b.uv[i+1]-.75;b.uv[i+1]=t+.75;
      }
    };
    let left=start;
    for(const gap of [...crossings,end+5.5]){
      const right=gap-5.5;
      const n=Math.ceil((right-left)/7);
      const middle=(left+right)*.5,edge=sign*5.4;
      if(right>left)appendBox(b,horizontal?middle:x+edge,y+.006,horizontal?z+edge:middle,
        horizontal?right-left:.17,.01,horizontal?.17:right-left,'#111c21',0,true);
      for(let i=0;i<n;i++)paint(left+(right-left)*i/n,left+(right-left)*(i+1)/n);
      left=gap+5.5;
    }
  }
}
// Road bridge. Keep the joints and lane markings on the permanent deck.
// No new materials, entities or collision shapes. Rails break independently.
function deckDetails(b,x,y,z){
  const band=(u,v,w,d,color,tile=0,lift=.005)=>
    appendBox(b,x+u,y+lift,z+v,w,.004,d,color,tile,true);
  for(const s of [-1,1]){
    band(0,4.39*s,14,.66,'#4c5359',6);
    band(0,4.01*s,14,.098,'#ded1ad');
    for(const u of [-6.15,6.15]){
      band(u,2.22*s,.25,4.2,'#111d26',0,.009);
      for(const edge of [-1,1])band(u+edge*.106,2.22*s,.037,4.2,'#96a2ab',0,.012);
      for(let j=0;j<5;j++)band(u,(.53+j*.82)*s,.2,.068,'#59616a',0,.012);
    }
    for(let i=-5;i<=5;i+=2)band(i,4.37*s,.84,.23,'#e59a30',13,.009);
    for(let i=-1;i<=1;i++){
      const u=x+i*3.78,v=z+s*2.2,a=y+.01;
      const point=(du,dv)=>[u+s*du,a,v+s*dv];
      for(const side of [-1,1]){
        const face=[point(.61,0),point(-.17,side*.75),point(-.51,side*.75),point(.27,0)];
        patch(b,side>0?face.reverse():face,'#c7c6b9');
      }
    }
  }
}

function ground(b,p,x,y,z){
  if(p.color==='#c6bba2'&&p.w===120)loadingBay(b,x,y+.032,z+2.02);
  const bridge=p.color==='#586873'&&p.w===14&&p.d===10;
  const tile=p.color==='#455463'||bridge?4:p.color==='#c6bba2'?5:0;
  const color=bridge?'#47515c':tile===4?'#38414d':tile===5?'#827965':p.color;
  // Repeat the surface at a consistent scale along both road axes. Only the
  // upward triangles are visible. Avoid stretching a single decal over 120 m.
  const nx=tile?Math.ceil(p.w/11):1,nz=tile?Math.ceil(p.d/11):1;
  const w=p.w/nx,d=p.d/nz;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const start=b.uv.length;
    appendBox(b,x+(i+.5-nx/2)*w,y,z+(j+.5-nz/2)*d,w,p.h,d,color,tile,true);
    // Asphalt tracks follow the road. Mirror alternate tiles along the
    // travel axis so neighbouring repairs meet without hard seams.
    if(tile===4){
      const eastWest=p.w>11||p.finish==='apron';
      for(let k=start;k<b.uv.length;k+=2){
        const u=b.uv[k],v=b.uv[k+1]-.25;
        const along=eastWest?u:v;
        b.uv[k]=eastWest?v:u;
        b.uv[k+1]=.25+((i+j)%2?.25-along:along);
      }
    }
  }
  if(p.finish==='outlet'){
    const alongX=p.w>11;
    for(let i=-15;i<=15;i+=5)
      appendBox(b,x+(alongX?i:0),y+.015,z+(alongX?0:i),alongX?2.6:.14,.01,alongX?.14:2.6,'#dbb864',0,true);
    return;
  }
  if(bridge)return deckDetails(b,x,y+p.h/2,z);
  if(p.finish==='apron'){
    const line=(u,v,w,d,c)=>appendBox(b,x+u,y+.013,z+v,w,.005,d,c,0,true);
    for(const s of [-1,1]){
      line(.25,4.54*s,7.5,.1,'#ece1b8');
      line(2.74,s*.18,2.52,.09,'#f2c04e');
      line(-2.84,s*2.33,.28,3.61,'#eae4ca');
      for(let i=0;i<4;i++)line(-1.94, s*(.86+i*.89),1.04,.15,'#e6b333');
    }
    return;
  }
  if(tile===4)curbs(b,p,x,y,z);
  if(tile===4&&p.w>11){
    for(const dir of [-1,1]){
      for(const u of [-11,16]){
        const cx=x+u,cz=z+dir*2.68,py=y+.014;
        appendBox(b,cx-dir*.32,py-.005,cz,2.4,.01,.26,'#cbc5b3',0,true);
        patch(b,[[cx+dir*.83,py,cz+dir*.67],[cx+dir*1.91,py,cz],[cx+dir*.83,py,cz-dir*.67]],'#cbc5b3');
      }
    }
    for(const s of [-1,1]){
      for(let k=-45;k<48;k+=12){
        const cx=x+k;
        if(roads.some(a=>Math.abs(cx-a)<6.2))continue;
        appendBox(b,cx,y+.006,z+s*5.1,1.24,.01,.35,'#353e46',6,true);
      }
    }
  }
  if(tile===4&&p.w===11){
    // Vertical roads have channels along the curb and short steel drains.
    for(const s of [-1,1]){
      for(let k=-55;k<60;k+=14)if(avenues.every(a=>Math.abs(z+k-a)>6.2))
        appendBox(b,x+s*5.1,y+.007,z+k,.32,.01,1.4,'#384046',6,true);
    }
  }
}

// Faces use the existing box orientation: +X, -X, +Y, -Y, +Z, -Z.
function panelFinish(p,industrial,bay){
  if(p.kind==='glass'&&!bay){
    const slot=Math.abs(Math.round(p.x/3)+p.level*3);
    const warm=p.color==='#263d47'||(!industrial&&slot%5===2);
    const room={color:slot%3===1?0xb6d2e2:0xf3f9ff,tile:warm?17:16,mirror:!!(slot%2)};
    return {4:room,5:{color:0xc2dce3,tile:16}};
  }
  if(p.kind==='floor'||p.kind==='roof'){
    const edge={color:0xc6b59d,tile:14};
    return {0:edge,1:edge,4:edge,5:edge,3:{color:0xfaf7e9,tile:18,gain:2.06}};
  }
  if(industrial&&p.kind==='wall'&&p.h===3.36&&p.d===.3)
    return {4:{color:p.level%2?0xd8e5e4:0xfff5dc,tile:19}};
  if(industrial&&p.kind==='wall'&&p.w===.3){
    const side=p.details[0][0]>0?1:0;
    return {[side]:{color:0xbcd4d2,tile:19}};
  }
  return null;
}

// Balcony fittings share a single breakable window panel. The awning
// folds are opaque, with a colored underside visible from the street.
function balcony(b,p,x,y,z,box){
  const hotel=p.group==='hotel',slot=Math.round(p.x/3)+p.level*2;
  const color=hotel?'#005354':'#762815';
  for(const end of [-1,1]){
    box(1.35*end,-.55,.67,.056,.86,.96,ink);
    box(1.35*end,-.13,.67,.074,.047,.99,nickel);
  }
  if(slot%3===0){
    for(let i=0;i<9;i++){
      const left=x-1.35+i*.3,right=left+.3;
      const shade=i%2?'#ffe7be':color;
      const at=(u,v,w)=>[u,y+v,z+w];
      const strip=[at(left,.56,1.31),at(right,.56,1.31),at(right,.96,.33),at(left,.96,.33)];
      patch(b,strip,shade,1);
      patch(b,strip.reverse(),shade,1,.54);
      const edge=i%2?.38:.34;
      patch(b,[at(left,edge,1.31),at(right,edge,1.31),at(right,.56,1.31),at(left,.56,1.31)],shade);
    }
  }else{
    const u=slot%2?.71:-.68;
    box(u,-.25,1.24,1.08,.27,.27,'#873a21',1);
    box(u,-.11,1.24,1.13,.055,.31,'#d08550');
    for(let i=0;i<7;i++){
      const a=x+u+(i-3)*.139,h=.14+.09*Math.sin(i*12+slot);
      const front=[a,y-.10,z+1.39];
      patch(b,[front,[a+.15,y+h,z+1.29],[a-.14,y+h*.6,z+1.22]],i%2?'#557527':'#224730',25);
      patch(b,[[a-.09,y-.08,z+1.39],[a,y-.25-h,z+1.54],[a+.12,y-.08,z+1.39]],'#365d1d',25);
    }
  }
}

// Jagged aggregate along an exposed slab. All vertices travel with the panel,
// and the damaged edge is part of its existing draw, never a separate body.
function fractureRim(b,p,x,y,z){
  for(const [bit,nx,nz] of [[1,1,0],[2,-1,0],[16,0,1],[32,0,-1]]){
    if(!(p.fracture&bit))continue;
    const half=(nx?p.w:p.d)/2,width=nx?p.d:p.w,h=p.h/2;
    const point=(u,v,d)=>[x+nz*u+nx*(half+d),y+v,z-nx*u+nz*(half+d)];
    let seed=(p.x*113+p.z*227+p.y*601+bit*37)|0;
    const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
    let u=-width/2,lower=point(u,-h,.009),upper=point(u,h,.009);
    for(let i=1;i<=11;i++){
      const v=width*((i===11?11:i+noise()*.56-.28)/11-.5);
      const tip=point(v,-h-(i===11?0:.025+noise()**2*.28),i===11?.009:.012+noise()*.15);
      const crest=point(v,h,i===11?.009:.012+noise()*.08);
      patch(b,[lower,tip,crest,upper],i%3?'#ac9680':'#75655b',14,1,.56);
      patch(b,[upper,crest,point(v,h,-.002),point(u,h,-.002)],'#dbc3a1',14);
      const inset=point((u+v)/2,-h-.01,-.08-noise()*.37);
      patch(b,[inset,tip,lower],'#64554d',14);
      if(i%4===2){
        const a=(u+v)/2;
        patch(b,[point(a,-h-.013,-.8),point(a+.12,-h-.013,-.16),
          point(a+.063,-h-.013,-.16)],'#3c3129');
      }
      lower=tip;upper=crest;u=v;
    }
  }
}

function thinAxis(w,h,d){
  const min=Math.min(w,h,d);
  // Slender posts need two visible sides. They are not flat trim.
  if(min>.18||w+h+d-Math.max(w,h,d)<2.5*min)return -1;
  return min===w?0:min===h?1:2;
}

function facade(b,p,x,y,z,moving){
  const box=(u,v,w,width,height,depth,color,tile=0)=>appendBox(
    b,x+u,y+v,z+w,width,height,depth,color,tile,false,
    embeddedFaces(p,u,v,w,width,height,depth),null,
    !moving&&b.trim&&p.group?thinAxis(width,height,depth):-1);
  const {kind,group}=p;
  const glass=kind==='glass',wall=kind==='wall',door=kind==='door';
  const container=kind==='prop'&&p.w>5,crate=kind==='prop'&&p.w===1.18;
  const industrial=['warehouse','terminal','customs','annex'].includes(group);
  const bay=glass&&p.details.some(detail=>detail[3]===2.94);
  const tile=glass?2:wall?(group==='lofts'||group==='bungalow'?3:1):
    container?11:crate?9:door?6:kind==='floor'||kind==='roof'?5:0;
  const face=glass?(p.color==='#263d47'?'#bcb08a':'#778992'):
    door?'#61737b':wall&&group==='terminal'?'#c2b39b':p.color;
  const finish=panelFinish(p,industrial,bay);
  appendBox(b,x,y,z,p.w,p.h,p.d,face,tile,false,moving?0:coveredFaces(p),finish);
  if(p.fracture)fractureRim(b,p,x,y,z);
  for(const [u,v,w,width,height,depth,c,role] of p.details??[]){
    // Replace flat reflection strips with the reflected skyline in the atlas.
    if(glass&&!bay&&width>2.5&&depth<=.1&&w<.12)continue;
    // Only the exterior pane uses a window swatch. Cabinet doors and
    // load-bearing trim share the same detail list but must stay opaque.
    if(role==='rearPane'||role==='sidePane'){
      const rearPane=role==='rearPane';
      const slot=Math.round((rearPane?p.x:p.z)/3)+p.level*3;
      const face=rearPane?5:u>0?0:1;
      const pane={tile:slot%5===0?17:16,color:slot%3?0xb9dade:0x8099a8,mirror:!!(slot%2)};
      appendBox(b,x+u,y+v,z+w,width,height,depth,ink,0,false,
        embeddedFaces(p,u,v,w,width,height,depth),{[face]:pane},
        !moving&&b.trim?thinAxis(width,height,depth):-1);
      continue;
    }
    const swatch=container&&width===1.6?7:
      industrial&&door&&v< -1.2?13:crate?9:0;
    if(container&&width===1.24)continue;
    box(u,v,w,width,height,depth,c,swatch);
  }
  if(kind==='solid'&&p.w===.41){
    // Solid quay edges. All trim stays in the same batch as the collider.
    const side=x<-45?1:-1;
    box(0,.347,0,.48,.052,p.d,'#87968e',5);
    for(let j=-p.d/2+1;j<p.d/2;j+=5.5){
      box(side*.206,.022,j,.11,.58,.55,rubber,15);
      box(side*.213,.17,j,.114,.11,.56,'#f0c555',13);
      box(0,.396,j,.43,.048,.62,'#e1a12b',13);
    }
  }
  if(kind==='prop'&&p.w===2&&p.h===1){
    // Each stripe and reflector belongs to its own breakable bridge segment.
    for(const side of [-1,1]){
      const tag=(u,v,w,h,color,tile,depth)=>{
        const pt=(du,dv)=>[x+u+du*w,y+v+dv*h,z+side*depth];
        const face=[pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1)];
        patch(b,side>0?face:face.reverse(),color,tile);
      };
      tag(0,-.024,.98,.195,'#fff2c6',13,.18);
      tag(-.73,.337,.145,.06,white,26,.248);
      tag(.72,.032,.095,.23,ink,0,.194);
      tag(.72,.147,.07,.047,'#ff7333',27,.2);
      tag(.72,-.051,.07,.047,white,26,.2);
    }
    box(.96,.01,0,.064,1.02,.38,ink);
  }
  if(crate){
    for(const s of [-1,1]){
      box(0,s*.49,0,1.21,.091,1.205,'#72412b',9);
      box(0,.08,s*.597,.55,.43,.012,white,7);
      box(0,-.36,s*.597,.65,.105,.012,white,13);
      box(s*.596,.08,0,.012,.43,.55,white,7);
      box(s*.4,-.49,0,.13,.18,1.24,'#303c44',15);
    }
  }
  if(kind==='prop'&&p.w===.22){
    box(0,.5*p.h-.16,.46,1.04,.08,.23,white,26);
    box(0,.8,.136,.48,.63,.053,'#e4e2d3');
    box(0,.8,.166,.42,.56,.025,'#164852');
    box(0,.61,.187,.42,.13,.022,white,13);
    box(-.034,.49*p.h,.23,.036,.18,.085,'#ffaa14');
  }
  if(door){
    box(0,1.05,.173,2.35,.13,.075,white,26);
    box(0,-1.27,.255,2.4,.18,.04,white,13);
    box(-1.1,-.28,.215,.12,.25,.09,ink);
    box(-1.1,-.25,.263,.081,.065,.01,'#40ebc4');
  }
  if(glass&&!bay){
    box(0,-1.11,.19,2.55,.12,.46,'#192b33');
    if(group==='terminal'||group==='warehouse'){
      // Deep bays and slatted canopies cast dynamic shadows where enabled.
      for(let i=0;i<3;i++)box(0,.69+i*.14,.495-i*.095,2.56,.055,.21,'#a59570');
      box(-1.08,-.47,.12,.044,1.13,.11,nickel);
      if(p.level===0)box(0,-.88,.145,2.52,.15,.058,white,13);
    }else if(p.level>0&&(group==='hotel'||group==='lofts')){
      if(p.details.some(a=>a[2]===1.12)){
        balcony(b,p,x,y,z,box);
        for(let k=-2;k<=2;k++)box(k*.61,-.54,1.19,.035,.79,.04,ink);
      }
    }
  }
  if(group==='hotel'&&kind==='floor'&&p.details.some(a=>a[2]===1.53)){
    // Cool ceramic fascias tie the balconies together.
    box(0,.055,1.815,3,.25,.05,'#074749',1);
    box(0,.18,1.845,3,.037,.03,'#ffc879');
  }
  if(kind==='roof'&&marquees[p.finish]){
    // The sign and its brackets inherit this one roof panel's exact transform.
    for(const side of [-1,1])box(side*.98,.64,1.21,.09,1.28,.13,ink);
    box(0,1.02,1.31,2.96,1.28,.19,ink);
    patch(b,[[x-1.46,y+.4,z+1.412],[x+1.46,y+.4,z+1.412],
      [x+1.46,y+1.64,z+1.412],[x-1.46,y+1.64,z+1.412]],'#ffffff',marquees[p.finish]);
    box(0,1.67,1.33,3,.06,.33,nickel);
  }
  if(kind==='roof'&&p.details.some(a=>a[1]===.55)){
    box(0,.62,.735,1.92,.44,.07,'#596b73',6);
    box(0,1.09,0,1.04,.06,1.04,'#455353',15);
  }
  if(container){
    for(const s of [-1,1]){
      box(s*3.053,0,0,.043,2.52,2.29,'#536068',15);
      box(s*3.083,0,0,.043,2.52,.052,ink);
      for(const end of [-1,1])box(s*3.1,0,end*.52,.068,2.36,.075,nickel);
    }
  }
  if(wall&&p.h===3.36&&p.d===.3){
    // Sill and recessed shadow on the rear elevation. No new render entity.
    patch(b,[[x-1.24,y-.48,z-.36],[x-1.24,y-.48,z-.15],
      [x+1.24,y-.48,z-.15],[x+1.24,y-.48,z-.36]],nickel);
    const band=(v,h,tint,r=1.16,d=.224)=>patch(b,[
      [x+r,y+v,z-d],[x-r,y+v,z-d],
      [x-r,y+v+h,z-d],[x+r,y+v+h,z-d]
    ],tint);
    band(-.58,.10,nickel,1.24,.36);
    band(.63,.054,ink);
    if(p.level===0&&industrial)band(-1.41,.22,'#0a5962',1.16,.153);
    // Interior wall baseboards, conduit and bracketed luminaires are children
    // of the actual rear panel. No floating adornments after an impact.
    box(0,-1.5,.19,3,.33,.09,'#0b1c24');
    box(0,1.18,.19,3,.064,.087,nickel);
    if(industrial){
      const center=p.details.some(a=>a[1]===1.28);
      if(center){
        box(0,.44,.208,1.49,.69,.063,white,7);
        box(0,.02,.205,1.47,.08,.057,'#ffaa37',13);
      }
      if(!center&&Math.floor(p.x/3)%2===0)return;
      box(-.92,-.18,.19,.068,2.72,.087,nickel);
      box(-.92,.25,.245,.43,.58,.146,'#3d535a',6);
      box(-.92,.35,.325,.27,.08,.027,'#ffb84d',13);
      if(!p.level&&!center)box(.96,.09,.24,.12,2.58,.12,'#bb4623',8);
    }
  }
}

// An inaccessible silhouette beyond the western quay. All shutters, glazing
// and warning lights share the atlas, and only their quay-facing side is drawn.
function depot(b,p,x,y,z){
  const wall=x+p.w/2;
  appendBox(b,x,y,z,p.w,p.h,p.d,p.color,11);
  const strip=(offset,h,w,d,color,tile=0,out=.04)=>{
    const u=wall+out;
    const pt=(s,t)=>[u,h+d*t,z+offset-w*s];
    patch(b,[pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1)],color,tile);
  };
  strip(0,.51,10.9,.51,'#686767',14);
  strip(0,7.12,10.9,.14,'#e7b65b');
  for(let lane=-1;lane<=1;lane++){
    const v=lane*7.15;
    strip(v,2.17,2.94,2.17,ink,0,.066);
    strip(v,2.08,2.72,2.08,'#8898a9',6,.082);
    strip(v,1.07,2.72,.23,'#e4bb69',13,.095);
    for(const s of [-1,1]){
      strip(v+s*1.35,2.98,1.05,.23,'#749cb1',2,.096);
      strip(v+s*2.84,1.22,.13,1.18,'#efb847',13,.102);
      strip(v+s*1.54,6.13,1.48,.61,'#f2f0e0',lane===0?17:16,.09);
      strip(v+s*3.4,3.62,.093,3.58,'#273943',0,.105);
    }
    appendBox(b,wall+.5,4.72,z+v,1.23,.18,6.35,'#254455',8);
    strip(v,4.72,1.24,.06,white,26,1.126);
    if(Math.abs(z+v-10)<4){
      strip(v+1.93*Math.sign(z-10),4.02,.44,.27,white,7,.128);
    }
  }
}

// Fixed port cranes. Lattice strips face the entire playable half-space.
// Keep solid silhouettes on the tower legs, cab, moving block and chords.
function crane(b,p,x,z){
  const paint=p.color,steel='#304654',sun='#ffb242',pale='#ffeec6';
  const arm=p.x<0?1:-1;
  const deck=p.x<0?19:16;
  const block=p.x<0?11:7;
  const box=(u,v,w,a,h,d,c,t=0)=>appendBox(b,x+arm*u,v,z+w,a,h,d,c,t,false,32);
  function web(u,v,a,h,width,c,w=1){
    const dx=(a-u)*arm,dy=h-v,k=width*.5/Math.hypot(dx,dy);
    const pt=(s,t)=>[x+arm*u+dx*s-dy*k*t,v+dy*s+dx*k*t,z+w];
    patch(b,[pt(0,-1),pt(1,-1),pt(1,1),pt(0,1)],c);
  }
  // Splayed gantry at the base, with markings inside the portal.
  for(const side of [-1,1]){
    box(side*3,.79,0,1.28,1.58,2.62,steel);
    box(side*3,1.44,1.32,1.26,.75,.08,sun,13);
    for(const depth of [-.87,.87])web(side*3,1.5,side*1.14,7.9,.64,paint,depth);
    box(side*1.14,(deck+7.6)/2,0,.38,deck-7.6,1.8,paint);
    web(side*1.14,deck,-.5,deck+6,.31,paint);
  }
  for(let i=0;i<5;i++){
    const h=(deck-8)/5,u=i%2?-1.13:1.13;
    web(u,8+i*h,-u,8+(i+1)*h,.22,sun);
  }
  box(0,7.86,0,4.44,.66,2.3,steel);
  box(0,deck-.6,0,5.8,.81,2.9,steel);
  box(-.5,deck+6,0,.66,.52,.75,steel);
  box(-.5,deck+6.41,0,.33,.33,.45,'#ff6438',27);
  for(const end of [-9,7,15])web(-.5,deck+6,end,deck+1.48,.13,steel,.41);
  for(const y of [deck,deck+1.48])box(3,y,0,24.32,.28,1.45,paint);
  for(let i=0;i<12;i++){
    const h=i%2?1.48:0;
    web(-9+i*2,deck+h,-7+i*2,deck+1.48-h,.2,sun,.66);
  }
  box(-6.96,deck-1.13,0,4.1,2.16,2.28,steel,6);
  box(-6.96,deck-.42,1.18,4,.48,.09,sun,13);
  box(2.04,deck-.94,.97,2.43,2.12,1.89,pale);
  box(2.04,deck-.85,1.95,2.14,1.27,.1,'#5a9bad',2);
  box(2.04,deck-.85,2.014,.14,1.38,.1,steel);
  box(2.04,deck+.15,.77,2.77,.22,2.54,paint);
  box(2.04,deck-1.83,2.02,1.81,.15,.13,white,26);
  box(10,deck-.34,0,2.38,.7,1.63,steel);
  for(const side of [-1,1]){
    web(10+side*.88,deck-.58,10+side*.63,block,.092,ink,.36);
    box(10+side*.91,block-.31,0,.28,1.19,1.46,steel);
  }
  box(10,block,0,2.98,.74,1.22,sun,13);
}

// Distant port traffic uses only the two ends, roof and inward broadside.
function outerQuay(b,p,x,y,z){
  const back=z<0?32:16,mask=8|back;
  const face=-Math.sign(z);
  if(p.finish==='stack'){
    appendBox(b,x,y,z,p.w,p.h,p.d,p.color,11,false,mask);
    const broadside=63^(face>0?16:32);
    for(const s of [-1,1]){
      appendBox(b,x+s*3.62,y,z+1.37*face,.22,2.6,.08,ink,0,false,broadside);
      appendBox(b,x,y+s*1.21,z+1.37*face,7.44,.14,.085,'#425562',0,false,broadside);
    }
    appendBox(b,x-1.4,y+.38,z+face*1.38,2.14,.81,.08,white,7,false,broadside);
    return;
  }
  if(p.finish==='pier'){
    appendBox(b,x,y,z,p.w,p.h,p.d,p.color,14,false,mask);
    appendBox(b,x,.69,z,.48,.06,30,nickel,0,false,mask);
    for(let i=-12;i<=12;i+=6){
      appendBox(b,x,.65,z+i,.54,.68,.55,ink,0,false,mask);
      appendBox(b,x,1,z+i,.54,.12,.55,'#ffa83a',26,false,mask);
    }
    return;
  }
  appendBox(b,x,y,z,p.w,p.h,p.d,p.color,6,false,mask);
  appendBox(b,x,2.71,z,13.4,.43,1.14,'#ffb03c',13,false,mask);
  for(const s of [-1,1]){
    appendBox(b,x+s*6,2,z,1.63,4,1.86,'#7a8079',14,false,mask);
    appendBox(b,x+s*6,4.16,z,.58,.34,.58,'#ff5732',27,false,mask);
  }
}

function appendPart(b,p,origin){
  const x=p.x-(origin?.x??0),y=p.y-(origin?.y??0),z=p.z-(origin?.z??0);
  if(p.finish==='skyline'){
    const style=p.level,h=p.h,roof=y+h*.5;
    // A roof cap and three walls. The rear face points away from every
    // playable viewpoint, even in flight. Keep roofs free of window UVs.
    const back=Math.abs(p.x)>Math.abs(p.z)?(p.x>0?1:2):(p.z>0?16:32);
    const trim={tile:0,color:0x556773};
    appendBox(b,x,y,z,p.w,h,p.d,p.color,style?28+style:10,false,8|back,{2:trim});
    if(style===1||style===3){
      appendBox(b,x,roof+.85,z,5,1.7,5,'#556773',6,false,8|back);
      if(style===3)appendBox(b,x-.9,roof+3,z,1.08,2.6,1.08,'#556773',0,false,8|back);
    }else{
      appendBox(b,x,roof+.25,z,7.15,.5,7.15,'#485562',0,false,8|back);
    }
    return;
  }
  if(p.finish==='stack'||p.finish==='pier'||p.finish==='lock')return outerQuay(b,p,x,y,z);
  if(p.finish==='crane')return crane(b,p,x,z);
  if(p.finish==='depot')return depot(b,p,x,y,z);
  if(p.kind==='cargo')return cargoBox(b,x,y,z,p.color);
  if(p.kind==='tyre'){
    wheel(b,x,y,z,.46,.27,rubber);
    // Keep the outer alloy with the released tyre, including after a roll.
    rim(b,x,y,z-.934*p.side,p.side,p.model,p.color);
    wheel(b,x,y,z-.14*p.side,.17,.035,ink,-p.side);
    return;
  }
  if(p.kind==='rubble'){
    const a=Math.sin(p.turn),c=Math.cos(p.turn);
    const at=(u,v,h)=>[x+c*u*p.w-a*v*p.d,y+h*p.h,z+a*u*p.w+c*v*p.d];
    const ring=[at(-.58,-.4,0),at(-.4,.5,0),at(.56,.38,0),at(.4,-.55,0)];
    const cap=[at(-.39,-.29,.6),at(-.36,.33,.91),at(.45,.27,.38),at(.26,-.41,.24)];
    // Use the existing random turn for variation without advancing the
    // simulation PRNG. Saw-tooth fractures and long splinters share this batch.
    const shard=p.surface==='glass'||p.turn<1.8;
    if(shard){
      ring.splice(1,1);
      cap.splice(1,1);
      cap[0]=at(-.49,-.32,.27);
      cap[1]=at(.41,.33,p.surface==='glass'?1.38:.92);
      cap[2]=at(.21,-.37,.08);
    }
    const top=p.surface==='glass'?2:p.surface==='slab'?5:p.surface==='steel'?6:1;
    const side=shard?top:14;
    patch(b,ring.slice().reverse(),'#363331',0,.67);
    if(shard)patch(b,cap,p.color,top);
    else{
      const crest=at(.08,-.07,.77+.34*Math.sin(p.turn*5));
      for(let j=0;j<4;j++)patch(b,[cap[j],cap[(j+1)%4],crest],p.color,top,j%2?.88:1);
    }
    for(let j=0;j<ring.length;j++){
      const k=(j+1)%ring.length;
      patch(b,[ring[j],ring[k],cap[k],cap[j]],shard?p.color:'#eadbc6',side,.97,shard?.82:.49);
    }
    return;
  }
  if(p.kind==='decor'&&p.h<=.22)return ground(b,p,x,y,z);
  if(p.kind==='car'){
    vehicle(b,p,x,y,z,!!origin);
  }else if(p.kind==='tree')canopy(b,p,x,y,z,!!origin);
  else facade(b,p,x,y,z,!!origin);
}

function bindRubble(node,mesh,vertices,normalData,spans){
  const positions=new Float32Array(vertices),offsets=new Float32Array(positions.length/3);
  for(const {start,end,y} of spans)for(let i=start;i<end;i+=3)offsets[i/3]=vertices[i+1]-y;
  // Capture the unrotated batch lazily, once, on its first pulse. Always
  // transform from that pose so repeated hits cannot deform the surface.
  const restNormals=new Float32Array(normalData);
  let rest,normals;
  node.moveRubble=()=>{
    let dirty=false,rotated=false;
    for(const span of spans){
      const p=span.piece;
      const lift=p.lifted?Math.max(0,p.y-p.targetY):0;
      const angle=Math.min(1.35,lift*1.55)*Math.cos(p.turn*3);
      const dy=p.y-span.y;
      if(!dy&&angle===span.angle)continue;
      if(angle!==span.angle){
        if(!rest){
          rest=positions.slice();
          normals=restNormals.slice();
        }
        const c=Math.cos(angle),s=Math.sin(angle);
        for(let i=span.start;i<span.end;i+=3){
          const x=rest[i]-p.x,z=rest[i+2]-p.z;
          positions[i]=angle?p.x+c*x-s*z:rest[i];
          positions[i+2]=angle?p.z+s*x+c*z:rest[i+2];
          normals[i]=c*restNormals[i]-s*restNormals[i+2];
          normals[i+2]=s*restNormals[i]+c*restNormals[i+2];
        }
        span.angle=angle;
        rotated=true;
      }
      for(let i=span.start+1;i<span.end;i+=3)positions[i]=p.y+offsets[(i-1)/3];
      span.y=p.y;
      dirty=true;
    }
    if(!dirty)return;
    mesh.setPositions(positions);
    if(rotated)mesh.setNormals(normals);
    mesh.update();
  };
}

export function createGeometry(app,parts) {
  const material=new pc.StandardMaterial();
  material.diffuseVertexColor=true;
  material.diffuseMap=dockAtlas(app.graphicsDevice);
  material.glossVertexColor=true;
  material.glossVertexColorChannel='a';
  material.gloss=1;
  material.update();
  const cells=new Map();
  const dirty=new Set();
  for(const p of parts) {
    // Static skyline pieces share larger bins along the perimeter. Avoid
    // splitting batches by setback or mixing them with the playable cells.
    const distant=p.finish==='outlet'||p.finish==='skyline'||
      p.finish==='stack'||p.finish==='lock'||p.finish==='pier';
    const key=distant?['far',Math.floor(p.x/36),Math.floor(p.z/36)].join('/'):
      [Math.floor(p.x/18),Math.floor(p.z/18),p.kind==='decor'].join('/');
    if(!cells.has(key)) cells.set(key,{parts:[],entity:null});
    p.cell=cells.get(key);
    p.cell.parts.push(p);
    dirty.add(p.cell);
  }
  const detailed=[];
  for(const cell of cells.values()){
    if(!cell.parts.some(p=>p.group||p.kind==='tree'))continue;
    const p=cell.parts[0];
    cell.x=Math.floor(p.x/18)*18+9;
    cell.z=Math.floor(p.z/18)*18+9;
    detailed.push(cell);
  }
  let pools=null;
  let liveBatches=0;
  function batch(pieces,origin){
      const b={positions:[],normals:[],colors:[],indices:[],uv:[]};
      if(!origin&&pieces[0]?.cell)b.trim=[];
      // Persistent rubble may lose its floor later. Store immutable vertex
      // ranges only for those batches. No need to regenerate their topology.
      const spans=pieces[0]?.kind==='rubble'?[]:null;
      for(const p of pieces) {
        if(p.dead&&!origin)continue;
        const start=b.positions.length;
        appendPart(b,p,origin);
        if(spans)spans.push({piece:p,start,end:b.positions.length,y:p.y,angle:0});
      }
      if(!b.indices.length)return null;
      const coarse=b.indices.length;
      if(b.trim)for(const index of b.trim)b.indices.push(index);
      const mesh=new pc.Mesh(app.graphicsDevice);
      mesh.setPositions(b.positions);
      mesh.setNormals(b.normals);
      mesh.setUvs(0,b.uv);
      mesh.setColors32(new Uint8Array(b.colors));
      mesh.setIndices(b.indices);
      mesh.update();
      const node=new pc.Entity(origin?'Section':'Block');
      if(b.trim?.length){
        const p=mesh.primitive[0];
        node.trimRange={p,coarse,full:p.count,leafTriangles:b.leafTriangles??0};
      }
      if(spans)bindRubble(node,mesh,b.positions,b.normals,spans);
      node.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,material,node)]});
      app.root.addChild(node);
      liveBatches++;
      node.once('destroy',()=>liveBatches--);
      return node;
  }
  // Retain at most one pristine batch per cell. Only damaged cells incur the
  // extra memory cost. Reset can reactivate the original GPU mesh in place.
  function flush(){
    for(const cell of dirty){
      if(cell.entity!==cell.original)cell.entity?.destroy();
      const pristine=!cell.parts.some(p=>p.dead||p.fracture);
      if(cell.original)cell.original.enabled=pristine;
      if(pristine){
        cell.original??=batch(cell.parts);
        cell.entity=cell.original;
      }else cell.entity=batch(cell.parts);
    }
    if(dirty.size)pools?.refresh();
    dirty.clear();
  }
  flush();
  // One index buffer per batch. Switch only the submitted range.
  // A conservative distance to the cell and a dead band avoid toggling
  // while walking at its edge. Zoom and high profiles keep more detail.
  function detail(eye,profile,fov,stats){
    const distance=profile==='low'?24:profile==='medium'?38:Infinity;
    const radius=distance*Math.max(1,70/fov);
    let trimmed=0,changed=false;
    for(const cell of detailed){
      const range=cell.entity?.trimRange;
      if(!range)continue;
      const dx=Math.max(0,Math.abs(eye.x-cell.x)-11);
      const dz=Math.max(0,Math.abs(eye.z-cell.z)-11);
      const threshold=radius+(range.p.count===range.full?2:0);
      const far=dx*dx+dz*dz>threshold*threshold;
      const next=far?range.coarse:range.full;
      if(range.p.count!==next){
        range.p.count=next;
        changed=true;
      }
      trimmed+=(range.full-next)/3;
    }
    stats.trimmedTriangles=trimmed;
    return changed;
  }
  function lighting(dusk){
    if(dusk)pools??=lightPools(app,parts);
    pools?.show(dusk);
    material.emissiveMap=dusk?eveningAtlas(app.graphicsDevice):null;
    const level=dusk?1.32:0;
    material.emissive=new pc.Color(level,level,level);
    material.update();
  }
  return {dirty,flush,batch,lighting,detail,batchCount:()=>liveBatches,destroy(){
    for(const cell of cells.values()){
      if(cell.entity!==cell.original)cell.entity?.destroy();
      cell.original?.destroy();
    }
    pools?.destroy();
    material.destroy();
  }};
}
