import * as pc from 'playcanvas';

// Original dock surfaces, generated once per WebGL device. Packed in one sampler
// so glass, road paint and masonry can coexist in a single destructible batch.
// Shared window coordinates prevent daylight frames and evening lights from
// drifting apart. Four 128px blocks occupy the previous skyline swatch.
function skylineWindows(draw){
  for(let style=0;style<4;style++){
    const cols=[4,6,3,5][style],rows=[7,10,5,9][style];
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const step=116/cols,row=112/rows;
      const x=128*(style%2)+6+i*step,y=128*(style>>1)+9+j*row;
      const gap=style===1?1:style===2?6:4;
      draw(x+gap*.5,y,step-gap,row*(style===1?.86:.63),style,
        (i*17+j*13+i*j*5+style*3)%11);
    }
  }
}
const atlases=new WeakMap();
export function dockAtlas(device){
  if(atlases.has(device))return atlases.get(device);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  let seed=25;
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  function tile(i,base,paint){
    c.save();
    c.translate(i%4*256,Math.floor(i/4)*256);
    c.beginPath();c.rect(0,0,256,256);c.clip();
    rect(0,0,256,256,base);
    paint();
    c.restore();
  }
  function gradient(top,bottom){
    const g=c.createLinearGradient(0,0,0,256);
    g.addColorStop(0,top);g.addColorStop(1,bottom);
    rect(0,0,256,256,g);
  }
  function streaks(n,length){
    for(let i=0;i<n;i++)rect(roll()*256,0,1+roll()*4,roll()*length,'#2c1d1511');
  }
  rect(0,0,1024,1024,'white');
  tile(1,'#edeae6',()=>{
    gradient('#a69b8e','#f9f8ee');streaks(70,54);
    for(const x of [15,241])for(const y of [20,236]){
      rect(x,y,3,4,'#fff');rect(x,y,3,3,'#948c83');
    }
    rect(3,0,2,256,'#807569');
    rect(5,0,1,256,'#fff');
    rect(0,250,256,2,'#948576');
    // The UV inset crops six pixels. Keep seams and rain marks inside it.
    for(const x of [9,243]){
      rect(x,0,3,256,'#4e493f5c');
      rect(x+3,0,2,256,'#fff6e3b0');
    }
    const dust=c.createLinearGradient(0,206,0,250);
    dust.addColorStop(0,'#55402900');dust.addColorStop(1,'#57493373');
    rect(0,206,256,44,dust);
    for(let i=0;i<36;i++)rect(11+(i*71)%230,247-(i*17)%23,2+i%5,29,'#63443215');
  });
  tile(2,'#438699',()=>{
    gradient('#bde8ed','#417390');
    for(let i=0;i<13;i++){
      const y=115-roll()*54;
      rect(i*22,y,22,177,'#173c53b0');
      rect(i*22+3,y-4,9,5,'#26475a80');
      if(i%3===1)rect(i*22+6,y+15,5,6,'#ffe4ab');
    }
    rect(0,144,256,110,'#031e32bb');
    c.save();c.transform(1,0,-.36,1,0,0);
    for(const x of [72,80,211])rect(x,0,x===80?26:4,256,'#c8f5ff32');
    c.restore();
    for(const y of [12,74,238]){
      rect(0,y,256,6,'#0e2028');
      rect(0,y,256,1,'#ffffffac');
    }
    for(const x of [5,244])rect(x,0,7,256,'#142632');
  });
  tile(3,'#877164',()=>{
    for(let y=0;y<256;y+=16)for(let x=y%32?-24:0;x<256;x+=48){
      c.globalAlpha=.62+.38*roll();
      rect(x,y,46,14,'#ffdfba');rect(x,y,46,1,'white');
    }
  });
  tile(4,'#afb4bc',()=>{
    // Worn wheel paths and weathered joints at the two gutter edges.
    const wear=c.createLinearGradient(0,0,256,0);
    for(const [u,tint] of [[0,'#292e36a6'],[.07,'#433e340a'],[.25,'#8091a215'],
      [.5,'#f4dcb726'],[.75,'#8497a011'],[.93,'#4139360a'],[1,'#333538ae']])
      wear.addColorStop(u,tint);
    rect(0,0,256,256,wear);
    for(const x of [36,77,168,209]){
      for(let i=0;i<16;i++)rect(x+roll()*14,0,3,256,'#07080b0a');
    }
    for(let i=0;i<10;i++){
      let x=256*roll(),y=220*roll();
      c.beginPath();c.moveTo(x,y);
      for(let j=0;j<18;j++)c.lineTo(x+=roll()*4-1,y+=roll()*4);
      c.lineWidth=1.8;c.strokeStyle='#e6d9bb40';c.stroke();
      c.lineWidth=.94;c.strokeStyle='#23242699';c.stroke();
    }
  });
  tile(5,'#68625d',()=>{
    // Preserve the atlas random stream. Each slab has four beveled pavers.
    for(let x=0;x<256;x+=64)for(let y=0;y<256;y+=64){
      const light=.76+roll()*.24;
      for(let i=0;i<2;i++)for(let j=0;j<2;j++){
        const u=x+32*i,v=y+32*j;
        c.globalAlpha=light;
        rect(u,v,30.7,30.7,(i+j)%2?'#d5d6d2':'#e5e4dc');
        rect(u,v,30,1,'#fffdf6');
        rect(u,v,1,30,'#f8f5ec');
        rect(u+29,v+1,1,29,'#b1ada5');
      }
    }
  });
  tile(6,'#637079',()=>{
    for(let y=0;y<256;y+=10){
      rect(0,y,256,8,'#bbc4c5');rect(0,y,256,2,'#fff');
    }
    streaks(34,46);
  });
  tile(7,'#dfdbc9',()=>{
    streaks(110,65);
    for(let x=5;x<256;x+=23)rect(x,0,2,256,'#574d4422');
    rect(23,55,211,85,'#042c38');
    c.font='900 italic 43px sans-serif';c.fillStyle='#ffedcb';c.fillText('LORA',30,112);
    c.fillStyle='#ff9b31';c.fillText('25',167,112);
    for(let x=23;x<232;x+=12)rect(x,145,7,8,'#e65219');
  });
  tile(8,'white',()=>{
    gradient('#fff','#9aabba');
    rect(0,20,128,12,'#ffffffb0');rect(0,210,128,4,'#20263438');
    // Separate automotive glass from the building atlas. Horizon, seats,
    // dashboard and glazing reflections are opaque, cheap at mobile scales.
    const sky=c.createLinearGradient(0,0,0,256);
    for(const [h,v] of [[0,'#b7dff5'],[.29,'#608eac'],[.55,'#304d60'],[1,'#081a28']])
      sky.addColorStop(h,v);
    rect(128,0,128,256,sky);
    for(let i=0;i<13;i++){
      const top=98+Math.sin(i*13)*26;
      rect(128+i*10,top,11,128,'#21354650');
    }
    for(const left of [144,199]){
      rect(left+6,104,20,66,'#0c1f2eab');
      rect(left,165,36,74,'#071522bd');
      rect(left+8,105,16,5,'#aacad14a');
    }
    c.save();
    c.beginPath();c.rect(128,0,128,256);c.clip();
    c.transform(1,0,-.28,1,0,0);
    for(const x of [173,188,268])rect(x,0,x===188?13:3,256,'#a9e2f344');
    c.restore();
    rect(128,226,128,30,'#0c1929');
    rect(128,0,128,14,'#0c1929');
  });
  tile(9,'#714629',()=>{
    for(let y=0;y<256;y+=42)rect(0,y,256,39,'#faf0d9');
    for(let i=0;i<240;i++)rect(roll()*255,roll()*256,roll()*96,1,'#87452645');
  });
  tile(10,'#ced6db',()=>{
    // Preserve the deterministic stream used by the rest of the atlas.
    for(let i=0;i<50;i++)roll();
    rect(128,0,128,128,'#547383');
    rect(0,128,128,128,'#f0e7d1');
    rect(128,128,128,128,'#768f98');
    skylineWindows((x,y,w,h,style,k)=>{
      rect(x,y,w,h+1,'#fbf7e7');
      rect(x,y,w,h,k===1?'#ebd8a9':k<5?'#506779':'#33495d');
      rect(x,y,w,2,'#253744');
      if(style===2)rect(x+w*.5,y,2,h,'#a2a295');
      if(style===3)rect(x-3,y,2,h+6,'#ced6dc');
    });
  });
  tile(11,'white',()=>{
    for(let x=0;x<256;x+=18){
      rect(x,0,6,256,'#aeabb5');rect(x,0,2,256,'#716960');
    }
    streaks(42,104);
  });
  // The old water slot now holds four edging stones for the road mesh.
  tile(12,'#636461',()=>{
    for(let i=0;i<4;i++){
      const x=7+i*60.5;
      rect(x+1,34,59,185,['#edede4','#c8c9c1','#f5eee1','#dad5cb'][i]);
      rect(x+1,34,59,14,'#fffdf4');
      rect(x+1,198,59,21,'#989586');
      rect(x+1,34,1,169,'#ffffff');
      rect(x+57,34,3,169,'#aeaba1');
    }
  });
  // Preserve the seeded pattern of the remaining tiles after separating water.
  for(let i=0;i<600*4;i++)roll();
  tile(13,'#ffc33a',()=>{
    c.transform(1,0,-.6,1,0,0);
    for(let x=0;x<440;x+=56)rect(x,0,28,256,'#161f24');
  });
  tile(14,'#67615e',()=>{
    for(let i=0;i<700;i++)rect(roll()*256,roll()*256,roll()*32,roll()*10,roll()<.6?'#28232166':'#04151a66');
  });
  tile(15,'#dad4c3',()=>{
    for(let x=10;x<256;x+=29){
      rect(x,0,4,256,'#8d8780');rect(x,0,2,256,'#fff');
    }
  });
  // Split the old white cell into four 128 px finishes. Untextured parts
  // read the white corner patch. Keep the same sampler and texture dimensions.
  function finish(index,paint){
    c.save();
    c.translate(index%2*128,Math.floor(index/2)*128);
    c.scale(.5,.5);
    c.beginPath();c.rect(0,0,256,256);c.clip();
    paint();
    c.restore();
  }
  for(const warm of [0,1])finish(warm,()=>{
    gradient(warm?'#ffeacf':'#b5e4fc',warm?'#bf8052':'#327a91');
    // Recess, reflected buildings and the lit row behind the transom.
    for(let i=0;i<9;i++){
      const h=[89,112,137,95,103,148,122,93,119][i];
      rect(32*i,h,31,256,warm?'#52342786':'#19364e9c');
      for(let y=h+7;y<199;y+=13)
        for(let x=5;x<27;x+=9)rect(32*i+x,y,5,6,(i+y+x)%7?'#ffffff48':'#ffdc90aa');
    }
    rect(0,171,256,85,warm?'#301f29b0':'#102e43c4');
    rect(0,180,256,2,'#a6d4d891');
    // Drawn behind the reflections, within the actual cropped window UVs.
    if(warm){
      for(const x of [25,191]){
        for(let i=0;i<6;i++){
          rect(x+7*i,26,7,203,i%2?'#ffe5b39e':'#91553588');
          rect(x+7*i,26,2,203,'#61342c52');
        }
      }
      rect(74,163,110,9,'#251b23a9');
      for(const x of [81,170])rect(x,172,6,53,'#201728aa');
    }else{
      for(let y=30;y<84;y+=10){
        rect(24,y,208,4,'#0b294a68');
        rect(24,y+4,208,2,'#ddf7ff99');
      }
      for(const x of [48,199])rect(x,28,2,59,'#162a38a8');
    }
    for(const y of [27,219])rect(24,y,208,10,'#11283993');
    for(const x of [22,106,194]){
      rect(x,59,51,5,warm?'#fff7c9':'#effffe');
      rect(x,64,51,4,'#fff9dc65');
    }
    c.save();c.transform(1,0,-.43,1,0,0);
    for(const [x,w] of [[79,8],[95,39],[256,22],[283,5]])rect(x,0,w,256,'#f0ffff31');
    c.restore();
    for(const x of [8,241])rect(x,0,7,256,'#1f313d');
    for(const y of [8,240])rect(0,y,256,8,'#162f39');
  });
  finish(2,()=>{
    // Suspended ceiling, perforated grilles and recessed work lights.
    rect(0,0,256,256,'#5d6869');
    for(let x=4;x<256;x+=63)for(let y=4;y<256;y+=63){
      rect(x,y,60,60,'#c9ccbf');rect(x,y,60,3,'#f1eee3');
    }
    for(let y=13;y<62;y+=5)rect(14,y,40,2,'#384646');
    rect(71,81,116,34,'#7b847f');
    for(const y of [87,99])rect(78,y,102,9,'#fffffa');
  });
  finish(3,()=>{
    // Inside face of a service bay. The panel and all markings break together.
    gradient('#a6acaa','#efe2c4');
    rect(0,148,256,108,'#43656b');
    rect(0,141,256,6,'#ed9f45');
    for(let x=15;x<245;x+=38)rect(x,0,2,256,'#22323937');

    for(let y=181;y<225;y+=7)rect(137,y,79,4,'#152b34');
    rect(0,235,256,21,'#23343c');
  });
  // Two 128 px finishes share the left half of cell 14. Paint after
  // the old atlas sequence to preserve the seeded sky and facade details.
  function fractureSwatch(offset,paint){
    c.save();
    c.translate(512,768+offset);
    c.beginPath();c.rect(0,0,128,128);c.clip();
    paint();
    c.restore();
  }
  let grain=112;
  const fleck=()=>((grain=Math.imul(grain,1664525)+1013904223>>>0)/4294967296);
  fractureSwatch(0,()=>{
    rect(0,0,128,128,'#c7b8a7');
    // Rough aggregate with an occluded edge and a lit edge.
    for(let i=0;i<320;i++){
      const x=fleck()*128,y=fleck()*128,r=.6+fleck()**3*7;
      c.fillStyle=['#837e75','#9d8c79','#e1d9c9','#bbb0a0'][i%4];
      c.beginPath();
      c.moveTo(x-r,y);c.lineTo(x-r*.4,y-r*.7);c.lineTo(x+r,y-r*.4);
      c.lineTo(x+r*.54,y+r*.73);c.lineTo(x-r*.55,y+r*.5);c.fill();
      rect(x-r*.38,y-r*.6,r,.8,'#fffcee98');
      rect(x-r*.5,y+r*.58,r,.8,'#483c3266');
    }
  });
  fractureSwatch(128,()=>{
    const fade=c.createLinearGradient(0,0,10,124);
    for(const [v,tint] of [[0,'#b7bfbd'],[.36,'#999da0'],[.78,'#595456'],[1,'#29272b']])fade.addColorStop(v,tint);
    rect(0,0,128,128,fade);
    for(let i=0;i<64;i++){
      const x=fleck()*128,y=fleck()*128;
      c.save();c.translate(x,y);c.rotate(-.53+fleck()*.48);
      const w=fleck()*24;
      rect(0,0,w,1.55,'#131f27a6');
      rect(2,1.55,w*.65,.77,'#ffedcfab');
      c.restore();
    }
  });
  // Half of the broken concrete tile holds opaque clusters of leaves.
  // Use an independent seed to keep every other material reproducible.
  c.save();
  c.translate(640,768);
  c.beginPath();c.rect(0,0,128,256);c.clip();
  rect(0,0,128,256,'#7c936b');
  let leaves=41;
  const jitter=()=>((leaves=Math.imul(leaves,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<950;i++){
    const x=jitter()*128,y=jitter()*256;
    const tint=['#7b9459','#a6b780','#d9dfab','#fdffdb','#edf6d6'][i%5];
    c.fillStyle=tint;
    c.beginPath();
    c.ellipse(x,y,4+jitter()*6,2+jitter()*4,jitter()*Math.PI,0,2*Math.PI);
    c.fill();
  }
  c.restore();
  // The right half of the ribbed metal tile holds four district marquees.
  for(const [i,label] of ['PUERTO','PATIO','HOTEL','LOFTS'].entries()){
    c.save();
    c.translate(896,768+64*i);
    rect(0,0,128,64,'#051922');
    rect(7,9,114,3,i%2?'#5cd5ca':'#ffaa35');
    rect(7,52,114,2,'#60848d');
    c.font='900 28px sans-serif';
    c.textAlign='center';
    c.fillStyle='#fff1c6';
    c.fillText(label,64,43,104);
    c.restore();
  }
  const pixels=c.getImageData(0,0,1024,1024);
  for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
    const tileId=(x>>8)+(y>>8)*4;
    if(!tileId||tileId===2||tileId===8)continue;
    const noise=(roll()-.5)*(tileId===4?46:26);
    for(let k=0;k<3;k++)pixels.data[(y*1024+x)*4+k]+=noise;
  }
  c.putImageData(pixels,0,0);
  rect(0,0,12,12,'white');
  const tex=new pc.Texture(device,{name:'Dock surfaces',width:1024,height:1024,
    format:pc.PIXELFORMAT_SRGBA8,mipmaps:true,anisotropy:2,flipY:false});
  tex.setSource(canvas);
  atlases.set(device,tex);
  return tex;
}

// Half-size emission atlas. Lights live in UV space so every pane, marquee
// and ceiling light follows the panel, including while it is falling.
const lights=new WeakMap();
export function eveningAtlas(device){
  if(lights.has(device))return lights.get(device);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  const rect=(x,y,w,h,tint)=>{c.fillStyle=tint;c.fillRect(x,y,w,h);};
  rect(0,0,512,512,'black');
  for(const x of [0,64]){
    const tint=x?'#ffb35d':'#8cbdcf';
    for(const a of [7,27,48]){
      rect(x+a,14,11,2,tint);
      rect(x+a,16,11,7,x?'#824829':'#2b4654');
    }
    for(let i=0;i<8;i++)for(let j=0;j<5;j++){
      if((i*17+j*3+x)%7>2)continue;
      rect(x+2+i*8,24+j*4,3,1.8,x?'#ff9144':'#f7c784');
    }
  }
  for(const y of [86,89])rect(19,y,26,2,'#ffdda3');
  rect(64,99,64,2,'#f78c32');
  for(const [i,label] of ['PUERTO','PATIO','HOTEL','LOFTS'].entries()){
    rect(452,388+i*32,56,2,i%2?'#77efff':'#ffaf36');
    c.font='900 14px sans-serif';
    c.textAlign='center';
    c.fillStyle='#ffdfaa';
    c.fillText(label,480,405.5+i*32,52);
  }
  skylineWindows((x,y,w,h,style,k)=>{
    if(k<4)rect(256+x/2,257+y/2,w/2,h/2-1,
      k===0?'#92ccdc':style===1?'#faa652':'#ffc979');
  });
  // Reserved slivers in the metal swatch supply front and rear lamps.
  rect(2,258,7,7,'#ffe2ab');
  rect(2,270,7,7,'#ff3512');
  const tex=new pc.Texture(device,{name:'Evening lights',width:512,height:512,
    format:pc.PIXELFORMAT_SRGBA8,mipmaps:true,flipY:false});
  tex.setSource(canvas);
  lights.set(device,tex);
  return tex;
}
