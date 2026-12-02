/* Shared active pool, paired samples and request identity for every 2027 surface. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=(require('./fullpool-0f4173d708fc3b5f-ddf-identity-additions.js'),factory)(require('./ddf-pricing.js'),require('./exposure-scaling.js'),require('./fullpool-0f4173d708fc3b5f-reconciliation.js'),require('./fullpool-0f4173d708fc3b5f-cases.js'));else root.ArcDdfForecast=factory(root.ArcDdfPricing,root.ArcExposureScaling,root.ArcRookieReconciliation,root.ArcCaseFamilies);})(globalThis,function(pricing,exposure,reconciliation,caseData){
 'use strict';
 function assertAligned(data,source){
  if(data.run!==source.candidateRun)throw Error('Point/distribution model release mismatch.');
  for(const p of data.players){if(p.rookie)continue;const s=source.players[p.key];if(!s||s.pos!==p.pos)throw Error('Model identity mismatch: '+p.key);const v=s.samples.ppr,w=s.weights||v.map(()=>1/v.length),gs=s.games||pricing.sampleGames(p);if(v.length!==w.length||v.length!==gs.length)throw Error('Model exposure mismatch');if(w.some(x=>!Number.isFinite(x)||x<0)||gs.some(x=>!Number.isFinite(x)||x<0||x>17)||Object.values(s.samples).some(a=>a.length!==v.length||a.some((x,i)=>!Number.isFinite(x)||(gs[i]===0&&x!==0))))throw Error('Invalid active outcome support: '+p.key);const sum=w.reduce((a,b)=>a+b,0);if(!(sum>0))throw Error('Invalid active weights');const points=v.reduce((a,x,i)=>a+x*w[i]*17,0)/sum,games=gs.reduce((a,x,i)=>a+x*w[i],0)/sum;if(Math.abs(points-p.mean)>1e-6||Math.abs(games-pricing.centralGames(p))>1e-6)throw Error('Point/distribution expectation mismatch: '+p.key);}
  return true;
 }
 function samplesForPool(source,pool,scenarios={},overrides={}){
  const originals=source.players||source,templates={},players={};
  for(const s of Object.values(originals))if(s.rookie){if(templates[s.pos]&&JSON.stringify(templates[s.pos].scenarios)!==JSON.stringify(s.scenarios))throw Error('Inconsistent rookie cohorts');templates[s.pos]=s;}
  for(const p of pool){
   const original=originals[p.key]||(p.rookie?source.rookieTemplates?.[p.pos]||templates[p.pos]:null);if(!original||original.pos!==p.pos)throw Error('Missing active outcome source: '+p.key);
   const scenario=scenarios[p.key]||p.scenario,gs=original.games||(p.rookie?original.scenarioGames?.[scenario]:null)||pricing.sampleGames(p,scenario),o=overrides[p.key]||{},rate=o.rate??1,participation=o.participation??1;
   if(!Number.isFinite(rate)||!Number.isFinite(participation)||rate<0||participation<0)throw Error('Invalid outcome scenario');
   const transformed=gs.map(g=>exposure.transform(g,rate,participation)),games=transformed.map(g=>g.games);
   const input=p.rookie?original.scenarios?.[scenario]:original.samples;if(!input)throw Error('No selected rookie scenario: '+p.key);
   // Preserve frozen rookie supports; unresolved alternative-scoring zero-game pairs
   // are disclosed in rookie-pair-audit.json and rejected by the selected-scoring simulator.
   const scored=Object.fromEntries(Object.entries(input).map(([k,vs])=>[k,vs.map((v,i)=>{if(!Number.isFinite(v)||!transformed[i]||(gs[i]===0&&v!==0&&!p.rookie))throw Error('Invalid scenario scoring/participation pair: '+p.key);return v*transformed[i].multiplier;})]));
   players[p.key]=p.rookie?{...original,name:p.name,scenarios:{[scenario]:scored},scenarioGames:{[scenario]:games},defaultScenario:scenario}:{...original,samples:scored,games};
  }
  return {...source,players};
 }
 function requestKey({pool,samples,setting,scoring,scenarios={},overrides={}}){
  const sorted=o=>Object.entries(o).sort(([a],[b])=>a.localeCompare(b));
  const s={teams:setting.teams,slots:Object.fromEntries(['QB','RB','WR','TE'].map(p=>[p,setting.slots[p]||0])),flex:setting.flex||0,superflex:setting.superflex||0,bench_per_team:setting.bench_per_team,bench_share_override:setting.bench_share_override??null};
  return JSON.stringify({release:samples.candidateRun,sourceRevision:samples.sourceRevision??pool[0]?.sourceRevision??null,engine:pricing.config.extension.derivedEngineSha256,pricing:pricing.config,setting:s,scoring,pool:pool.map(p=>p.key).sort(),scenarios:sorted(scenarios),overrides:sorted(overrides)});
 }
 function applySimulation(central,simulation){
  const rows=central.rows.map(p=>{const r=simulation.rows[p.key];if(!r)throw Error('Missing simulated player: '+p.key);return {...p,centralValue:p.value,centralDraftValue:p.draftValue,pointInputScenarios:{low:p.draftValueLow,high:p.draftValueHigh,rankLow:p.rankLow,rankHigh:p.rankHigh},valueLow:r.p10,valueHigh:r.p90,draftValueLow:r.draftValueP10,draftValueHigh:r.draftValueP90,rankLow:null,rankHigh:null,value:r.mean,draftValue:r.draftValue,medianDraftValue:r.draftValueMedian,draftValueP10:r.draftValueP10,draftValueP90:r.draftValueP90,above100Frequency:r.above100Frequency,simulation:r};});
  rows.sort((a,b)=>b.value-a.value||b.points-a.points||a.key.localeCompare(b.key));rows.forEach((p,i)=>p.rank=i+1);
  return {...central,rows,simulation:simulation.metadata,valuation:{...central.valuation,draftBudget:simulation.metadata.draftBudget,headline:'Outcome-mean DDF draft value'}};
 }
 function decodePart(part){
  if(part.encoding!=='f64le-v1')return part;
  const bytes=s=>typeof Buffer!=='undefined'?Uint8Array.from(Buffer.from(s,'base64')):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const decode=s=>{const b=bytes(s);if(b.length%8)throw Error('Invalid lossless sample bytes');const d=new DataView(b.buffer,b.byteOffset,b.byteLength);return Array.from({length:b.length/8},(_,i)=>d.getFloat64(i*8,true));};
  const players={};for(const [key,s]of Object.entries(part.players)){if(s.rookie){players[key]=s;continue;}const ppr=decode(s.arrays.ppr),rec=decode(s.arrays.receptions);players[key]={name:s.name,pos:s.pos,rookie:false,weights:decode(s.arrays.weights),games:decode(s.arrays.games),samples:{ppr,half_ppr:ppr.map((p,i)=>p-.5*rec[i]),standard:ppr.map((p,i)=>p-rec[i])}};}
  return {candidateRun:part.candidateRun,players,definition:part.definition};
 }
 let activePromise;
 function loadActive(){
  if(!activePromise)activePromise=(async()=>{const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error('Forecast asset '+u+' returned '+r.status);return r.json();};const manifest=await get('active-forecast-release.json?v=fullpool-0f4173d708fc3b5f'),getRelease=u=>get(u+'?release='+encodeURIComponent(manifest.run)+'&source='+encodeURIComponent(manifest.sourceRevision??'original'));const [rawData,forecasts,report,precomputed]=await Promise.all([manifest.data,manifest.forecasts,manifest.report,manifest.defaultSimulation].map(getRelease));const repair=manifest.rookieReconciliation?await getRelease(manifest.rookieReconciliation):null,data=repair?reconciliation.applyData(rawData,repair):rawData;if(caseData?.activeRelease!==manifest.run)throw Error('Model-case source release mismatch');data.players=data.players.map(p=>p.rookie?p:{...p,familyMeans:{...caseData.players[p.key],...p.familyMeans}});if(repair&&repair.run!==manifest.sourceRevision)throw Error('Rookie source revision mismatch');if(data.run!==manifest.run||forecasts.run!==manifest.run||precomputed.metadata.sampleRelease!==manifest.run)throw Error('Active forecast release mismatch');let samplePromise;const loadSamples=()=>samplePromise??=(async()=>{const parts=(await Promise.all(manifest.sampleParts.map(getRelease))).map(decodePart);if(parts.some((p,i)=>p.candidateRun!==(manifest.samplePartRuns?.[manifest.sampleParts[i]]||manifest.run)))throw Error('Outcome source release mismatch');const raw={candidateRun:manifest.run,players:Object.assign({},...parts.map(p=>p.players))},samples=repair?reconciliation.applySamples(raw,repair):raw;assertAligned(data,samples);return samples;})();return {manifest,data,forecasts,report,sampleMeta:{candidateRun:manifest.run,sourceRevision:data.sourceRevision??null},precomputed,loadSamples};})();
  return activePromise;
 }
 function prepareScenario(data,samples,api,scoring,scenarios={},overrides={}){
  const pool=api.project(data,scoring,scenarios),paired=samplesForPool(samples,pool,scenarios,overrides);
  if(!Object.keys(overrides).length)return {data,pool,paired};
  const players=data.players.map(p=>{if(!overrides[p.key])return p;const source=paired.players[p.key],band=scenarios[p.key],series=p.rookie?source.scenarios[band]:source.samples,g=source.games||(p.rookie?source.scenarioGames[band]:null),w=source.weights||g.map(()=>1/g.length),sum=w.reduce((a,b)=>a+b,0),stats={};
   for(const [sc,vs]of Object.entries(series)){const mean=vs.reduce((a,v,i)=>a+v*w[i]*17,0)/sum,qualifying=g.reduce((a,v,i)=>a+(v>=4?w[i]:0),0),ppg=qualifying?vs.reduce((a,v,i)=>a+(g[i]>=4?v*17/g[i]*w[i]:0),0)/qualifying:0;const ordered=vs.map((v,i)=>[v*17,w[i]/sum]).sort((a,b)=>a[0]-b[0]),q=t=>{let total=0;for(const [v,weight]of ordered){total+=weight;if(total>=t)return v;}return ordered.at(-1)[0];};stats[sc]={mean,ppg,range:[q(.1),q(.9)],games:Math.min(17,g.reduce((a,v,i)=>a+v*w[i],0)/sum)};}
   const f=stats.ppr,changed={...p,mean:f.mean,ppg:f.ppg,range:f.range,oldMean:f.mean,newMean:f.mean,oldPPG:f.ppg,newPPG:f.ppg,appliedAssumption:true,scoringByModel:{working:stats,old:stats,next:stats},valuationGames:{working:f.games,old:f.games,next:f.games},ratios:Object.fromEntries(Object.entries(stats).map(([sc,v])=>[sc,f.mean?v.mean/f.mean:1]))};
   if(p.rookie)changed.scenarios={...p.scenarios,[band]:{...p.scenarios[band],...f,ratios:changed.ratios}};return changed;
  });const adjusted={...data,players};return {data:adjusted,pool:api.project(adjusted,scoring,scenarios),paired};
 }
 function caseValues(data,engine,api,setting,scoring,scenarios={},overrides={}){
  const prior=caseData?.activeRelease===data.run?caseData.players:{},families=[...new Set([...Object.keys(Object.values(prior)[0]||{}),...Object.keys(data.players.find(p=>!p.rookie)?.familyMeans||{})])],out={};
  for(const family of families){const source={...data,players:data.players.map(p=>{if(p.rookie)return p;const means=p.familyMeans[family]||prior[p.key]?.[family],f=means.ppr;return {...p,mean:f.mean,ppg:f.ppg,range:f.range,scoringByModel:{...p.scoringByModel,working:means},valuationGames:{...p.valuationGames,working:f.games}};})};const r=api.calculate(source,engine,setting,scoring,scenarios,overrides);out[family]=Object.fromEntries(r.rows.map(p=>[p.key,{value:p.value,draftValue:p.draftValue}]));}
  return out;
 }
 function attachDiagnostics(central,simulation,cases={}){
  return {...central,simulation:simulation?.metadata??null,valuation:{...central.valuation,headline:'Projected DDF from mean scoring and paired participation'},rows:central.rows.map(p=>{const d=simulation?.rows[p.key],modelCases=Object.entries(cases).map(([model,rows])=>({model,label:({retained:'Earlier skill forecast',paired_repair:'Paired mean repair',season_workload:'Season workload mean',previous:'Previous active forecast',levelRidge:'Season-total level model',anchorRidge:'Own-history residual model',released:'Retained distribution',skill_forest:'Skill-channel forest',skill_hurdle:'Skill-channel continuation',total_hurdle:'Total-scoring continuation',persistence:'Hold recorded production and participation'})[model]||model,...rows[p.key]})),prices=[p.draftValue,...modelCases.map(c=>c.draftValue)];return {...p,centralValue:p.value,centralDraftValue:p.draftValue,outcomeMeanValue:d?.mean??null,outcomeMeanDraftValue:d?.draftValue??null,medianDraftValue:d?.draftValueMedian??null,draftValueP10:d?.draftValueP10??null,draftValueP90:d?.draftValueP90??null,above100Frequency:d?.above100Frequency??null,simulation:d,modelCases,modelLow:modelCases.length?Math.min(...prices):null,modelHigh:modelCases.length?Math.max(...prices):null,signal:!p.rookie&&!p.custom&&modelCases.length&&Math.max(...prices)-Math.min(...prices)>Math.max(5,.4*p.draftValue)?'Model-sensitive':p.signal};})};
 }
 return {assertAligned,samplesForPool,requestKey,applySimulation,attachDiagnostics,caseValues,decodePart,loadActive,prepareScenario};
});

if(typeof window!=='undefined')window.dispatchEvent(new Event('arc:forecast-runtime-ready'));
