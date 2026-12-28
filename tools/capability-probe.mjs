// Playwright injects this in the page after the final timed pass. No imports
// or external network calls. A capability failure is a result, not a game error.
export async function probeGraphics(){
  async function offscreen(){
    if(typeof OffscreenCanvas==='undefined'||!window.Worker)return {status:'unsupported'};
    const task=()=>{
      self.onmessage=({data:canvas})=>{
        try{
          const gl=canvas.getContext('webgl2',{antialias:false});
          if(!gl)return self.postMessage({status:'no-webgl2'});
          gl.clearColor(0,1,0,1);
          gl.clear(gl.COLOR_BUFFER_BIT);
          const pixel=new Uint8Array(4);
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          const ok=pixel.join(',')==='0,255,0,255';
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          self.postMessage({status:ok?'ok':'invalid-pixel',pixel:Array.from(pixel)});
        }catch(e){self.postMessage({status:'failed',error:e.name});}
      };
    };
    const url=URL.createObjectURL(new Blob(['('+task.toString()+')();'],{type:'text/javascript'}));
    let worker,timer;
    try{
      worker=new Worker(url);
      const canvas=new OffscreenCanvas(2,2);
      return await new Promise(resolve=>{
        timer=setTimeout(()=>resolve({status:'timeout'}),8000);
        worker.onmessage=e=>resolve(e.data);
        worker.onerror=e=>{e.preventDefault();resolve({status:'worker-blocked'});};
        worker.postMessage(canvas,[canvas]);
      });
    }catch(e){return {status:'failed',error:e.name};}
    finally{clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(url);}
  }

  async function compute(){
    if(!navigator.gpu)return {status:'unsupported'};
    let timer,device,output,readback,expired=false,stage='adapter';
    async function dispatch(){
      const adapter=await navigator.gpu.requestAdapter();
      if(!adapter||expired)return {status:'no-adapter'};
      stage='device';
      device=await adapter.requestDevice();
      if(expired){device.destroy();return {status:'timeout'};}
      stage='pipeline';
      const module=device.createShaderModule({code:
        '@group(0) @binding(0) var<storage, read_write> result: array<u32>; '+
        '@compute @workgroup_size(1) fn main() { result[0] = 5u * 5u; }'});
      const pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'main'}});
      if(expired)return {status:'timeout'};
      stage='dispatch';
      output=device.createBuffer({size:4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC});
      readback=device.createBuffer({size:4,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
      const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
        entries:[{binding:0,resource:{buffer:output}}]});
      const encoder=device.createCommandEncoder();
      const pass=encoder.beginComputePass();
      pass.setPipeline(pipeline);
      pass.setBindGroup(0,group);
      pass.dispatchWorkgroups(1);
      pass.end();
      encoder.copyBufferToBuffer(output,0,readback,0,4);
      device.queue.submit([encoder.finish()]);
      stage='readback';
      await readback.mapAsync(GPUMapMode.READ);
      const value=new Uint32Array(readback.getMappedRange())[0];
      readback.unmap();
      return {status:value===25?'ok':'invalid-value',value,fallback:adapter.info?.isFallbackAdapter??null};
    }
    try{
      const timeout=new Promise(resolve=>{
        timer=setTimeout(()=>{expired=true;resolve({status:'timeout',stage});},10000);
      });
      return await Promise.race([dispatch(),timeout]);
    }catch(e){return {status:'failed',stage,error:e.name};}
    finally{clearTimeout(timer);readback?.destroy();output?.destroy();device?.destroy();}
  }

  return {secure:window.isSecureContext,offscreen:await offscreen(),compute:await compute()};
}
