import pathlib,json,urllib.request,concurrent.futures,hashlib
import pandas as pd,numpy as np
R=pathlib.Path('.');P=json.loads((R/'dist/profiles.json').read_text());A=json.loads((R/'dist/archetypes.json').read_text());am={r['key']:r for r in A};manifest=[];records=[]
def load(y):
 p=R/f'.cache/snaps_{y}.csv';url=f'https://github.com/nflverse/nflverse-data/releases/download/snap_counts/snap_counts_{y}.csv'
 try:
  if not p.exists():p.write_bytes(urllib.request.urlopen(url,timeout=40).read())
  manifest.append(dict(year=y,url=url,sha256=hashlib.sha256(p.read_bytes()).hexdigest()));return y,pd.read_csv(p)
 except Exception as e:return y,None
snaps=dict(concurrent.futures.ThreadPoolExecutor(max_workers=6).map(load,range(2012,2027)))
players=pd.read_csv('.cache/players.csv');idmap=dict(zip(players.gsis_id,players.pfr_id));aliases={'STL':'LA','SD':'LAC','OAK':'LV'}
for y in range(2009,2027):
 d=pd.read_csv(f'.cache/weekly_{y}.csv',low_memory=False);d=d[d.season_type=='REG'];s=snaps.get(y)
 if s is not None:
  s=s[s.game_type=='REG'].copy();s['team']=s.team.replace(aliases)
 for mode in ['full','partial']:
  if y==2026 and mode=='full':continue
  dd=d[d.week<=11] if mode=='partial' else d;ss=s[s.week<=11] if mode=='partial' and s is not None else s
  team=dd.groupby('team')[['attempts','sacks_suffered','carries','targets','rushing_yards']].sum();rb=dd[dd.position=='RB'].groupby('team').targets.sum();agg=dd.groupby('player_id')[['receptions','targets']].sum();ctx={}
  if ss is not None:
   ol=ss[ss.position.isin(['T','G','C','OT','OG','LT','LG','RT','RG','OL'])]
   for t,g in ol.groupby('team'):
    sums=g.groupby('pfr_player_id').offense_snaps.sum().sort_values(ascending=False);weekly=[set(z.nlargest(5,'offense_snaps').pfr_player_id) for _,z in g.groupby('week',sort=True)];overlaps=[len(a&b)/5 for a,b in zip(weekly,weekly[1:]) if len(a)==5 and len(b)==5];ctx[t]={'olTop5Share':float(sums.head(5).sum()/sums.sum()) if sums.sum()>0 else None,'olWeekOverlap':float(np.mean(overlaps)) if overlaps else None}
  for p in [x for x in P if x['season']==y and x['mode']==mode]:
   t=p['team'];z=team.loc[t];drop=z.attempts+z.sacks_suffered;v=agg.loc[p['id']];aa=am[f"{p['id']}:{y}:{mode}"]
   ps=ss[ss.pfr_player_id==idmap.get(p['id'])].offense_snaps.sum() if ss is not None else 0
   r={'key':aa['key'],'passPlayShare':float(drop/max(drop+z.carries,1)),'sackRate':float(z.sacks_suffered/max(drop,1)),'rbTargetShare':float(rb.get(t,0)/max(z.targets,1)),'teamRushYpc':float(z.rushing_yards/max(z.carries,1)),'catchRate':float(v.receptions/v.targets) if v.targets>=20 else None,'targetsPerSnap':float(v.targets/ps) if ps>=100 else None,**ctx.get(aliases.get(t,t),{'olTop5Share':None,'olWeekOverlap':None})}
   if p['multiTeam']:r['olTop5Share']=r['olWeekOverlap']=None
   records.append(r)
 print('Context',y,flush=True)
(R/'dist/context.json').write_text(json.dumps(records,separators=(',',':'),allow_nan=False));(R/'dist/context-provenance.json').write_text(json.dumps(manifest,indent=2));print('Context profiles',len(records),'snap seasons',len(manifest))
