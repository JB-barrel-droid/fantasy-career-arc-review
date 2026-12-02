/* Jeremy's draft-value conversion: use the complete league pie, never a filtered table. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ArcDdfDollars=factory();})(globalThis,function(){
 'use strict';
 function budget(pie,teams){
  if(!Number.isFinite(pie)||pie<=0||!Number.isInteger(teams)||teams<=0)throw Error('A positive DDF pie and team count are required.');
  return {perRoster:200,teams,total:200*teams,pie,factor:200*teams/pie,formula:'player DDF / total DDF pie * (200 * teams)',currency:'USD'};
 }
 function value(ddf,pie,teams){
  if(ddf==null)return null;
  if(!Number.isFinite(ddf)||ddf<0)throw Error('Invalid player DDF value.');
  const b=budget(pie,teams);return ddf/b.pie*b.total;
 }
 return {budget,value};
});
