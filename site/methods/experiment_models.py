import json,pathlib,warnings
import numpy as np
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
from sklearn.ensemble import ExtraTreesRegressor,HistGradientBoostingRegressor
from sklearn.cluster import KMeans
warnings.filterwarnings('ignore',category=RuntimeWarning)
R=pathlib.Path('.');P=json.loads((R/'dist/profiles.json').read_text());A={r['key']:r for r in json.loads((R/'dist/archetypes.json').read_text())};C={r['key']:r for r in json.loads((R/'dist/context.json').read_text())};O={(r['id'],r['season']):r for r in json.loads((R/'dist/outcomes.json').read_text())}
base=['ppg','prevPPG','priorObserved','age','experience','availability'];features=base+['targets','carries','receptions','receivingMix','ypt','ypc','tdShare','draftlog','height','weight','forty','competition','competitorAge','teamPass','qbYpa','qbRun','adot','yac','passDepth','vertical','broad_jump','cone','shuttle','bench','catchRate','targetsPerSnap','passPlayShare','sackRate','rbTargetShare','teamRushYpc','olTop5Share','olWeekOverlap','season']
style=['targets','carries','receivingMix','weight','forty','adot','yac','passDepth','catchRate'];si=[features.index(f) for f in style];ci=[features.index(f) for f in ['passPlayShare','sackRate','rbTargetShare','teamRushYpc','olTop5Share','olWeekOverlap']]
keys=[f"{p['id']}:{p['season']}:{p['mode']}" for p in P];rows=[{**p,**A[k],**A[k]['tests'],**C[k]} for p,k in zip(P,keys)];X=np.array([[np.nan if r.get(f) is None else r[f] for f in features] for r in rows]);Y=np.array([[O.get((p['id'],p['season']+1),{}).get('norm',0),O.get((p['id'],p['season']+1),{}).get('relevant',0)] for p in P]);years=np.array([p['season'] for p in P]);positions=np.array([p['pos'] for p in P]);modes=np.array([p['mode'] for p in P]);roles=np.array([A[k]['role'] for k in keys]);ids=np.array([p['id'] for p in P]);names=['Simple ridge','Expanded ridge','Extra trees','Boosted trees','Role experts','Cluster experts','Recent ridge','Without context'];back=[];current=[];clusters=[]
def clip(v):v=np.array(v);v[:,0]=np.maximum(v[:,0],0);v[:,1]=np.clip(v[:,1],0,1);return v

def run(tr,te,origin):
 im=SimpleImputer(strategy='median',keep_empty_features=True);sc=StandardScaler();xt=sc.fit_transform(im.fit_transform(X[tr]));xe=sc.transform(im.transform(X[te]));y=Y[tr];pred={};ridge=Ridge(alpha=50).fit(xt,y);pred['Expanded ridge']=ridge.predict(xe);pred['Simple ridge']=Ridge(alpha=50).fit(xt[:,:6],y).predict(xe[:,:6]);pred['Extra trees']=ExtraTreesRegressor(n_estimators=100,min_samples_leaf=8,max_features=.8,random_state=42,n_jobs=2).fit(xt,y).predict(xe)
 pred['Boosted trees']=np.column_stack([HistGradientBoostingRegressor(max_iter=100,max_leaf_nodes=7,min_samples_leaf=25,l2_regularization=10,random_state=42).fit(xt,y[:,j]).predict(xe) for j in [0,1]])
 pred['Recent ridge']=Ridge(alpha=50).fit(xt,y,sample_weight=2.**(-(origin-years[tr])/4)).predict(xe);keep=[j for j in range(len(features)) if j not in ci];pred['Without context']=Ridge(alpha=50).fit(xt[:,keep],y).predict(xe[:,keep]);km=KMeans(n_clusters=4,random_state=42,n_init=10).fit(xt[:,si]);ct=km.labels_;ce=km.predict(xe[:,si]);supports={}
 for name,lt,le in [('Role experts',roles[tr],roles[te]),('Cluster experts',ct,ce)]:
  out=pred['Expanded ridge'].copy()
  for label in np.unique(lt):
   ix=np.where(lt==label)[0];jx=np.where(le==label)[0];people=len(set(ids[tr[ix]]));supports[str(label)]=[len(ix),people]
   if len(ix)<80 or people<30 or not len(jx):continue
   local=Ridge(alpha=50).fit(xt[ix],y[ix]).predict(xe[jx]);w=len(ix)/(len(ix)+150);out[jx]=w*local+(1-w)*out[jx]
  pred[name]=out
 return {k:clip(v) for k,v in pred.items()},ce,[{'cluster':int(c),'n':int(sum(ct==c)),'players':len(set(ids[tr[ct==c]])),'median':{f:float(np.nanmedian(X[tr[ct==c],features.index(f)])) if np.isfinite(X[tr[ct==c],features.index(f)]).any() else None for f in style}} for c in range(4)]
