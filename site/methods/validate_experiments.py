import pathlib,json,numpy as np
p=pathlib.Path('dist');a=json.loads((p/'archetypes.json').read_text());c=json.loads((p/'context.json').read_text());e=json.loads((p/'experiments.json').read_text());b=json.loads((p/'experiment-backtest.json').read_text());idx=json.loads((p/'prediction-index.json').read_text());keys={x['key'] for x in a}
assert len(keys)==len(a)==len(c)==10497
assert {x['key'] for x in c}==keys
assert {x['key'] for x in e['current']}=={x['key'] for x in idx}
assert len({x['key'] for x in b})==len(b)==4885
for x in a:
 assert x['combineYear'] is None or x['combineYear']<=x['season']
 assert all(v is None or 0<=v<=100 for v in x['percentiles'].values())
for x in c:
 for f in ['olTop5Share','olWeekOverlap','passPlayShare','rbTargetShare','catchRate','sackRate']:assert x[f] is None or 0<=x[f]<=1,(x['key'],f)
for r in e['reports']:
 d=[x for x in b if x['mode']==r['mode'] and x['pos']==r['pos'] and x['origin']<=2021];t=[x for x in b if x['mode']==r['mode'] and x['pos']==r['pos'] and x['origin']>=2022]
 err=lambda rr,n:sum(abs(x['predictions'][n][0]-x['truth'][0]) for x in rr)/len(rr)
 assert min(r['models'],key=lambda m:err(d,m['name']))['name']==r['winner']
 for m in r['models']:assert abs(err(t,m['name'])-m['evaluation']['mae'])<1e-8
for row in b+e['current']:
 for v in row['predictions'].values():assert all(np.isfinite(v)) and v[0]>=0 and 0<=v[1]<=1
print('PASS: 10,497 classifications/context rows; 929 forecast keys; 4,885 unique backtests; as-of combine dates; bounded metrics; development-only selection; independently recomputed evaluation MAE.')
for r in e['reports']:print(r['mode'],r['pos'],r['winner'],'difference CI',r['differenceCI'])
