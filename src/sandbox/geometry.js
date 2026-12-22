import * as pc from 'playcanvas';

const cubeFaces=[
  [0,1,2,1],[0,2,1,-1],[1,2,0,1],[1,0,2,-1],[2,0,1,1],[2,1,0,-1]
];
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];

// One vertex-coloured mesh per spatial cell. Details share their parent's lifetime.
function appendBox(buffer,x,y,z,w,h,d,color) {
  const center=[x,y,z],half=[w/2,h/2,d/2];
  const hex=parseInt(color.slice(1),16);
  for(const [axis,u,v,sign] of cubeFaces) {
    const normal=[0,0,0];
    normal[axis]=sign;
    const base=buffer.positions.length/3;
    for(const [a,b] of corners) {
      const p=center.slice();
      p[axis]+=half[axis]*sign;
      p[u]+=half[u]*a;
      p[v]+=half[v]*b;
      buffer.positions.push(...p);
      buffer.normals.push(...normal);
      const shade=axis===1?(sign>0?1:.62):p[1]<y?.82:1;
      buffer.colors.push((hex>>16)*shade,((hex>>8)&255)*shade,(hex&255)*shade,255);
    }
    buffer.indices.push(base,base+1,base+2,base,base+2,base+3);
  }
}

// Axles along Z. Shared rings keep the additional vehicle vertex count bounded.
function appendWheel(b,x,y,z,w,h,d,color){
  const hex=parseInt(color.slice(1),16),n=10,base=b.positions.length/3;
  for(let i=0;i<n;i++){
    const angle=i*Math.PI*2/n,u=Math.cos(angle),v=Math.sin(angle);
    for(const sign of [-1,1]){
      b.positions.push(x+u*w/2,y+v*h/2,z+sign*d/2);
      b.normals.push(u*.6,v*.6,sign*.8);
      b.colors.push(hex>>16,(hex>>8)&255,hex&255,255);
    }
    const j=base+i*2,k=base+((i+1)%n)*2;
    b.indices.push(j,k,k+1,j,k+1,j+1);
    if(i>0&&i<n-1)b.indices.push(base,k,j,base+1,j+1,k+1);
  }
}

export function createGeometry(app,parts) {
  const material=new pc.StandardMaterial();
  material.diffuseVertexColor=true;
  material.gloss=.19;
  material.update();
  const cells=new Map();
  const dirty=new Set();
  for(const p of parts) {
    const key=[Math.floor(p.x/18),Math.floor(p.z/18),p.kind==='decor'].join('/');
    if(!cells.has(key)) cells.set(key,{parts:[],entity:null});
    p.cell=cells.get(key);
    p.cell.parts.push(p);
    dirty.add(p.cell);
  }
  function batch(pieces,origin){
      const b={positions:[],normals:[],colors:[],indices:[]};
      for(const p of pieces) {
        if(p.dead&&!origin)continue;
        const px=p.x-(origin?.x??0),py=p.y-(origin?.y??0),pz=p.z-(origin?.z??0);
        appendBox(b,px,py,pz,p.w,p.h,p.d,p.color);
        for(const [x,y,z,w,h,d,c,type] of p.details??[])
          (type==='wheel'?appendWheel:appendBox)(b,px+x,py+y,pz+z,w,h,d,c);
      }
      if(!b.indices.length) return null;
      const mesh=new pc.Mesh(app.graphicsDevice);
      mesh.setPositions(b.positions);
      mesh.setNormals(b.normals);
      mesh.setColors32(new Uint8Array(b.colors));
      mesh.setIndices(b.indices);
      mesh.update();
      const node=new pc.Entity(origin?'Section':'Block');
      node.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,material,node)]});
      app.root.addChild(node);
      return node;
  }
  function flush(){
    for(const cell of dirty){
      cell.entity?.destroy();
      cell.entity=null;
      cell.entity=batch(cell.parts);
    }
    dirty.clear();
  }
  flush();
  return {dirty,flush,batch,destroy(){
    for(const cell of cells.values()) cell.entity?.destroy();
    material.destroy();
  }};
}

export function primitives(app) {
  const palette=new Map();
  function spawn(type,color,x,y,z,w,h,d) {
    if(!palette.has(color)){
      const material=new pc.StandardMaterial();
      material.diffuse=new pc.Color().fromString(color);
      material.gloss=.18;
      material.update();
      palette.set(color,material);
    }
    const e=new pc.Entity(type);
    e.addComponent('render',{type,material:palette.get(color)});
    e.setLocalScale(w,h,d);
    e.setPosition(x,y,z);
    app.root.addChild(e);
    return e;
  }
  return {spawn,destroy(){for(const m of palette.values())m.destroy();}};
}
