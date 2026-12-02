(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./ddf-pricing.js'):root.ArcDdfPricing,typeof module==='object'&&module.exports?require('./ddf-dollars.js'):root.ArcDdfDollars,typeof module==='object'&&module.exports?require('./exposure-scaling.js'):root.ArcExposureScaling);if(typeof module==='object'&&module.exports)module.exports=api;else root.ArcDraftValues=api;})(globalThis,function(pricing,dollars,exposure){
 'use strict';
 function project(data,scoring='ppr',scenarios={},overrides={}){
  if(!['ppr','half_ppr','standard'].includes(scoring))throw Error('Unsupported scoring');
  return data.players.flatMap(p=>{
   const f=p.rookie?p.scenarios[scenarios[p.key]]:p;if(!f)return [];
   const source={...p,scenario:p.rookie?scenarios[p.key]:null},g=pricing.centralGames(source),oldG=pricing.centralGames(source,'old'),newG=pricing.centralGames(source,'next');
   const ratio=f.ratios[scoring],o=overrides[p.key]||{},rate=o.rate??1,participation=o.participation??1,workingExposure=exposure.transform(g,rate,participation),oldExposure=exposure.transform(oldG,rate,participation),nextExposure=exposure.transform(newG,rate,participation),factor=workingExposure.multiplier;
   const working=(p.rookie?f.scoringByFormat?.[scoring]:p.scoringByModel?.working?.[scoring]),old=p.scoringByModel?.old?.[scoring],next=p.scoringByModel?.next?.[scoring];
   const means=[working?.mean??f.mean*ratio,old?.mean??(p.rookie?f.mean:p.oldMean)*ratio,next?.mean??(p.rookie?f.mean:p.newMean)*ratio];
   if(means.some((v,i)=>!Number.isFinite(v)||([g,oldG,newG][i]===0&&v!==0)))throw Error('Invalid scoring/participation pair: '+p.key);
   return [{...p,...f,scenario:p.rookie?scenarios[p.key]:null,ppg:(working?.ppg??f.ppg*ratio)*rate,games:workingExposure.games,oldGames:oldExposure.games,newGames:nextExposure.games,points:(working?.mean??f.mean*ratio)*factor,oldPoints:(old?.mean??(p.rookie?f.mean:p.oldMean)*ratio)*oldExposure.multiplier,newPoints:(next?.mean??(p.rookie?f.mean:p.newMean)*ratio)*nextExposure.multiplier,custom:!!overrides[p.key]||!!p.appliedAssumption,range:(working?.range??f.range.map(v=>v*ratio)).map(v=>v*factor)}];
  });
 }
 function pipeline(engine,pool,setting,key){
  const players={},values={},games={};pool.forEach(p=>{const id=pricing.playerKey(p);if(players[id])throw Error('Duplicate DDF identity');players[id]={name:p.name,pos:p.pos};values[id]=p[key]/17;games[id]=p[key==='oldPoints'?'oldGames':key==='newPoints'?'newGames':'games'];});
  const r=pricing.run(engine,{setting,players,values,games,label:'ARC central scoring'});
  return {rows:Object.fromEntries(pool.map((p,i)=>[p.key,r.rows[pricing.playerKey(p)].ddfByVersion.projections.value])),positions:r.sources.arc.positions,valuation:pricing.audit(r),parts:Object.fromEntries(pool.map((p,i)=>[p.key,{...r.sources.arc.players[pricing.playerKey(p)],availability:pricing.availability(p.games)}]))};
 }
 function calculate(data,engine,setting,scoring,scenarios={},overrides={}){
  const pool=project(data,scoring,scenarios,overrides),central=pipeline(engine,pool,setting,'points'),old=pipeline(engine,pool,setting,'oldPoints'),next=pipeline(engine,pool,setting,'newPoints');
  const rank=values=>Object.fromEntries(pool.slice().sort((a,b)=>values[b.key]-values[a.key]||b.points-a.points||a.key.localeCompare(b.key)).map((p,i)=>[p.key,i+1]));
  const r=rank(central.rows),a=rank(old.rows),b=rank(next.rows),budget=dollars.budget(central.valuation.pie,setting.teams);
  const rows=pool.map(p=>{const lo=Math.min(central.rows[p.key],old.rows[p.key],next.rows[p.key]),hi=Math.max(central.rows[p.key],old.rows[p.key],next.rows[p.key]);return {...p,ddf:central.parts[p.key],value:central.rows[p.key],valueLow:lo,valueHigh:hi,draftValue:dollars.value(central.rows[p.key],budget.pie,budget.teams),draftValueLow:dollars.value(lo,budget.pie,budget.teams),draftValueHigh:dollars.value(hi,budget.pie,budget.teams),rank:r[p.key],rankLow:Math.min(r[p.key],a[p.key],b[p.key]),rankHigh:Math.max(r[p.key],a[p.key],b[p.key]),signal:p.rookie?'Draft assumption':p.custom?'Your scenario':Math.abs(p.newPoints-p.oldPoints)>Math.max(25,p.points*.2)?'Model-sensitive':p.flags?.includes('Exposure-sensitive rate')?'Role-sensitive':'Models closer'};});
  return {rows:rows.sort((a,b)=>a.rank-b.rank),positions:central.positions,valuation:{...central.valuation,draftBudget:budget}};
 }
 return {project,calculate};
});