for mode in ['full','partial']:
 for pos in ['RB','WR','TE','QB']:
  for origin in range(2017,2025):
   tr=np.where((modes==mode)&(positions==pos)&(years+1<=(origin-1 if mode=='partial' else origin)))[0];te=np.where((modes==mode)&(positions==pos)&(years==origin))[0];assert max(years[tr]+1)<=(origin-1 if mode=='partial' else origin)
   preds,_,_=run(tr,te,origin)
   for j,i in enumerate(te):back.append({'key':keys[i],'id':ids[i],'mode':mode,'pos':pos,'origin':origin,'truth':Y[i].tolist(),'role':roles[i],'predictions':{k:v[j].tolist() for k,v in preds.items()}})
  print('Experiments',mode,pos,flush=True)
# Select independently by position and snapshot mode on origins 2017-2021 only.
report=[];rng=np.random.default_rng(42)
def metrics(rr,name):
 a=np.array([r['predictions'][name] for r in rr]);y=np.array([r['truth'] for r in rr]);return {'mae':float(np.mean(abs(a[:,0]-y[:,0]))),'brier':float(np.mean((a[:,1]-y[:,1])**2))}
for mode in ['full','partial']:
 for pos in ['RB','WR','TE','QB']:
  dev=[r for r in back if r['mode']==mode and r['pos']==pos and r['origin']<=2021];test=[r for r in back if r['mode']==mode and r['pos']==pos and r['origin']>=2022];winner=min(names,key=lambda n:metrics(dev,n)['mae']);stats=[{'name':n,'development':metrics(dev,n),'evaluation':metrics(test,n)} for n in names]
  grouped={}
  for r in test:
   g=grouped.setdefault(r['id'],[]);g.append(abs(r['predictions'][winner][0]-r['truth'][0])-abs(r['predictions']['Simple ridge'][0]-r['truth'][0]))
  vals=np.array([[sum(v),len(v)] for v in grouped.values()]);draw=rng.integers(0,len(vals),(500,len(vals)));sums=vals[draw].sum(1);interval=np.quantile(sums[:,0]/sums[:,1],[.025,.975]).tolist()
  report.append({'mode':mode,'pos':pos,'winner':winner,'developmentN':len(dev),'evaluationN':len(test),'players':len(grouped),'models':stats,'differenceCI':interval,'roleEvaluation':[{'role':role,'n':len(rr),'selected':metrics(rr,winner),'simple':metrics(rr,'Simple ridge')} for role in sorted(set(r['role'] for r in test)) for rr in [[r for r in test if r['role']==role]]]})
  for origin in ([2024,2025] if mode=='full' else [2026]):
   tr=np.where((modes==mode)&(positions==pos)&(years+1<=min(origin-1 if mode=='partial' else origin,2025)))[0];te=np.where((modes==mode)&(positions==pos)&(years==origin))[0];preds,cl,desc=run(tr,te,origin)
   clusters.append({'mode':mode,'pos':pos,'origin':origin,'clusters':desc})
   for j,i in enumerate(te):current.append({'key':keys[i],'selected':winner,'cluster':int(cl[j]),'predictions':{k:v[j].tolist() for k,v in preds.items()}})
  print('Selected',mode,pos,winner,'evaluation',next(s['evaluation']['mae'] for s in stats if s['name']==winner),'vs',stats[0]['evaluation']['mae'],flush=True)
(R/'dist/experiments.json').write_text(json.dumps({'features':features,'styleFeatures':style,'reports':report,'current':current,'clusters':clusters},separators=(',',':'),allow_nan=False));(R/'dist/experiment-backtest.json').write_text(json.dumps(back,separators=(',',':'),allow_nan=False));print('Saved',len(back),'evaluations',len(current),'current profiles')
