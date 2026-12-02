import json,pathlib,math,pandas as pd
p=pathlib.Path('dist');m=json.loads((p/'model.json').read_text());out=p/'predictions';out.mkdir(exist_ok=True)
index=[]
for i,r in enumerate(m.pop('predictions')):
 r['file']=f'predictions/{i}.json';index.append({'file':r['file'],'key':r['key'],'name':r['profile']['name'],'pos':r['profile']['pos'],'season':r['profile']['season'],'mode':r['profile']['mode'],'ppr':r['profile']['ppr'],'ppg':r['profile']['ppg']})
 (out/f'{i}.json').write_text(json.dumps(r,separators=(',',':')))
(p/'model-meta.json').write_text(json.dumps(m,separators=(',',':')));(p/'prediction-index.json').write_text(json.dumps(index,separators=(',',':')))
# Full payload retained locally as an analysis intermediate; split files power the site.
(p/'model.json').replace(pathlib.Path('.cache/model.json'))
O=json.loads((p/'outcomes.json').read_text());lookup={(r['id'],r['season']):r for r in O}
d=pd.read_csv('.cache/draft_picks.csv',low_memory=False);players=pd.read_csv('.cache/players.csv',low_memory=False);idmap=dict(zip(players.pfr_id,players.gsis_id));rr=[]
for _,r in d[(d.season>=2009)&(d.season<=2025)&d.position.isin(['RB','WR','TE','QB'])].iterrows():
 pid=r.gsis_id if pd.notna(r.gsis_id) else idmap.get(r.pfr_player_id)
 age=None if pd.isna(r.age) else float(r.age)
 if age is None:continue
 outcome=lookup.get((pid,int(r.season)))
 rr.append({'name':r.pfr_player_name,'pos':r.position,'year':int(r.season),'pick':int(r['pick']),'age':age,'matched':bool(pid),'total':outcome['norm'] if outcome else 0,'relevant':outcome['relevant'] if outcome else 0,'games':outcome['g'] if outcome else 0})
(p/'rookie-cohorts.json').write_text(json.dumps(rr,separators=(',',':')))
print('Split',len(index),'profiles; rookie records',len(rr),'unmatched',sum(not r['matched'] for r in rr))
