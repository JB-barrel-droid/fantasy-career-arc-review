/* Measured environment evidence; no unvalidated multiplier enters prices. */
(()=>{
 const n=(v,d=1)=>Number.isFinite(v)?v.toFixed(d):'Unavailable',pct=v=>Number.isFinite(v)?(100*v).toFixed(1)+'%':'Unavailable';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let report,practical,playerState;
 function statePanel(panel,key){
  const p=playerState?.players[key.split(':')[0]];if(!p||panel.querySelector('[data-player-state]'))return;
  const s=p.state,details=document.createElement('details');details.dataset.playerState=key;
  const rows=[['Games with a snap record',n(s.recordedSnapGames,0)],['Snap records with zero offensive plays',n(s.zeroOffenseSnapRows,0)],['Positive-snap games without offensive statistics',n(s.noOffenseStatWithPositiveSnaps,0)],['Pregame injury timestamp coverage',s.injuryTimingAvailable?'Available':'Missing'],['Latest observed roster codes · audit only',s.lastWeekRosterStatuses.length?s.lastWeekRosterStatuses.join(', '):'Unavailable']];
  details.innerHTML=`<summary>Recorded participation and data coverage</summary><p>Observed through 2026 Week 11. Snap records, offensive-stat games and roster membership measure different things. Roster codes are excluded from fitted predictors; they do not establish health or a 2027 job. Missing injury reports do not mean healthy.</p><div class="table-wrap"><table style="table-layout:fixed;min-width:0"><colgroup><col style="width:60%"><col style="width:40%"></colgroup><tbody>${rows.map(([a,b])=>`<tr><th scope="row" style="white-space:normal;text-align:left">${esc(a)}</th><td style="white-space:normal">${esc(b)}</td></tr>`).join('')}</tbody></table></div><p>The longer-history and richer-data forecasts remain inactive. <a href="team-environment.html#player-state">Inspect the joint scoring and participation tests</a>.</p>`;
  panel.append(details);
 }
 function practicalPanel(box,key){
  const old=box.querySelector('[data-practical-role]');if(old){statePanel(old,key);return;}
  const p=practical?.players[key.split(':')[0]];if(!p)return;
  const f=p.features,pp=v=>Number.isFinite(v)?(v>=0?'+':'')+(100*v).toFixed(1)+' pp':'Unavailable';
  const rows=p.pos==='QB'?[
   ['Designed runs per recorded game',n(f.designedRunsPerGame)],['Scrambles per recorded game',n(f.scramblesPerGame)],
   ['Inside-10 carries incl. scrambles / recorded game',n(f.inside10RushesPerGame)],['Inside-10 carry share in recorded games',pct(f.inside10RushShare)],
   ['Recorded QB starts',n(f.qbStarts,0)],['Recent offensive snap share',pct(f.lastFourShare)]]:[
   ['Target share in recorded games',pct(f.targetShare)],['Target-share change · Weeks 8–11 vs 1–4',pp(f.targetMomentum)],
   ...(p.pos==='RB'?[
    ['Carry share in recorded games',pct(f.carryShare)],['Carry-share change · Weeks 8–11 vs 1–4',pp(f.carryMomentum)],
    ['Inside-10 carries incl. scrambles / recorded game',n(f.inside10RushesPerGame)]]:[
    ['Deep share of targets with measured depth · 15+ yards',pct(f.deepTargetShare)],
    ['Short share of targets with measured depth · ≤5 yards',pct(f.shortTargetShare)]]),
   ['Inside-10 targets per recorded game',n(f.inside10TargetsPerGame)],
   ['Largest other same-position target share',pct(f.samePositionTargetCompetitor)],
   ['Recent offensive snap share',pct(f.lastFourShare)]];
  const panel=document.createElement('section');panel.dataset.practicalRole=key;
  panel.innerHTML=`<h3>Role, opportunity quality and adaptability</h3><p>Observed ${esc(p.team)} usage through 2026 Week 11. Workload shares and rates use the same ${esc(p.recordedTeamGames)} games with recorded offense for this team. Recent snap share separately uses the last four played team games. ${p.multiTeam?'Multiple teams were observed; pre-arrival games are excluded from these workload denominators.':''} Recorded games can include partial roles; absence causes are unknown. Unobserved roles stay unavailable.</p><div class="table-wrap"><table style="table-layout:fixed;min-width:0"><colgroup><col style="width:70%"><col style="width:30%"></colgroup><tbody>${rows.map(([a,b])=>`<tr><th scope="row" style="white-space:normal;text-align:left">${esc(a)}</th><td style="white-space:normal">${esc(b)}</td></tr>`).join('')}</tbody></table></div><p>Goal-line access and conversion, role momentum, competition and protection interactions were tested against the current forecast and a plain calibration control. The source definitions and position safeguards were repaired after independent review. No numerical adjustment from the repair is active. These measurements do not establish a skill, health or opportunity bonus. Zero observed usage is not a medical diagnosis.</p><p><a href="team-environment.html#practical-repair">Inspect the independent reviews and corrected tests</a>.</p>`;
  box.append(panel);statePanel(panel,key);
 }
 function decorate(){
  if(!report)return;
  for(const [id,key]of [['detailBody',document.getElementById('detailBody')?.dataset.playerKey],['pbDetail',window.arcSelectedPlayerKey]]){
   const host=document.getElementById(id);if(!host||!key)continue;
   const old=host.querySelector('[data-environment-player]');if(old?.dataset.environmentPlayer===key){practicalPanel(old,key);continue;}old?.remove();
   const p=report.currentPlayers[key.split(':')[0]];if(!p)continue;
   const c=p.context,box=document.createElement('details');box.dataset.environmentPlayer=key;
   const rows=[['Offense · plays per game',n(c.teamPlays)],['Dropbacks per game',n(c.teamDropbacks)],
    ['Designed rushes per game',n(c.teamDesignedRushes)],['Passing share · dropbacks / plays',pct(c.teamPassShare)],
    ['Own defense · EPA allowed per play',n(c.defEpaAllowed,3)],['Trailing share of offensive plays',pct(c.trailingShare)],
    ['Hit-or-sack share of dropbacks',pct(c.hitSackRate)],['Sack share of dropbacks',pct(c.sackRate)],
    ['Consecutive-game OL top-five overlap',pct(c.lineOverlap)],['Weekly dropback spread · SD',n(c.teamDropbackSd)]];
   box.innerHTML=`<summary>Team defense, protection and opportunity</summary><p>Observed ${esc(p.team)} environment through 2026 Week 11. This is the origin team, not a verified 2027 destination. ${p.multiTeam?'Multiple origin-season teams make the dominant-team summary approximate.':''}</p><div class="table-wrap"><table><tbody>${rows.map(([label,value])=>`<tr><th scope="row">${label}</th><td>${value}</td></tr>`).join('')}</tbody></table></div><p>A weak own defense can shift play mix toward passing while reducing possessions. Protection failures can turn dropbacks into sacks or scrambles; extra dropbacks do not guarantee extra receiver targets. Line continuity and hit/sack outcomes are proxies, not direct blocking grades.</p><p>We tested effects on opportunity means, weekly variance and joint player scoring/game outcomes. The fixed environment candidate did not clear the disclosed forecast checks. No automatic defense bonus, line penalty or variance multiplier changes this player’s forecast. Shared teammate scenarios remain unvalidated.</p><p><a href="team-environment.html">Theory, tests and source reconciliation</a> · <a href="team-environment-review.json" download>Full measured evidence</a></p>`;
   host.append(box);practicalPanel(box,key);
  }
 }
 const summary='<details><summary>Team defense, protection and variance: new research</summary><p>We separate total opportunities, pass/run mix, protection outcomes and shared team uncertainty. The same-season game-script pattern is present, but the tested additions did not establish a reliable next-season player forecast improvement. <a href="team-environment.html">Inspect the study and the rookie source repair</a>.</p></details>';
 for(const id of ['evidence','continuous-research']){const host=document.getElementById(id);if(host)host.insertAdjacentHTML('beforeend',summary);}
 for(const id of ['detailBody','pbDetail']){const host=document.getElementById(id);if(host)new MutationObserver(decorate).observe(host,{childList:true,attributes:true,attributeFilter:['data-player-key']});}
 window.addEventListener('arc:board-render',decorate);window.addEventListener('arc:ddf-change',decorate);
 fetch('team-environment-review.json?v=32').then(r=>{if(!r.ok)throw Error('Environment evidence unavailable');return r.json();}).then(r=>{report=r;decorate();}).catch(()=>{});
 fetch('practical-repair-evidence.json?v=34').then(r=>{if(!r.ok)throw Error('Practical role evidence unavailable');return r.json();}).then(r=>{practical=r;decorate();}).catch(()=>{});
 fetch('player-state-evidence.json?v=36').then(r=>{if(!r.ok)throw Error('Player-state evidence unavailable');return r.json();}).then(r=>{playerState=r;decorate();}).catch(()=>{});
})();
