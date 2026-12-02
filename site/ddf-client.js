/* Shared cancellable browser worker client. */
(()=>{
 function run(options){
  if(typeof Worker==='undefined')return ArcDdfSimulation.run({...options,engine:ArcDdfValueModel});
  return new Promise((resolve,reject)=>{
   if(options.signal?.aborted){reject(new DOMException('Cancelled','AbortError'));return;}
   const worker=new Worker('ddf-worker.js?v=27'),cancel=()=>{worker.terminate();reject(new DOMException('Cancelled','AbortError'));};options.signal?.addEventListener('abort',cancel,{once:true});
   const done=()=>{worker.terminate();options.signal?.removeEventListener('abort',cancel);};
   worker.onmessage=e=>{if(e.data.progress){options.onProgress?.(e.data.progress);return;}done();if(e.data.error)reject(new Error(e.data.error));else resolve(e.data.result);};worker.onerror=e=>{done();reject(new Error(e.message));};
   const {engine,signal,onProgress,...input}=options;worker.postMessage(input);
  });
 }
 window.ArcDdfClient={run};
})();
