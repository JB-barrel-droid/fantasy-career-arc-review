import json,pathlib,pandas as pd,numpy as np
R=pathlib.Path('.');P=json.loads((R/'dist/profiles.json').read_text());C=pd.read_csv('.cache/combine.csv').drop_duplicates('pfr_id',keep='last');players=pd.read_csv('.cache/players.csv');pm=dict(zip(players.gsis_id,players.pfr_id));cm=C.set_index('pfr_id');rows=[]
def num(x):return None if pd.isna(x) else round(float(x),3)
for y in range(2009,2027):
 d=pd.read_csv(f'.cache/weekly_{y}.csv',low_memory=False);d=d[d.season_type=='REG']
 for mode in ['full','partial']:
  if y==2026 and mode=='full':continue
  dd=d[d.week<=11] if mode=='partial' else d
  cols=['targets','receptions','receiving_air_yards','receiving_yards_after_catch','attempts','passing_air_yards']
  agg=dd.groupby('player_id')[cols].sum(min_count=1)
  for p in [x for x in P if x['season']==y and x['mode']==mode]:
   a=agg.loc[p['id']];co=cm.loc[pm.get(p['id'])] if pm.get(p['id']) in cm.index else None
   if co is not None and co.season>y:co=None
   tests={f:num(co[f]) if co is not None else None for f in ['forty','vertical','broad_jump','cone','shuttle','bench']}
   pct={}
   for f,v in tests.items():
    ref=C[(C.pos==p['pos'])&(C.season<=y)][f].dropna()
    pct[f]=None if v is None or len(ref)<20 else round(100*((ref>v).sum()+.5*(ref==v).sum())/len(ref) if f in ['forty','cone','shuttle'] else 100*((ref<v).sum()+.5*(ref==v).sum())/len(ref),1)
   depth=num(a.receiving_air_yards/a.targets) if a.targets>=20 and dd.receiving_air_yards.abs().sum()>0 else None
   yac=num(a.receiving_yards_after_catch/a.receptions) if a.receptions>=10 and dd.receiving_yards_after_catch.abs().sum()>0 else None
   passdepth=num(a.passing_air_yards/a.attempts) if a.attempts>=50 and dd.passing_air_yards.abs().sum()>0 else None
   if p['pos']=='RB':role='Dual workload' if p['carries']>=12 and p['targets']>=3 else 'Carry-led' if p['carries']>=12 else 'Receiving-involved' if p['targets']>=3 else 'Limited / committee'
   elif p['pos'] in ['WR','TE']:role='High target volume' if p['targets']>=(7 if p['pos']=='WR' else 5) else 'Secondary target volume' if p['targets']>=3 else 'Low target volume'
   else:role='High rushing usage' if p['carries']>=4 else 'Some rushing usage' if p['carries']>=2 else 'Low rushing usage'
   ref=C[(C.pos==p['pos'])&(C.season<=y)].wt.dropna();w=p['weight'];mass='Unknown' if w is None else 'Lighter third' if w<ref.quantile(1/3) else 'Heavier third' if w>ref.quantile(2/3) else 'Middle third'
   rows.append(dict(key=f"{p['id']}:{y}:{mode}",id=p['id'],name=p['name'],pos=p['pos'],season=y,mode=mode,age=p['age'],ppg=p['ppg'],role=role,mass=mass,height=p['height'],weight=w,combineYear=int(co.season) if co is not None else None,tests=tests,percentiles=pct,adot=depth,yac=yac,passDepth=passdepth,targets=p['targets'],carries=p['carries']))
 print(y,flush=True)
assert len(rows)==len(P)
assert all(all(v is None or 0<=v<=100 for v in r['percentiles'].values()) for r in rows)
(R/'dist/archetypes.json').write_text(json.dumps(rows,separators=(',',':'),allow_nan=False))
print('Classified',len(rows),'profiles')
