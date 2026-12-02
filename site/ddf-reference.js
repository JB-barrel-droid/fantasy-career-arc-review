/* 2026 frozen source bundle, using DDF's own eligibility, league mapper and engine. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./ddf-reference-league.js'),require('./ddf-reference-pipeline.js'));else root.ArcDdfReference=factory(root.DdfLeague,root.DdfPipeline);})(globalThis,function(league,pipes){
 'use strict';
 function calculate(engine,bundle,settings){
  const mapped=league.mapLeague(settings,bundle.lineupConfig),inputBundle={...bundle,ValueModel:engine};
  const plan=pipes.planWeek(inputBundle,mapped,null,bundle.asOf);
  if(!plan.ok)throw Error(plan.error);
  const input=pipes.buildPipelineInput(inputBundle,mapped,plan);
  if(!input.lineup)throw Error('Missing DDF expected-starts parameters for 2026.');
  const result=engine.runValuePipeline(input);
  if(result.method!=='expected-starts')throw Error('2026 DDF expected-starts mode did not run.');
  return {input,result,values:Object.fromEntries(Object.entries(result.rows).flatMap(([key,row])=>Number.isFinite(row.ddfByVersion.charts.value)?[[key,row.ddfByVersion.charts.value]]:[]))};
 }
 return {calculate};
});
