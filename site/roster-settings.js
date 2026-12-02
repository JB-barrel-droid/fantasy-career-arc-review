(()=>{
 const defaults={QB:1,RB:2,WR:2,TE:1,FLEX:1,BENCH:7},limits={QB:[1,5],RB:[1,5],WR:[1,5],TE:[1,5],FLEX:[0,5],BENCH:[0,14]};
 const host=document.querySelector('.arc-league');
 const group=document.createElement('fieldset');group.className='arc-roster';group.innerHTML='<legend>Roster spots per team</legend><div class="controls">'+Object.keys(defaults).map(k=>`<label>${k==='BENCH'?'Bench':k==='FLEX'?'Flex · RB / WR / TE':k+' starters'}<select id="arcRoster${k}">${Array.from({length:limits[k][1]-limits[k][0]+1},(_,i)=>i+limits[k][0]).map(v=>`<option ${v===defaults[k]?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')+'</div><p id="arcRosterSummary"></p><button id="arcRosterReset" type="button">Reset roster counts</button><p class="small">Counts update 2027 projected DDF, including positional scarcity and the waiver baseline. Bench slots are shared across skill positions. Kicker, defense, IR and taxi slots are excluded. The frozen 2026 reference is also repriced for these counts.</p>';
 host.querySelector('.controls').after(group);
 const sf=document.getElementById('ddfSF');sf.options[0].textContent='0 superflex slots';sf.options[1].textContent='1 superflex slot';sf.parentElement.firstChild.textContent='Superflex · QB / RB / WR / TE';
 try{const saved=JSON.parse(localStorage.getItem('arc-roster-counts'));for(const k in defaults)if(Number.isInteger(saved?.[k])&&saved[k]>=limits[k][0]&&saved[k]<=limits[k][1])document.getElementById('arcRoster'+k).value=saved[k];}catch{}
 const counts=()=>Object.fromEntries(Object.keys(defaults).map(k=>[k,Number(document.getElementById('arcRoster'+k).value)]));
 window.arcRosterSetting=base=>{const r=counts();return {...base,slots:{QB:r.QB,RB:r.RB,WR:r.WR,TE:r.TE},flex:r.FLEX,bench_per_team:r.BENCH};};
 window.arcCustomRoster=()=>Object.entries(counts()).some(([k,v])=>v!==defaults[k]);
 window.arcRosterDescription=()=>{const r=counts();return `${r.QB} QB · ${r.RB} RB · ${r.WR} WR · ${r.TE} TE · ${r.FLEX} flex · ${sf.value} superflex · ${r.BENCH} bench`;};
 function describe(){const r=counts(),starters=r.QB+r.RB+r.WR+r.TE+r.FLEX+Number(sf.value);document.getElementById('arcRosterSummary').textContent=`${starters} starters + ${r.BENCH} bench = ${starters+r.BENCH} skill-position roster spots per team. ${window.arcRosterDescription()}`;}
 function changed(){try{localStorage.setItem('arc-roster-counts',JSON.stringify(counts()));}catch{}describe();window.dispatchEvent(new Event('arc:roster-change'));window.dispatchEvent(new Event('arc:ddf-change'));}
 group.querySelectorAll('select').forEach(s=>s.addEventListener('change',changed));sf.addEventListener('change',describe);
 document.getElementById('arcRosterReset').onclick=()=>{for(const k in defaults)document.getElementById('arcRoster'+k).value=defaults[k];sf.value='0';sf.dispatchEvent(new Event('change'));changed();};
 describe();
})();
