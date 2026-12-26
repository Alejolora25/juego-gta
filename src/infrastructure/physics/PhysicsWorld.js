const RAPIER_URL='https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.19.3/+esm';

export class PhysicsWorld{
 constructor(){this.ready=false;this.rapier=null;this.world=null}
 async init(){
  if(this.ready)return this;
  const RAPIER=await import(RAPIER_URL).catch(cause=>{
   throw new Error('No se pudo descargar Rapier. Revisa la conexión a jsDelivr.',{cause});
  });
  if(typeof RAPIER.init==='function')await RAPIER.init();
  this.rapier=RAPIER;
  this.world=new RAPIER.World({x:0,y:-9.81,z:0});
  this.ready=true;
  return this;
 }
 addFloor(size=420){
  if(!this.ready)throw new Error('PhysicsWorld no inicializado');
  const R=this.rapier,body=this.world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(0,-.05,0));
  this.world.createCollider(R.ColliderDesc.cuboid(size/2,.05,size/2),body);
  return body;
 }
 step(dt){this.world.timestep=dt;this.world.step()}
}
