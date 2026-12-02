(()=>{
 const board=document.getElementById('projection-board'),controls=board.querySelector(':scope > .controls');
 const extra=document.createElement('details');extra.className='mobile-filter-panel';extra.innerHTML='<summary>Role & outlook filters</summary><div class="controls"></div>';
 for(const id of ['pbRole','pbOutlook'])extra.querySelector('.controls').append(document.getElementById(id).closest('label'));
 controls.after(extra);
 const order=document.createElement('label');order.innerHTML='Order<select id="pbDirection"><option value="desc">Descending</option><option value="asc">Ascending</option></select>';controls.append(order);
 document.getElementById('pbDirection').onchange=e=>window.dispatchEvent(new CustomEvent('arc:sort-direction',{detail:e.target.value}));
 for(const o of document.getElementById('pbSort').options)o.textContent=o.textContent.replace(/ · (highest|widest|youngest)$/,'').replace(' · A–Z','').replace('Season range','Season range width');
 const updateFilters=()=>{const names=['pbRole','pbOutlook'].map(id=>document.getElementById(id).value).filter(v=>v!=='all');extra.querySelector('summary').textContent=names.length?'Role & outlook · '+names.join(' · '):'Role & outlook filters';};
 ['pbRole','pbOutlook'].forEach(id=>document.getElementById(id).addEventListener('change',updateFilters));document.getElementById('pbReset').addEventListener('click',updateFilters);
 const hint=document.createElement('p');hint.className='table-scroll-hint';hint.id='tableHelp';hint.textContent='Tap a column heading to sort; tap again to reverse. Season range sorts by width. Swipe sideways for more columns.';board.querySelector('.pb-table-wrap').before(hint);
 const wrap=board.querySelector('.pb-table-wrap');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Sortable player comparison');wrap.setAttribute('aria-describedby','tableHelp');
 // Mark research-table scroll containers for keyboard access, including tables loaded later.
 function scrollRegions(){document.querySelectorAll('.table-wrap').forEach(w=>{if(w.hasAttribute('tabindex'))return;w.tabIndex=0;w.setAttribute('role','region');w.setAttribute('aria-label','Scrollable research table');});}
 new MutationObserver(scrollRegions).observe(document.body,{childList:true,subtree:true});scrollRegions();
})();
