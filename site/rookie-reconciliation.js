/* Versioned source repair; frozen raw cohorts remain inspectable. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ArcRookieReconciliation=api;})(globalThis,function(){
 'use strict';
 function validate(repair){
  if(repair?.schema!=='arc-rookie-reconciliation/1')throw Error('Unsupported rookie reconciliation');
  for(const bands of Object.values(repair.cohorts))for(const c of Object.values(bands)){
   const n=c.games.length;if(!n||c.members.length!==n)throw Error('Invalid repaired cohort membership');
   for(const [sc,vs]of Object.entries(c.samples))if(!['ppr','half_ppr','standard'].includes(sc)||vs.length!==n||vs.some((v,i)=>!Number.isFinite(v)||!Number.isFinite(c.games[i])||c.games[i]<0||c.games[i]>17||(c.games[i]===0&&v!==0)))throw Error('Invalid repaired cohort pairing');
  }
 }
 function stats(c,sc){
  const points=c.samples[sc].map(v=>v*17),mean=points.reduce((a,b)=>a+b,0)/points.length,games=c.games.reduce((a,b)=>a+b,0)/points.length;
  const eligible=points.map((v,i)=>c.games[i]>=4?v/c.games[i]:null).filter(v=>v!==null),ordered=points.slice().sort((a,b)=>a-b),q=t=>ordered[Math.max(0,Math.ceil(t*ordered.length)-1)];
  return {mean,games,ppg:eligible.length?eligible.reduce((a,b)=>a+b,0)/eligible.length:0,range:[q(.1),q(.9)],q10:q(.1),q25:q(.25),median:q(.5),q75:q(.75),q90:q(.9),sd:Math.sqrt(points.reduce((s,v)=>s+(v-mean)**2,0)/points.length),perTeamGame:mean/17,ppgN:eligible.length,zero:points.filter(v=>v===0).length/points.length,n:points.length};
 }
 function applyData(data,repair){
  validate(repair);if(data.run!==repair.baselineRun)throw Error('Rookie repair/model mismatch');
  return {...data,sourceRevision:repair.run,players:data.players.map(p=>{
   if(!p.rookie)return {...p,sourceRevision:repair.run};
   const scenarios=Object.fromEntries(Object.entries(repair.cohorts[p.pos]).map(([band,c])=>{const f=stats(c,'ppr');return [band,{...p.scenarios[band],...f,members:c.members.map((m,i)=>({id:m.id,name:m.name,pos:p.pos,year:m.outcomeSeason,pick:m.draftPick,total:c.samples.ppr[i]*17,games:c.games[i]})),scoringByFormat:Object.fromEntries(['ppr','half_ppr','standard'].map(sc=>[sc,stats(c,sc)])),ratios:Object.fromEntries(['ppr','half_ppr','standard'].map(sc=>[sc,f.mean?stats(c,sc).mean/f.mean:1]))}];}));
   return {...p,sourceRevision:repair.run,scenarios,reconciledGamesByBand:Object.fromEntries(Object.entries(repair.cohorts[p.pos]).map(([b,c])=>[b,stats(c,'ppr').games])),valuationGames:undefined};
  })};
 }
 function applySamples(source,repair){
  validate(repair);if(source.candidateRun!==repair.baselineRun)throw Error('Rookie source/model mismatch');
  const templates=Object.fromEntries(Object.entries(repair.cohorts).map(([pos,bands])=>[pos,{pos,rookie:true,
   scenarios:Object.fromEntries(Object.entries(bands).map(([b,c])=>[b,c.samples])),
   scenarioGames:Object.fromEntries(Object.entries(bands).map(([b,c])=>[b,c.games])),
   members:Object.fromEntries(Object.entries(bands).map(([b,c])=>[b,c.members]))}]));
  return {...source,sourceRevision:repair.run,rookieTemplates:templates,
   players:Object.fromEntries(Object.entries(source.players).map(([key,p])=>[key,p.rookie?{...p,...templates[p.pos]}:p]))};
 }
 return {validate,stats,applyData,applySamples};
});
