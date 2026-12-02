importScripts('ddf-dollars.js?v=25','ddf-engine.js?v=24','arc-ddf-engine.js?v=24','ddf-participation.js?v=24','ddf-identity.js?v=24','ddf-pricing-config.js?v=24','ddf-pricing.js?v=27','ddf-simulation.js?v=27');
self.onmessage=async event=>{
 try{const result=await ArcDdfSimulation.run({...event.data,engine:ArcDdfValueModel,onProgress:progress=>self.postMessage({progress})});self.postMessage({result});}
 catch(error){self.postMessage({error:error.message});}
};
