(()=>{
 const pages={
  rates:{title:'Separate scoring from participation.',description:'Compare new 2027 estimates, understand where they improve, and inspect why their uncertainty still needs work.',ids:['rate-lab']},
  players:{title:'Explore 2027 player outcomes.',description:'Compare scoring potential and uncertainty. Open a player to see which historical outcomes drive the forecast.',ids:['projection-board']},
  learn:{title:'Learn what carries forward.',description:'Explore patterns, counterexamples, and the questions worth asking before a draft.',ids:['discover','factors','roster']},
  lab:{title:'Investigate a player’s career arc.',description:'Compare historical snapshots, physical profiles, receiving roles, and offensive context.',ids:['player-lab','archetypes','environment-lab','rookies']},
  models:{title:'Does the extra complexity help?',description:'Inspect out-of-time tests, alternative models, and comparisons across football eras.',ids:['continuous-research','model-workshop','era-bridge','validation']},
  recovery:{title:'Separate returning from recovering.',description:'Read injury-specific evidence with its denominator, treatment context, and limitations intact.',ids:['injury-lab']},
  methods:{title:'Know what the numbers mean.',description:'Definitions, coverage, scoring assumptions, source data, and reproducible methods.',ids:['method']}
 };
 const byId=id=>document.getElementById(id),owner=id=>Object.keys(pages).find(k=>pages[k].ids.includes(id));
 const nav=document.querySelector('header nav');nav.innerHTML='<a href="draft.html">Draft values</a><a href="players.html" data-page="players">Players</a><a href="learn.html" data-page="learn">Learn</a><a href="lab.html" data-page="lab">Research</a><a href="methods.html" data-page="methods">Methods</a>';
 document.querySelector('header .logo')?.setAttribute('href','players.html');
 document.querySelector('.skip-link').href='#page-title';
 const head=document.createElement('div');head.className='arc-page-head';head.innerHTML='<div class="eyebrow">ARC · FANTASY CAREER RESEARCH</div><h1 id="page-title" tabindex="-1"></h1><p id="page-description"></p><nav id="research-pages" aria-label="Research pages"><a href="lab.html" data-page="lab">Player lab</a><a href="models.html" data-page="models">Model tests</a><a href="rates.html" data-page="rates">Forecast lab</a><a href="recovery.html" data-page="recovery">Injury recovery</a></nav><nav id="page-sections" aria-label="On this page"></nav>';
 document.querySelector('main').prepend(head);
 const board=byId('projection-board');board.querySelector('.section-head h2').textContent='Compare players';board.querySelector('.section-head p').textContent='272 veteran forecasts + 20 named rookie scenarios. Table for comparison; cards for browsing.';
 board.querySelector('caption').textContent='2027 full-PPR veteran projections and named rookie draft scenarios, with projected 2027 DDF model values and separate 2026 DDF references. Open a player for evidence.';
 const sortNames={ddf:'DDF reference value · highest',ppg:'Active PPG · highest',perTeamGame:'Points / 17 · highest',mean:'Season points · highest',sd:'Season spread (SD) · widest',width:'Season range · widest',median:'Median season points · highest',relevant:'Top-finish frequency · highest',down:'Decline frequency · highest',age:'2027 age · youngest',name:'Name · A–Z'};for(const o of byId('pbSort').options)o.textContent=sortNames[o.value]||o.textContent;
 const glossary=document.createElement('details');glossary.className='number-guide';glossary.innerHTML='<summary>How to read the numbers</summary><div class="number-guide-grid"><article><h3>Active PPG</h3><p>Average full-PPR points per recorded offensive-stat game among historical comparisons with 4+ games next season. Early exits are excluded.</p></article><article><h3>Season points & range</h3><p>Mean and middle 80% of all historical season totals, including zero outcomes, scaled to 17 team games. The range is in season points, not PPG.</p></article><article><h3>DDF value</h3><p>Projected DDF prices mean season scoring and paired games. Hindsight mean and P10–P90 reallocate seats and waiver lines after each simulated season is known; they are not ex ante returns or bid intervals. The 2026 reference is a separate trade-chart snapshot. Both follow your league settings. Neither is fantasy points; the projection is not a future market quote. A dash means unavailable.</p></article></div><p><b>More metrics</b> adds median, SD (outcome spread in season points), age, points / 17, and descriptive historical frequencies. These are research estimates, not calibrated personal probabilities.</p></details>';
 board.querySelector(':scope > .controls').before(glossary);
 for(const hint of board.querySelectorAll(':scope > p.small'))if(hint.textContent.startsWith('Start within'))hint.remove();
 const sectionNames={'continuous-research':'Model registry','discover':'Historical patterns','factors':'Factors to watch','roster':'Roster construction','player-lab':'Career comparisons','archetypes':'Build & role','environment-lab':'Offensive context','rookies':'Rookie cohorts','model-workshop':'Model approaches','era-bridge':'Across eras','validation':'Backtest results'};
 let active='';
 function show(page,hash='',push=false){
  if(!pages[page])page='players';active=page;document.body.dataset.page=page;const main=document.querySelector('main');for(const id of pages[page].ids){const section=byId(id);if(section)main.append(section);}
  for(const child of document.querySelector('main').children){if(child===head)continue;child.hidden=!pages[page].ids.includes(child.id);}
  byId('page-title').textContent=pages[page].title;byId('page-description').textContent=pages[page].description;document.title=`ARC | ${page==='players'?'2027 players':page==='lab'?'Player lab':page==='models'?'Model tests':page[0].toUpperCase()+page.slice(1)}`;
  const research=['lab','models','rates','recovery'].includes(page);byId('research-pages').hidden=!research;
  nav.querySelectorAll('a').forEach(a=>{const yes=a.dataset.page===(research?'lab':page);if(yes)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  byId('research-pages').querySelectorAll('a').forEach(a=>{if(a.dataset.page===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  byId('page-sections').innerHTML=pages[page].ids.length>1?pages[page].ids.map(id=>`<a href="#${id}">${sectionNames[id]||id}</a>`).join(''):'';
  if(push)history.pushState({page},'',page+'.html'+hash);
  if(hash&&!hash.startsWith('#forecast/'))byId(hash.slice(1))?.scrollIntoView({block:'start'});else if(!hash)window.scrollTo(0,0);
 }
 document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;
  const p=a.dataset.page||owner(u.hash.slice(1));if(!p)return;
  e.preventDefault();show(p,u.hash,true);byId('page-title').focus({preventScroll:true});
 });
 const route=()=>{const id=location.hash.slice(1),p=id.startsWith('forecast/')?'players':owner(id)||location.pathname.split('/').pop().replace('.html','');show(p,location.hash);};
 window.addEventListener('popstate',route);window.addEventListener('hashchange',()=>{const id=location.hash.slice(1),p=id.startsWith('forecast/')?'players':owner(id);if(p){show(p,location.hash);history.replaceState({page:p},'',p+'.html'+location.hash);}});
 route();
})();
