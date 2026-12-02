/* Pure joint historical-outcome simulation; UI and network access belong to callers. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./ddf-pricing.js'):root.ArcDdfPricing,typeof module==='object'&&module.exports?require('./ddf-dollars.js'):root.ArcDdfDollars);if(typeof module==='object'&&module.exports)module.exports=api;else root.ArcDdfSimulation=api;})(typeof globalThis!=='undefined'?globalThis:this,function(pricing,dollars){
 'use strict';
 const VERSION='arc-joint-ddf/6',POSITIVE_EPSILON=1e-9;
 function rng(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
 function keyedSeed(seed,key){let h=(seed^2166136261)>>>0;for(let i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
 function weightedIndex(cdf,u){let lo=0,hi=cdf.length;while(lo<hi){const mid=(lo+hi)>>>1;if(u<cdf[mid])hi=mid;else lo=mid+1;}return lo<cdf.length?lo:cdf.length-1;}
 function mean(a){return a.reduce((s,v)=>s+v,0)/a.length;}
 function se(a){if(a.length<2)return 0;const m=mean(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1)/a.length);}
 function quantile(a,q){const x=(a.length-1)*q,i=Math.floor(x);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(x-i);}
 function abort(signal){if(signal?.aborted){const e=new Error('DDF simulation cancelled');e.name='AbortError';throw e;}}
 function prepare(o){
  if(!o?.engine||typeof o.engine.runValuePipeline!=='function')throw Error('A DDF engine is required.');
  const iterations=o.iterations??256,seed=o.seed??2027,scoring=o.scoring??'ppr';
  if(!Number.isInteger(iterations)||iterations<1||iterations>4096)throw Error('Iterations must be an integer from 1 to 4096.');
  if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Seed must be an unsigned 32-bit integer.');
  if(!['ppr','half_ppr','standard'].includes(scoring))throw Error('Unsupported scoring.');
  const source=o.samples?.players||o.samples,pool=[...(o.pool||[])].sort((a,b)=>String(a.key).localeCompare(String(b.key),'en'));
  if(!pool.length||new Set(pool.map(p=>p.key)).size!==pool.length)throw Error('A nonempty pool with unique player keys is required.');
  const players={},series={},records=[],groups=new Map();
  pool.forEach((p,i)=>{
   const s=source?.[p.key],scenario=o.scenarios?.[p.key]||p.scenario||s?.defaultScenario;
   if(!s||s.pos!==p.pos)throw Error('Missing or mismatched samples: '+p.key);
   const values=s.rookie?s.scenarios?.[scenario]?.[scoring]:s.samples?.[scoring];
   if(!Array.isArray(values)||!values.length||values.some(v=>!Number.isFinite(v)))throw Error('Invalid outcome samples: '+p.key);
   const games=s.games||(s.rookie?s.scenarioGames?.[scenario]:null)||pricing.sampleGames(p,scenario);
   if(games.length!==values.length||games.some((g,i)=>!Number.isFinite(g)||g<0||g>17||(g===0&&values[i]!==0)))throw Error('Invalid paired outcome games: '+p.key);
   const weights=s.rookie?s.scenarioWeights?.[scenario]:s.weights;
   let cumulative=null;
   if(weights!==undefined){if(!Array.isArray(weights)||weights.length!==values.length||weights.some(w=>!Number.isFinite(w)||w<0)||!(weights.reduce((a,b)=>a+b,0)>0))throw Error('Invalid sample weights: '+p.key);const total=weights.reduce((a,b)=>a+b,0);let sum=0;cumulative=weights.map(w=>(sum+=w/total));cumulative[cumulative.length-1]=1;}
   const numericKey=pricing.playerKey(p);if(players[numericKey])throw Error('Duplicate DDF identity');players[numericKey]={name:p.name,pos:p.pos};series[p.key]=[];
   const record={key:p.key,numericKey,pos:p.pos,values,games,scenario,rookie:!!s.rookie,cumulative,random:rng(keyedSeed(seed,String(p.key)))};records.push(record);
   // Pool only identical empirical rookie distributions, avoiding artificial scouting differences.
   const groupKey=s.rookie&&o.poolExchangeableRookies!==false?'rookie:'+p.pos+':'+scenario+':'+JSON.stringify([values,weights,games]):'player:'+p.key;
   if(!groups.has(groupKey))groups.set(groupKey,[]);groups.get(groupKey).push(record);
  });
  return {o,iterations,seed,scoring,players,series,records,groups,random:rng(seed),completed:0};
 }
 function step(c){
  abort(c.o.signal);const values={},games={};
  for(const p of c.records){const u=p.random();let index=p.cumulative?weightedIndex(p.cumulative,u):Math.floor(u*p.values.length);if(index<0)index=p.values.length-1;values[p.numericKey]=p.values[index];games[p.numericKey]=p.games[index];}
  const result=pricing.run(c.o.engine,{setting:c.o.setting,players:c.players,values,games,label:'ARC joint historical-outcome draw'});
  if(!Number.isFinite(result.pie)||result.pie<=0)throw Error('DDF simulation returned no league pie.');
  if(c.pie!==undefined&&c.pie!==result.pie)throw Error('DDF pie changed within a simulation.');c.pie=result.pie;
  for(const p of c.records){const value=result.rows?.[p.numericKey]?.ddfByVersion?.projections?.value;if(!Number.isFinite(value)||value<0)throw Error('Invalid DDF simulation output: '+p.key);c.series[p.key].push(value);}
  c.completed++;
 }
 function finish(c){
  const rows={},budget=dollars.budget(c.pie,c.o.setting.teams);
  for(const members of c.groups.values()){
   const all=members.flatMap(p=>c.series[p.key]).sort((a,b)=>a-b),trialMeans=[],trialPositive=[],trialAbove100=[];
   for(let j=0;j<c.iterations;j++){trialMeans.push(mean(members.map(p=>c.series[p.key][j])));trialPositive.push(mean(members.map(p=>c.series[p.key][j]>POSITIVE_EPSILON?1:0)));trialAbove100.push(mean(members.map(p=>dollars.value(c.series[p.key][j],budget.pie,budget.teams)>100?1:0)));}
   const summary={mean:mean(all),median:quantile(all,.5),p10:quantile(all,.1),p90:quantile(all,.9),probabilityPositive:mean(trialPositive),above100Frequency:mean(trialAbove100),above100MonteCarloSE:se(trialAbove100),meanMonteCarloSE:se(trialMeans),probabilityMonteCarloSE:se(trialPositive),iterations:c.iterations,distributionSamples:all.length,exchangeablePlayers:members.length};
   for(const p of members)rows[p.key]={...summary,draftValue:dollars.value(summary.mean,budget.pie,budget.teams),draftValueMedian:dollars.value(summary.median,budget.pie,budget.teams),draftValueP10:dollars.value(summary.p10,budget.pie,budget.teams),draftValueP90:dollars.value(summary.p90,budget.pie,budget.teams),draftValueMonteCarloSE:dollars.value(summary.meanMonteCarloSE,budget.pie,budget.teams),scenario:p.rookie?p.scenario:null,sourceOutcomes:p.values.length,weightedSamples:!!p.cumulative};
  }
  return {rows,metadata:{sampleRelease:c.o.samples?.candidateRun??null,draftBudget:budget,version:VERSION,seed:c.seed,iterations:c.iterations,scoring:c.scoring,playerCount:c.records.length,setting:c.o.setting,scenarios:{...(c.o.scenarios||{})},units:'DDF model-value scale; source draws are season points / 17, not active-game PPG.',randomStreams:'Per-player keyed streams preserve every other player’s draws when the pool changes.',drawMethod:'Independent empirical outcome draw for every player, with replacement; supplied nonnegative sample weights apply, otherwise uniform. Rerun the full DDF engine and its waiver levels for each joint draw.',weightedPlayers:c.records.filter(p=>p.cumulative).length,probabilityDefinition:'Fraction of simulated DDF values greater than '+POSITIVE_EPSILON+'. Not a calibrated individual probability.',rookiePooling:c.o.poolExchangeableRookies!==false?'Rookies with identical position, draft scenario and samples share pooled estimates. Outcomes are drawn independently. Monte Carlo SE uses per-trial group averages, preserving within-trial covariance.':'No exchangeability pooling.',monteCarloError:'Reported standard errors describe finite simulation noise only; they exclude model, sampling and data uncertainty.',limitations:['Independent draws omit shared team/QB/role correlations and mutually exclusive roster outcomes.','Historical comparison marginals have not been calibrated as individual player probability distributions.','Values depend on the incomplete forecast pool and selected roster/scoring assumptions.','Model values are not future trade-chart market prices.'],engine:'DDF projection pipeline, expected-starts mode; ARC paired-exposure extension; scoring and recorded games drawn together; availability applied once.',valuation:{version:pricing.config.version,source:pricing.config.source,lineup:pricing.config.lineup,assumptions:pricing.config.assumptions,method:'expected-starts',benchShare:'Computed within every joint draw; not fixed at 15%.'}}};
 }
 function runSync(options){const c=prepare(options);while(c.completed<c.iterations)step(c);return finish(c);}
 async function run(options){
  const c=prepare(options),chunk=options.yieldEvery??4;
  if(!Number.isInteger(chunk)||chunk<1)throw Error('yieldEvery must be a positive integer.');
  const yieldTask=options.yieldTask||(()=>new Promise(resolve=>setTimeout(resolve,0)));
  while(c.completed<c.iterations){for(let i=0;i<chunk&&c.completed<c.iterations;i++)step(c);options.onProgress?.({completed:c.completed,total:c.iterations});if(c.completed<c.iterations)await yieldTask();}
  abort(options.signal);return finish(c);
 }
 return {VERSION,run,runSync};
});
