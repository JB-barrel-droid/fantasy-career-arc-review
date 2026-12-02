import pathlib,json,numpy as np
ROOT=pathlib.Path(__file__).parent
P=json.loads((ROOT/'dist/profiles.json').read_text());O=json.loads((ROOT/'dist/outcomes.json').read_text());lookup={(r['id'],r['season']):r for r in O}
GROUPS={'Production':['ppg','prevPPG','priorObserved'],'Age & experience':['age','experience'],'Availability':['availability'],'Usage & style':['targets','carries','receivingMix','ypt','ypc'],'TD dependence':['tdShare'],'Draft & body':['draftlog','height','weight','forty'],'Competition':['competition','competitorAge','competitorDraft'],'QB & offense':['teamPass','qbYpa','qbRun']}
WEIGHTS={'Production':3,'Age & experience':1,'Availability':1,'Usage & style':1,'TD dependence':.5,'Draft & body':.5,'Competition':.5,'QB & offense':.5}
BASE=['Production','Age & experience','Availability'];ALL=list(GROUPS)
F=[f for fs in GROUPS.values() for f in fs];gi={g:[F.index(f) for f in fs] for g,fs in GROUPS.items()}
X=np.array([[np.nan if r.get(f) is None else r[f] for f in F] for r in P]);ids=np.array([r['id'] for r in P]);years=np.array([r['season'] for r in P]);pos=np.array([r['pos'] for r in P]);modes=np.array([r['mode'] for r in P]);K=40

def target(r,h=1):
 o=lookup.get((r['id'],r['season']+h));return {'norm':o['norm'] if o else 0,'ppg':o['ppg'] if o else None,'g':o['g'] if o else 0,'relevant':o['relevant'] if o else 0,'change':('up' if o and o['norm']>r['norm']*1.2 else 'hold' if o and o['norm']>=r['norm']*.8 else 'down')}

def prepare(train):
 mat=X[train];med=np.nanmedian(mat,axis=0);med=np.nan_to_num(med,nan=0);mat=np.where(np.isnan(mat),med,mat);sd=mat.std(0);sd=np.where(sd<.05,1,sd);return mat,med,sd

def pick(dist,train,pid):
 order=np.argsort(dist);seen={pid};chosen=[]
 for j in order:
  ix=train[j]
  if ids[ix] in seen:continue
  seen.add(ids[ix]);chosen.append(int(ix))
  if len(chosen)==K:break
 return chosen

def distances(i,train,prep):
 mat,med,sd=prep;z=np.where(np.isnan(X[i]),med,X[i]);dd=((mat-z)/sd)**2
 return {g:dd[:,cols].mean(1)*WEIGHTS[g] for g,cols in gi.items()}

def summarize(chosen,h=1):
 oo=[target(P[i],h) for i in chosen];v=[o['norm'] for o in oo];rate=lambda k:float(np.mean([o[k] for o in oo]));return {'n':len(oo),'q10':float(np.quantile(v,.1)),'q25':float(np.quantile(v,.25)),'median':float(np.median(v)),'q75':float(np.quantile(v,.75)),'q90':float(np.quantile(v,.9)),'mean':float(np.mean(v)),'relevant':rate('relevant'),'games':rate('g'),'up':sum(o['change']=='up' for o in oo)/len(oo),'hold':sum(o['change']=='hold' for o in oo)/len(oo),'down':sum(o['change']=='down' for o in oo)/len(oo),'ppg':float(np.mean([o['ppg'] for o in oo if o['g']>=4])) if any(o['g']>=4 for o in oo) else None}

validation=[];predictions=[]
for mode in ['full','partial']:
 for pp in ['RB','WR','TE','QB']:
  for y in range(2017,2025):
   tr=np.where((modes==mode)&(pos==pp)&(years+1<=(y-1 if mode=='partial' else y)))[0];te=np.where((modes==mode)&(pos==pp)&(years==y))[0];prep=prepare(tr)
   for i in te:
    d=distances(i,tr,prep);full=sum(d.values());truth=target(P[i]);row={'id':ids[i],'pos':pp,'mode':mode,'origin':y,'truth':truth['norm'],'event':truth['relevant'],'last':P[i]['norm']}
    sets={'full':ALL,'baseline':BASE,**{'without '+g:[x for x in ALL if x!=g] for g in ALL}}
    for key,gg in sets.items():
     chosen=pick(sum(d[g] for g in gg),tr,ids[i]);out=[target(P[j]) for j in chosen];row[key]=float(np.mean([o['norm'] for o in out]))
     if key in ['full','baseline']:row[key+'Prob']=float(np.mean([o['relevant'] for o in out]))
     if key=='full':
      vals=[o['norm'] for o in out];row['lo']=float(np.quantile(vals,.1));row['hi']=float(np.quantile(vals,.9))
    validation.append(row)
  print('Backtest',mode,pp,flush=True)
