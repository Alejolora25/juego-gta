// Read borrowed Rapier manifolds synchronously. Only the copied position
// and handle escape. Mutate the world after both iterators have returned.
export function firstContact(world,body,accept=null){
  for(let i=0;i<body.numColliders();i++){
    const collider=body.collider(i),neighbours=[];
    world.contactPairsWith(collider,other=>{
      if(!accept||accept(other.handle))neighbours.push(other);
    });
    for(const other of neighbours){
      let point=null;
      world.contactPair(collider,other,m=>{
        if(point||!m.numSolverContacts())return;
        const p=m.solverContactPoint(0);
        point={x:p.x,y:p.y,z:p.z};
      });
      if(point)return {handle:other.handle,point};
    }
  }
  return null;
}
