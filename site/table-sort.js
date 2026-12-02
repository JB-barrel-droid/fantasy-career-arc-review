/* Shared comparator: missing values remain last in either direction. */
(()=>{
 const missing=v=>v==null||v===''||(typeof v==='number'&&!Number.isFinite(v));
 const collator=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
 const compare=(a,b,direction='asc')=>{if(missing(a)||missing(b))return missing(a)===missing(b)?0:missing(a)?1:-1;return (typeof a==='number'&&typeof b==='number'?a-b:collator.compare(String(a),String(b)))*(direction==='asc'?1:-1);};
 const parse=text=>{const t=text.trim().replace(/\u2212/g,'-');if(/^(?:—|–|-|N\/A|unknown|unavailable|none)?$/i.test(t))return null;const m=t.replace(/[$,]/g,'').match(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)/);return m?Number(m[0]):t;};
 if(typeof window!=='undefined')window.arcTableSort={compare,parse};
 if(typeof module!=='undefined')module.exports={compare,parse};
 if(typeof document==='undefined')return;
 const keys=['name','role','ppg','mean','width','sd','median','age','perTeamGame','relevant','down','ddf','projectedDdf','draftValue'];
 function enhance(){
  document.querySelectorAll('table').forEach(table=>{
   const header=table.tHead?.rows[0]||table.rows[0];if(!header||header.cells.length<1||table.rows.length<2)return;
   [...header.cells].forEach((th,i)=>{
    if(th.dataset.sortReady||th.colSpan>1||th.rowSpan>1||th.querySelector('button,input,select'))return;
    if(th.tagName!=='TH')return;
    const label=th.textContent.trim().replace(/\s+/g,' ');if(!label)return;
    th.dataset.sortReady='true';th.dataset.sortLabel=label;th.setAttribute('aria-sort','none');
    const button=document.createElement('button');button.type='button';button.className='column-sort';button.title=table.id==='pbTable'&&keys[i]==='width'?'Sort by season range width (P90 minus P10)':'Sort this column. Numeric ranges use their lower endpoint.';
    while(th.firstChild)button.append(th.firstChild);const status=document.createElement('span');status.className='sort-status';status.setAttribute('aria-hidden','true');button.append(status);th.append(button);
    button.addEventListener('click',()=>{
     if(table.id==='pbTable'){window.arcSortPlayers?.(keys[i]);return;}
     const direction=th.getAttribute('aria-sort')==='ascending'?'desc':'asc';
     [...header.cells].forEach(c=>{c.setAttribute('aria-sort',c===th?(direction==='asc'?'ascending':'descending'):'none');const s=c.querySelector('.sort-status');if(s)s.textContent=c===th?(direction==='asc'?'Asc':'Desc'):'';});
     for(const body of table.tBodies){const rs=[...body.rows].filter(r=>r!==header);if(!rs.length)continue;
      const value=r=>{let column=0;for(const cell of r.cells){if(i>=column&&i<column+cell.colSpan)return cell.colSpan===1?parse(cell.textContent):null;column+=cell.colSpan;}return null;};
      rs.map((r,j)=>({r,j,v:value(r)})).sort((a,b)=>compare(a.v,b.v,direction)||a.j-b.j).forEach(x=>body.append(x.r));
     }
     document.getElementById('tableSortAnnouncement').textContent=`${label}: ${direction==='asc'?'ascending':'descending'}.`;
    });
   });
  });
  syncBoard();
 }
 function syncBoard(){const state=window.arcPlayerSortState;if(!state)return;document.querySelectorAll('#pbTable thead th').forEach((th,i)=>{const yes=keys[i]===state.key;th.setAttribute('aria-sort',yes?(state.direction==='asc'?'ascending':'descending'):'none');const st=th.querySelector('.sort-status'),text=yes?(state.direction==='asc'?'Asc':'Desc'):'';if(st&&st.textContent!==text)st.textContent=text;});}
 const announcement=document.createElement('p');announcement.id='tableSortAnnouncement';announcement.className='pb-sr';announcement.setAttribute('role','status');document.body.append(announcement);
 let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;enhance();});}).observe(document.querySelector('main'),{childList:true,subtree:true});
 // Player modals are outside main and create evidence tables on demand.
 new MutationObserver(()=>enhance()).observe(document.getElementById('pbDetail'),{childList:true,subtree:true});
 window.addEventListener('arc:board-render',syncBoard);enhance();
})();