# Store predictions for complete 2024/2025 and partial 2026; compare historical knowledge only.
for mode,y in [('full',2024),('full',2025),('partial',2026)]:
 for pp in ['RB','WR','TE','QB']:
  subjects=np.where((modes==mode)&(pos==pp)&(years==y))[0]
  for h in [1,2,3]:
   tr=np.where((modes==mode)&(pos==pp)&(years+h<=min(y,2025)))[0];prep=prepare(tr)
   for i in subjects:
    d=distances(i,tr,prep);chosen=pick(sum(d.values()),tr,ids[i]);base=pick(sum(d[g] for g in BASE),tr,ids[i]);summary=summarize(chosen,h)
    if h==1:
     record={'key':f'{ids[i]}:{y}:{mode}','profile':P[i],'horizons':[],'baseline':summarize(base,h),'comparables':[],'sensitivity':[]}
     for ix in chosen:
      rr=P[ix];record['comparables'].append({'profile':rr,'outcomes':[target(rr,hh) if rr['season']+hh<=min(y,2025) else None for hh in [1,2,3]]})
     for g in ALL:
      cc=pick(sum(d[x] for x in ALL if x!=g),tr,ids[i]);ss=summarize(cc);record['sensitivity'].append({'group':g,'delta':ss['relevant']-summary['relevant'],'meanDelta':ss['mean']-summary['mean']})
     predictions.append(record)
    record=next(r for r in reversed(predictions) if r['key']==f'{ids[i]}:{y}:{mode}')
    record['horizons'].append({'year':y+h,**summary})
  print('Projected',mode,y,pp,flush=True)

# Exploratory covariate studies, with player-cluster bootstrap intervals.
orig=[r for r in P if r['mode']=='full' and r['season']<=2024]
studies=[
 ('receiving','RB','Does receiving work help a back stay relevant?',lambda r:24<=r['age']<=28 and 8<=r['ppg']<16,lambda r:r['receptions']>=3,lambda r:r['receptions']<1,'3+ catches/game','Under 1 catch/game','relevant','RBs aged 24–28, 8–16 PPR points per recorded game.','Receiving usage can be both a skill signal and a role signal. These cohorts still differ in team, talent, and health.'),
 ('aging','RB','How much does the same scoring level hide age risk?',lambda r:8<=r['ppg']<16,lambda r:r['age']<=25,lambda r:r['age']>=28,'Age 25 or younger','Age 28 or older','relevant','RBs with 8–16 PPR points per recorded game.','This compares similar scoring bands, not identical players. Older survivors are selected; age is not a causal treatment.'),
 ('touchdowns','WR','Does a touchdown-heavy season carry more downside?',lambda r:8<=r['ppg']<16,lambda r:r['tdShare']>=.30,lambda r:r['tdShare']<.15,'30%+ points from TDs','Under 15% from TDs','down','WRs with 8–16 PPR points per recorded game.','Decline is a fall of more than 20% in schedule-normalized season points. The comparison cannot separate TD luck from role quality.'),
 ('rookies','WR','Does pedigree matter after a quiet rookie year?',lambda r:r['experience']==1 and r['ppg']<10 and r['pick'] is not None,lambda r:r['pick']<=64,lambda r:r['pick']>64,'Drafted in top 64','Drafted after pick 64','relevant','Drafted rookie WRs below 10 PPR points/game, with at least six offensive-stat games and 20 opportunities.','This excludes rookies without enough recorded opportunity. It is not a hit rate for all drafted receivers.'),
 ('teusage','TE','At tight end, does opportunity separate similar scorers?',lambda r:6<=r['ppg']<12,lambda r:r['targets']>=5,lambda r:r['targets']<5,'5+ targets/game','Under 5 targets/game','relevant','TEs with 6–12 PPR points per recorded game.','Targets are observed opportunity, not routes. Receiving deployment and quarterback quality remain potential confounders.'),
 ('qbrun','QB','Do rushing quarterbacks keep a fantasy advantage?',lambda r:14<=r['ppg']<22,lambda r:r['carries']>=4,lambda r:r['carries']<2,'4+ carries/game','Under 2 carries/game','relevant','QBs with 14–22 PPR points per recorded game.','Carries include scrambles and kneels; they are a coarse style proxy, not a measure of designed rushing.')]
