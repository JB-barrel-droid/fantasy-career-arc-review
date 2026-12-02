import json,pathlib,warnings
import numpy as np
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
from threadpoolctl import threadpool_limits
threadpool_limits(limits=2);warnings.filterwarnings('ignore',category=RuntimeWarning)
R=pathlib.Path('.');P=json.loads((R/'dist/era-profiles.json').read_text());O={(r['id'],r['season']):r for r in json.loads((R/'dist/era-outcomes.json').read_text())}
F=['ppg','prevPPG','priorObserved','age','experience','availability','targets','carries','receptions','receivingMix','ypt','ypc','tdShare','draftlog','height','weight','forty','competition','competitorAge','teamPass','qbYpa','qbRun'];RF=['ppg','targets','carries','receptions','ypt','ypc','teamPass','qbYpa','qbRun'];EF=[2004,2011,2018,2021];IF=['age','availability','ppg','receivingMix'];ENV=['teamPass','qbYpa','qbRun']
X=np.array([[np.nan if p.get(f) is None else p[f] for f in F] for p in P]);Y=np.array([[O.get((p['id'],p['season']+1),{}).get('norm',0),O.get((p['id'],p['season']+1),{}).get('relevant',0)] for p in P]);years=np.array([p['season'] for p in P]);positions=np.array([p['pos'] for p in P]);modes=np.array([p['mode'] for p in P]);ids=np.array([p['id'] for p in P]);keys=[f"{p['id']}:{p['season']}:{p['mode']}" for p in P]
def role(p):
 if p['pos']=='RB':return 'Dual workload' if p['carries']>=12 and p['targets']>=3 else 'Carry-led' if p['carries']>=12 else 'Receiving-involved' if p['targets']>=3 else 'Limited / committee'
 if p['pos']=='QB':return 'High rushing usage' if p['carries']>=4 else 'Some rushing usage' if p['carries']>=2 else 'Low rushing usage'
 return 'High target volume' if p['targets']>=(7 if p['pos']=='WR' else 5) else 'Secondary target volume' if p['targets']>=3 else 'Low target volume'
roles=np.array([role(p) for p in P]);ranks=np.zeros((len(P),len(RF)));environments=np.zeros((len(P),len(ENV)));norms=[]
for mode in ['full','partial']:
 for pos in ['RB','WR','TE','QB']:
  for year in sorted(set(years)):
   ix=np.where((modes==mode)&(positions==pos)&(years==year))[0]
   if not len(ix):continue
   med={}
   for k,f in enumerate(RF):
    v=X[ix,F.index(f)];ranks[ix,k]=np.array([((v<z).sum()+.5*(v==z).sum())/len(v) for z in v]);med[f]=float(np.nanmedian(v))
   for k,f in enumerate(ENV):environments[ix,k]=float(np.nanmedian(X[ix,F.index(f)]))
   norms.append(dict(mode=mode,pos=pos,season=int(year),n=len(ix),median=med))
flags=np.column_stack([years>=e for e in EF]).astype(float);inter=np.column_stack([flags[:,j]*X[:,F.index(f)] for j in range(len(EF)) for f in IF]);eventX=np.column_stack([X,flags,inter]);rankX=np.column_stack([X,ranks])
# All configurations fixed before inspecting this experiment's later block.
configs=[dict(name='2009+ equal',start=2009,half=None,feature='raw',weight='time',expert=False),dict(name='2000+ equal',start=2000,half=None,feature='raw',weight='time',expert=False),dict(name='4-year half-life',start=2000,half=4,feature='raw',weight='time',expert=False),dict(name='8-year half-life',start=2000,half=8,feature='raw',weight='time',expert=False),dict(name='Within-era ranks',start=2000,half=None,feature='rank',weight='time',expert=False),dict(name='Rule-era interactions',start=2000,half=None,feature='event',weight='time',expert=False),dict(name='Ranks + 8-year decay',start=2000,half=8,feature='rank',weight='time',expert=False),dict(name='Environment weighting',start=2000,half=8,feature='rank',weight='environment',expert=False),dict(name='Boundary weighting',start=2000,half=8,feature='raw',weight='boundary',expert=False),dict(name='2009+ role pooling',start=2009,half=None,feature='raw',weight='time',expert=True),dict(name='2000+ role pooling',start=2000,half=None,feature='raw',weight='time',expert=True),dict(name='Era-aware role pooling',start=2000,half=8,feature='event',weight='time',expert=True)]
back=[];current=[];weightReports=[]
def clip(v):v=np.array(v);v[:,0]=np.maximum(v[:,0],0);v[:,1]=np.clip(v[:,1],0,1);return v

