/* ARC paired-exposure adapter; stock DDF remains the 2026 reference. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./ddf-pricing-config.js'),require('./ddf-identity.js'),require('./ddf-participation.js'));else root.ArcDdfPricing=factory(root.ArcDdfPricingConfig,root.ArcDdfIdentity,root.ArcDdfParticipation);})(globalThis,function(config,identity,exposure){
 'use strict';
 if(!config?.lineup?.positions)throw Error('DDF expected-starts configuration is unavailable.');
 function availability(games){if(!Number.isFinite(games)||games<0||games>17)throw Error('Invalid paired participation');return (1-config.lineup.bye)*games/17;}
 function playerKey(p){const found=identity.byArcKey[p.key];if(found){if(found.pos!==p.pos)throw Error('DDF position/identity mismatch: '+p.key);return String(found.playerKey);}if(String(p.key).startsWith('00-'))throw Error('Missing canonical DDF GSIS identity: '+p.key);return 'arc:'+p.key;}
 function centralGames(p,kind='working',scenario=p.scenario){const g=p.valuationGames?.[kind]??p.reconciledGamesByBand?.[scenario]??(p.rookie?exposure.rookies[p.pos]?.[scenario]?.mean:exposure.central[p.key]?.[kind]);if(!Number.isFinite(g))throw Error('Missing paired central participation: '+p.key);return g;}
 function sampleGames(p,scenario){const gs=p.rookie?exposure.rookies[p.pos]?.[scenario]?.games:exposure.samples[p.key];if(!Array.isArray(gs))throw Error('Missing paired outcome participation: '+p.key);return gs;}
 function input({setting,players,values,games,label='ARC scoring and participation'}){
  const natives={},availabilityByKey={};
  for(const [key,v] of Object.entries(values)){
   const g=games?.[key];if(!players[key]||!Number.isFinite(v))throw Error('Invalid ARC scoring input: '+key);
   availabilityByKey[key]=availability(g);
   if(g===0&&v!==0)throw Error('Nonzero points with zero participation: '+key);
   natives[key]=g>0?v*17/g:0;
  }
  const normalized={...setting,bench_share_override:setting.bench_share_override??null};delete normalized.bench_share;
  const lineup={...structuredClone(config.lineup),arc_availability:availabilityByKey};
  return {setting:normalized,players,sources:{arc:{family:'projection',status:'included',values:natives,label}},included:['arc'],lineup};
 }
 function run(engine,args){if(engine.ARC_AVAILABILITY_VERSION!==config.extension.version)throw Error('ARC paired-exposure engine is required.');const result=engine.runValuePipeline(input(args));if(result.method!=='expected-starts')throw Error('DDF expected-starts pricing did not run.');return result;}
 function audit(result){return {version:config.version,method:result.method,extension:config.extension,pie:result.pie,benchShare:result.benchShare,benchShareApplied:result.benchShareApplied,lineup:result.lineup,source:config.source,assumptions:config.assumptions,weights:result.ddfWeights,positions:result.sources.arc.positions,rates:result.sources.arc.rates};}
 return {config,availability,playerKey,centralGames,sampleGames,input,run,audit};
});
