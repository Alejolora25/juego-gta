import * as pc from 'playcanvas';

// One reusable mesh per finish. Bodies stay independent and supply transforms.
// A chip is a bevelled uneven prism. Glass narrows to a triangular point.
export function chipMesh(glass){
  const bottom=glass?[[-.5,-.5,-.45],[.47,-.32,-.38],[-.17,.5,-.31]]:
    [[-.46,-.48,-.4],[.5,-.38,-.47],[.36,.44,-.32],[-.34,.5,-.48]];
  const top=glass?[[-.5,-.5,.45],[.44,-.32,.33],[-.17,.5,.22]]:
    [[-.38,-.34,.5],[.39,-.49,.31],[.22,.32,.46],[-.5,.22,.28]];
  const positions=[],normals=[],indices=[],colors=[];
  function triangle(p,q,r,shade){
    const i=positions.length/3;
    const a=q.map((x,j)=>x-p[j]),b=r.map((x,j)=>x-p[j]);
    const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const length=Math.hypot(...n);
    for(const point of [p,q,r]){
      positions.push(...point);
      normals.push(n[0]/length,n[1]/length,n[2]/length);
      colors.push(shade,shade,shade,255);
    }
    indices.push(i,i+1,i+2);
  }
  for(let i=1;i<bottom.length-1;i++){
    triangle(bottom[0],bottom[i+1],bottom[i],glass?184:115);
    triangle(top[0],top[i],top[i+1],glass?155:234);
  }
  for(let i=0;i<bottom.length;i++){
    const j=(i+1)%bottom.length;
    triangle(bottom[i],bottom[j],top[j],glass?255:129+i*26);
    triangle(bottom[i],top[j],top[i],glass?237:160+i*24);
  }
  return {positions,normals,indices,colors};
}

export function createChips(app,capacity){
  const device=app.graphicsDevice;
  const format=pc.VertexFormat.getDefaultInstancingFormat(device);
  const batches=new Map();
  const matrix=new pc.Mat4(),pos=new pc.Vec3(),rot=new pc.Quat();
  function batch(name){
    const data=chipMesh(name==='glass');
    const mesh=new pc.Mesh(device);
    mesh.setPositions(data.positions);
    mesh.setNormals(data.normals);
    mesh.setColors32(new Uint8Array(data.colors));
    mesh.setIndices(data.indices);
    mesh.update();
    const mat=new pc.StandardMaterial();
    mat.diffuseVertexColor=true;
    mat.diffuse=new pc.Color().fromString({glass:'#97d5db',stone:'#c1af98',metal:'#71808a',wood:'#be8350'}[name]);
    mat.gloss=name==='glass'?.96:name==='metal'?.73:.16;
    if(name==='glass')mat.emissive.set(.035,.095,.105);
    mat.update();
    const node=new pc.Entity('Chips '+name);
    const instance=new pc.MeshInstance(mesh,mat,node);
    const buffer=new pc.VertexBuffer(device,format,capacity,{usage:pc.BUFFER_DYNAMIC});
    instance.setInstancing(buffer);
    node.addComponent('render',{meshInstances:[instance],castShadows:false});
    node.enabled=false;
    app.root.addChild(node);
    const b={node,instance,buffer,mat,data:new Float32Array(capacity*16),n:0,dirty:false};
    batches.set(name,b);
    return b;
  }
  let uploads=0;
  function begin(){
    uploads=0;
    for(const b of batches.values()){
      b.n=0;
      b.dirty=false;
    }
  }
  function add(piece,asleep){
    const b=batches.get(piece.finish)??batch(piece.finish);
    const slot=b.n++;
    // Draw slots are dense. When an older neighbour expires or a new chip
    // arrives, re-pack even sleeping pieces whose index has changed.
    if(asleep&&piece.wasAsleep&&piece.slot===slot)return;
    piece.wasAsleep=asleep;
    piece.slot=slot;
    b.dirty=true;
    const t=piece.body.translation(),q=piece.body.rotation();
    pos.set(t.x,t.y,t.z);
    rot.set(q.x,q.y,q.z,q.w);
    matrix.setTRS(pos,rot,piece.scale);
    b.data.set(matrix.data,slot*16);
  }
  function flush(){
    let draws=0;
    for(const b of batches.values()){
      b.node.enabled=b.n>0;
      if(!b.n)continue;
      if(b.dirty){
        b.buffer.setData(b.data.buffer);
        uploads++;
      }
      b.instance.instancingCount=b.n;
      draws++;
    }
    return draws;
  }
  function destroy(){
    for(const b of batches.values()){
      b.node.destroy();
      b.buffer.destroy();
      b.mat.destroy();
    }
    batches.clear();
  }
  return {begin,add,flush,destroy,get uploads(){return uploads;}};
}