def fit(tr0,te,origin,conf):
 tr=tr0[years[tr0]>=conf['start']];data=rankX if conf['feature']=='rank' else eventX if conf['feature']=='event' else X
 imp=SimpleImputer(strategy='median',keep_empty_features=True);sc=StandardScaler();xt=sc.fit_transform(imp.fit_transform(data[tr]));xe=sc.transform(imp.transform(data[te]));w=np.ones(len(tr)) if conf['half'] is None else 2.**(-(origin-years[tr])/conf['half'])
 if conf['weight']=='boundary':w*=.5**np.sum(flags[tr]!=flags[te[0]],axis=1)
 if conf['weight']=='environment':
  env=environments[tr];unique=np.unique(env,axis=0);sd=unique.std(0);sd=np.where(sd<1e-5,1,sd);distance=np.mean(((env-environments[te[0]])/sd)**2,axis=1);w*=np.exp(-.5*distance)
 raww=w.copy();w=w/w.mean();model=Ridge(alpha=50).fit(xt,Y[tr],sample_weight=w);pred=model.predict(xe)
 if conf['expert']:
  for label in set(roles[te]):
   ix=np.where(roles[tr]==label)[0];jx=np.where(roles[te]==label)[0];ess=(w[ix].sum()**2)/(sum(w[ix]**2)) if len(ix) else 0
   if ess<80 or len(set(ids[tr[ix]]))<30:continue
   loc=Ridge(alpha=50).fit(xt[ix],Y[tr[ix]],sample_weight=w[ix]/w[ix].mean()).predict(xe[jx]);blend=ess/(ess+150);pred[jx]=blend*loc+(1-blend)*pred[jx]
 sums=[dict(season=int(y),n=int(sum(years[tr]==y)),meanWeight=float(raww[years[tr]==y].mean()),weightShare=float(w[years[tr]==y].sum()/w.sum())) for y in sorted(set(years[tr]))];details=dict(n=len(tr),players=len(set(ids[tr])),effectiveSeasons=float(w.sum()**2/sum(w**2)),olderShare=float(w[years[tr]<2009].sum()/w.sum()),years=sums)
 return clip(pred),details
for mode in ['full','partial']:
 for pos in ['RB','WR','TE','QB']:
  for origin in range(2017,2025):
   cutoff=origin-1 if mode=='partial' else origin;tr=np.where((modes==mode)&(positions==pos)&(years+1<=cutoff))[0];te=np.where((modes==mode)&(positions==pos)&(years==origin))[0];assert max(years[tr]+1)<=cutoff
   predictions={c['name']:fit(tr,te,origin,c)[0] for c in configs}
   for j,i in enumerate(te):back.append(dict(key=keys[i],id=ids[i],pos=pos,mode=mode,origin=origin,trainingOutcomeMax=int(max(years[tr]+1)),truth=Y[i].tolist(),predictions={name:v[j].tolist() for name,v in predictions.items()}))
  print('Era backtest',mode,pos,flush=True)
rng=np.random.default_rng(42);reports=[]
def metrics(rr,name):
 y=np.array([r['truth'] for r in rr]);v=np.array([r['predictions'][name] for r in rr]);return dict(mae=float(abs(y[:,0]-v[:,0]).mean()),brier=float(((y[:,1]-v[:,1])**2).mean()))
for mode in ['full','partial']:
 for pos in ['RB','WR','TE','QB']:
  dev=[r for r in back if r['mode']==mode and r['pos']==pos and r['origin']<=2021];test=[r for r in back if r['mode']==mode and r['pos']==pos and r['origin']>=2022];winner=min(configs,key=lambda c:metrics(dev,c['name'])['mae'])['name'];grouped={}
  for r in test:grouped.setdefault(r['id'],[]).append(abs(r['predictions'][winner][0]-r['truth'][0])-abs(r['predictions']['2009+ equal'][0]-r['truth'][0]))
  vals=np.array([[sum(v),len(v)] for v in grouped.values()]);draw=rng.integers(0,len(vals),(500,len(vals)));ss=vals[draw].sum(1);ci=np.quantile(ss[:,0]/ss[:,1],[.025,.975]).tolist();reports.append(dict(mode=mode,pos=pos,winner=winner,developmentN=len(dev),evaluationN=len(test),players=len(grouped),differenceCI=ci,models=[dict(name=c['name'],development=metrics(dev,c['name']),evaluation=metrics(test,c['name'])) for c in configs]))
  for origin in ([2024,2025] if mode=='full' else [2026]):
   cutoff=min(origin-1 if mode=='partial' else origin,2025);tr=np.where((modes==mode)&(positions==pos)&(years+1<=cutoff))[0];te=np.where((modes==mode)&(positions==pos)&(years==origin))[0];preds={}
   for c in configs:
    v,w=fit(tr,te,origin,c);preds[c['name']]=v;weightReports.append(dict(mode=mode,pos=pos,origin=origin,name=c['name'],**w))
   for j,i in enumerate(te):current.append(dict(key=keys[i],selected=winner,predictions={n:v[j].tolist() for n,v in preds.items()},ranks={f:round(float(ranks[i,k])*100,1) for k,f in enumerate(RF)}))
  print('Era selected',mode,pos,winner,'later delta',metrics(test,winner)['mae']-metrics(test,'2009+ equal')['mae'],flush=True)
(R/'dist/era-models.json').write_text(json.dumps(dict(configs=configs,features=F,rankFeatures=RF,eventYears=EF,interactionFeatures=IF,environmentFeatures=ENV,reports=reports,current=current,weights=weightReports,norms=norms,profileCount=len(P),olderProfiles=int(sum(years<2009))),separators=(',',':'),allow_nan=False));(R/'dist/era-backtest.json').write_text(json.dumps(back,separators=(',',':'),allow_nan=False));print('Saved era experiment',len(back),len(current))

comparison=[dict(key=keys[i],name=p['name'],pos=p['pos'],season=p['season'],mode=p['mode'],age=p['age'],ppg=p['ppg'],targets=p['targets'],carries=p['carries'],weight=p['weight'],forty=p['forty'],ranks={f:round(float(ranks[i,k])*100,1) for k,f in enumerate(RF)}) for i,p in enumerate(P) if p['season']<2009 or keys[i] in {r['key'] for r in current}]
(R/'dist/era-comparison-profiles.json').write_text(json.dumps(comparison,separators=(',',':'),allow_nan=False))
