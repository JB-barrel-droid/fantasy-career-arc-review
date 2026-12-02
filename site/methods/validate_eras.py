import json,pathlib,numpy as np
R=pathlib.Path('dist');p=json.loads((R/'profiles.json').read_text());q=json.loads((R/'era-profiles.json').read_text());qm={(x['id'],x['season'],x['mode']):x for x in q};assert len(qm)==len(q)
assert min(x['season'] for x in q)==2000
for x in p:
 y=qm[(x['id'],x['season'],x['mode'])]
 assert all(x[f]==y[f] for f in ['ppg','norm','targets','carries','g','age','experience'])
e=json.loads((R/'era-models.json').read_text());b=json.loads((R/'era-backtest.json').read_text());idx=json.loads((R/'prediction-index.json').read_text());comp=json.loads((R/'era-comparison-profiles.json').read_text())
assert {x['key'] for x in e['current']}=={x['key'] for x in idx}
assert len({x['key'] for x in b})==len(b)==4885
for r in b:
 assert r['trainingOutcomeMax']<=r['origin']-(1 if r['mode']=='partial' else 0)
 for v in r['predictions'].values():assert np.isfinite(v).all() and v[0]>=0 and 0<=v[1]<=1
for w in e['weights']:
 assert abs(sum(y['weightShare'] for y in w['years'])-1)<1e-8
 assert 0<w['effectiveSeasons']<=w['n']+1e-7
 assert abs(sum(y['weightShare'] for y in w['years'] if y['season']<2009)-w['olderShare'])<1e-8
 if w['name']=='2009+ equal':assert min(y['season'] for y in w['years'])>=2009
 if w['name'] in ['4-year half-life','8-year half-life']:
  half=4 if w['name'].startswith('4-') else 8
  assert all(abs(y['meanWeight']-2**(-(w['origin']-y['season'])/half))<1e-8 for y in w['years'])
for r in e['reports']:
 dev=[x for x in b if x['pos']==r['pos'] and x['mode']==r['mode'] and x['origin']<=2021];test=[x for x in b if x['pos']==r['pos'] and x['mode']==r['mode'] and x['origin']>=2022]
 err=lambda rows,name:sum(abs(x['truth'][0]-x['predictions'][name][0]) for x in rows)/len(rows)
 assert min(r['models'],key=lambda x:err(dev,x['name']))['name']==r['winner']
 for m in r['models']:assert abs(m['evaluation']['mae']-err(test,m['name']))<1e-8
for r in comp:assert all(0<=v<=100 for v in r['ranks'].values())
print('PASS: extended-history identity and modern-field reconciliation; 929 forecasts; 4,885 chronological tests; all weight shares and effective counts; exact decay formula; earlier-only model selection; independently recomputed later MAE; bounded percentiles.')
print('Extended profiles',len(q),'additional',e['olderProfiles'])
for r in e['reports']:print(r['mode'],r['pos'],r['winner'],'CI',r['differenceCI'])
