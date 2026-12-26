import * as pc from 'playcanvas';

// Dusk highlights on the level roadway. A lamp and a pair of car beams are
// floor decals. No additional light passes or shadow maps, no physics bodies.
export function lightPools(app,parts){
  const fixtures=parts.filter(p=>p.kind==='car'||p.kind==='prop'&&p.w===.22);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d');
  const fade=ctx.createRadialGradient(48,48,0,48,48,47);
  for(const [radius,opacity] of [[0,1],[.21,.77],[.68,.18],[1,0]])
    fade.addColorStop(radius,'rgba(255,255,255,'+opacity+')');
  ctx.fillStyle=fade;
  ctx.fillRect(0,0,96,96);
  const mask=new pc.Texture(app.graphicsDevice,{width:96,height:96,mipmaps:true});
  mask.setSource(canvas);
  const mat=new pc.StandardMaterial();
  mat.useLighting=false;
  mat.emissive=new pc.Color(.82,.53,.23);
  mat.opacityMap=mask;
  mat.opacityMapChannel='a';
  mat.opacity=.44;
  mat.blendType=pc.BLEND_ADDITIVEALPHA;
  mat.depthWrite=false;
  mat.cull=pc.CULLFACE_NONE;
  mat.update();
  const mesh=new pc.Mesh(app.graphicsDevice);
  mesh.clear(true,false);
  const positions=new Float32Array(fixtures.length*24);
  const uv=[],idx=[];
  for(let i=0;i<fixtures.length*2;i++){
    const j=i*4;
    idx.push(j,j+1,j+2,j,j+2,j+3);
    uv.push(0,0,1,0,1,1,0,1);
  }
  mesh.setPositions(positions);mesh.setUvs(0,uv);mesh.setIndices(idx);
  mesh.update();
  const node=new pc.Entity('Road lights');
  node.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,mat,node)],
    castShadows:false,receiveShadows:false});
  app.root.addChild(node);
  let count=0,visible=false;
  let live=-1;
  function footprint(left,right,z,start,end){
    const h=.061;
    positions.set([left,h,z-start,right,h,z-end,right,h,z+end,left,h,z+start],count++*12);
  }
  function refresh(){
    if(!visible)return;
    const remaining=fixtures.reduce((n,p,i)=>p.dead?n:n|(1<<i),0);
    if(live===remaining&&fixtures.length<32){node.enabled=!!count;return;}
    live=remaining;
    count=0;
    for(const p of fixtures){
      if(p.dead)continue;
      const {x,z}=p;
      if(p.kind==='car'){
        // Vehicles face -X. Each beam widens away from the front fascia.
        for(const side of [-1,1])footprint(x-7.1,x-1.96,z+.68*side,1.6,.36);
      }else footprint(x-2.65,x+2.65,z+.46,2.9,2.9);
    }
    node.enabled=!!count;
    if(!count)return;
    mesh.setPositions(positions);
    mesh.update();
    mesh.primitive[0].count=count*6;
  }
  return {refresh,show(on){visible=on;node.enabled=on;refresh();},
    destroy(){node.destroy();mat.destroy();mask.destroy();}};
}
