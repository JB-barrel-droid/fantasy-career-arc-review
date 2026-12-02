(function(root){
 'use strict';
 function apply(base,landing,policy='balanced'){
  const data=JSON.parse(JSON.stringify(base)),picks=landing.scenarios[policy],scenarios={};
  if(!picks)throw Error('Unknown landing policy');
  const templates=Object.fromEntries(data.players.filter(p=>p.rookie).map(p=>[p.pos,p]));
  for(const pick of Object.values(landing.scenarios).flat()){
   if(!templates[pick.pos])continue;
   const key=pick.key||'rookie2027:'+pick.name;
   let p=data.players.find(p=>p.key===key);
   if(!p){p={...JSON.parse(JSON.stringify(templates[pick.pos])),key,name:pick.name};data.players.push(p);}
  }
  for(const pick of picks){
   if(!templates[pick.pos])continue;
   const key=pick.key||'rookie2027:'+pick.name,p=data.players.find(p=>p.key===key);
   p.team=pick.team;p.role='Projected pick '+pick.pick;p.landing=pick;p.projectedPick=pick.pick;
   scenarios[key]=pick.band;
  }
  for(const p of data.players.filter(p=>!p.rookie))p.incoming=picks.filter(x=>x.team===p.team&&x.pos===p.pos);
  return {data,scenarios};
 }
 root.ArcLandings={apply};if(typeof module!=='undefined')module.exports=root.ArcLandings;
})(typeof globalThis!=='undefined'?globalThis:this);
