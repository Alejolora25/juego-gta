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
  function flush(){
    for(const cell of dirty){
      cell.entity?.destroy();
      cell.entity=null;
      const b={positions:[],normals:[],colors:[],indices:[]};
      for(const p of cell.parts) {
        if(p.dead) continue;
        appendBox(b,p.x,p.y,p.z,p.w,p.h,p.d,p.color);
        for(const [x,y,z,w,h,d,c] of p.details??[])
          appendBox(b,p.x+x,p.y+y,p.z+z,w,h,d,c);
      }
      if(!b.indices.length) continue;
      const mesh=new pc.Mesh(app.graphicsDevice);
      mesh.setPositions(b.positions);
      mesh.setNormals(b.normals);
      mesh.setColors32(new Uint8Array(b.colors));
      mesh.setIndices(b.indices);
      mesh.update();
      const node=new pc.Entity('Block');
      node.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,material,node)]});
      app.root.addChild(node);
      cell.entity=node;
    }
    dirty.clear();
  }
  flush();
  return {dirty,flush,destroy(){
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
