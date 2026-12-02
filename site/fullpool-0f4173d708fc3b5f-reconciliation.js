/* Retain the verified rookie cohorts for one explicitly bound veteran release. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=(require('./fullpool-0f4173d708fc3b5f-ddf-identity-additions.js'),factory)(require('./rookie-reconciliation.js'));else root.ArcRookieReconciliation=factory(root.ArcRookieReconciliation);})(globalThis,function(base){
'use strict';const release="fullpool-0f4173d708fc3b5f",baseline='skill-1d6e886be0fcf4cc';
function check(run,repair){if(run!==release||repair.baselineRun!==baseline||repair.run!=='8db2f1d8a06b9182')throw Error('Unbound rookie/veteran release');}
return {...base,applyData(data,repair){check(data.run,repair);return {...base.applyData({...data,run:baseline},repair),run:data.run};},applySamples(source,repair){check(source.candidateRun,repair);return {...base.applySamples({...source,candidateRun:baseline},repair),candidateRun:source.candidateRun};}};
});
