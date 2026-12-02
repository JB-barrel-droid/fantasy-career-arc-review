/* One scenario rule for deterministic model inputs and paired outcome draws. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ArcExposureScaling=api;})(globalThis,function(){
 'use strict';
 function transform(games,rate=1,participation=1){
  if(!Number.isFinite(games)||games<0||games>17)throw Error('Invalid source participation');
  if(!Number.isFinite(rate)||rate<0||!Number.isFinite(participation)||participation<0)throw Error('Invalid exposure scenario');
  const adjusted=Math.min(17,games*participation);
  return {games:adjusted,multiplier:games>0?rate*adjusted/games:rate*participation};
 }
 return {transform};
});