rng=np.random.default_rng(42)
def event(r,key):
 o=target(r);return int(o['change']=='down') if key=='down' else o['relevant']
def interval(rr,key):
 by={}
 for r in rr:
  v=by.setdefault(r['id'],[0,0]);v[0]+=event(r,key);v[1]+=1
 arr=np.array(list(by.values()));draws=rng.integers(0,len(arr),size=(500,len(arr)));ss=arr[draws].sum(1);return np.quantile(ss[:,0]/ss[:,1],[.025,.975]).tolist()
results=[]
for key,pp,title,eligible,fa,fb,la,lb,ev,definition,caveat in studies:
 cohorts=[[r for r in orig if r['pos']==pp and eligible(r) and f(r)] for f in [fa,fb]]
 out={'id':key,'pos':pp,'title':title,'event':ev,'definition':definition,'caveat':caveat,'groups':[]}
 for rr,label in zip(cohorts,[la,lb]):
  hits=sum(event(r,ev) for r in rr);examples=[]
  # Deterministic most recent example of both event and counterexample, unique players.
  for val in [1,0]:
   ex=next((r for r in sorted(rr,key=lambda x:(-x['season'],x['name'])) if event(r,ev)==val),None)
   if ex:examples.append({'name':ex['name'],'year':ex['season'],'ppg':ex['ppg'],'next':target(ex),'event':val})
  out['groups'].append({'label':label,'n':len(rr),'players':len(set(r['id'] for r in rr)),'hits':hits,'rate':hits/len(rr),'ci':interval(rr,ev),'examples':examples,'rows':[{'id':r['id'],'name':r['name'],'year':r['season'],'ppg':r['ppg'],'age':r['age'],'next':target(r)} for r in rr]})
 out['difference']=out['groups'][0]['rate']-out['groups'][1]['rate'];results.append(out)
 print(key,[(g['n'],round(g['rate'],3)) for g in out['groups']],flush=True)

def metric(v):
 truth=np.array([r['truth'] for r in v]);ev=np.array([r['event'] for r in v]);out={'n':len(v),'players':len(set(r['id'] for r in v))}
 for k in ['full','baseline','last']:
  out[k+'MAE']=float(np.mean(np.abs(np.array([r[k] for r in v])-truth)))
 for k in ['full','baseline']:out[k+'Brier']=float(np.mean((np.array([r[k+'Prob'] for r in v])-ev)**2))
 out['coverage']=float(np.mean([(r['lo']<=r['truth']<=r['hi']) for r in v]));out['ablation']=[{'group':g,'maeDifference':float(np.mean(np.abs(np.array([r['without '+g] for r in v])-truth)))-out['fullMAE']} for g in ALL]
 out['calibration']=[]
 for lo,hi in [(0,.2),(.2,.4),(.4,.6),(.6,.8),(.8,1.01)]:
  vv=[r for r in v if lo<=r['fullProb']<hi]
  if vv:out['calibration'].append({'label':f'{int(lo*100)}–{min(100,int(hi*100))}%','n':len(vv),'predicted':float(np.mean([r['fullProb'] for r in vv])),'actual':float(np.mean([r['event'] for r in vv]))})
 return out
report=[]
for mode in ['full','partial']:
 for pp in ['All','RB','WR','TE','QB']:
  v=[r for r in validation if r['mode']==mode and (pp=='All' or r['pos']==pp)];report.append({'mode':mode,'pos':pp,**metric(v)})
nulls={g:{f:sum(r.get(f) is None for r in P)/len(P) for f in fs} for g,fs in GROUPS.items()}
(ROOT/'dist/model.json').write_text(json.dumps({'version':'ARC-1','k':K,'groups':GROUPS,'weights':WEIGHTS,'predictions':predictions,'validation':report,'studies':results,'missingness':nulls},separators=(',',':')))
(ROOT/'dist/backtest.json').write_text(json.dumps(validation,separators=(',',':')))
print('SUMMARY',json.dumps([r for r in report if r['pos']=='All']))
