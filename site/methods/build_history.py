import pathlib,urllib.request,concurrent.futures,json,datetime,hashlib
import pandas as pd
import numpy as np
ROOT=pathlib.Path(__file__).parent; CACHE=ROOT/'.cache';CACHE.mkdir(exist_ok=True)
BASE='https://github.com/nflverse/nflverse-data/releases/download/'
manifest=[]
def get(file,url):
 p=CACHE/file
 if not p.exists():p.write_bytes(urllib.request.urlopen(url,timeout=90).read())
 manifest.append({'file':file,'url':url,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
 return pd.read_csv(p,low_memory=False)
players=get('players.csv',BASE+'players/players.csv').set_index('gsis_id')
combine=get('combine.csv',BASE+'combine/combine.csv').drop_duplicates('pfr_id',keep='last').set_index('pfr_id')
repair_audit=[]
def load(y):
 d=get(f'weekly_{y}.csv',BASE+f'stats_player/stats_player_week_{y}.csv')
 if 2001<=y<=2008:
  legacy=get(f'legacy_{y}.csv',BASE+f'player_stats/player_stats_{y}.csv')
  cols=['player_id','season','week','season_type']
  assert not legacy.duplicated(cols).any()
  d=d.merge(legacy[cols+['targets','receptions']].rename(columns={'targets':'legacy_targets','receptions':'legacy_receptions'}),on=cols,how='left',validate='one_to_one')
  reg=d[d.season_type=='REG'];matched=reg.legacy_receptions.notna()
  assert (reg.loc[matched,'receptions']==reg.loc[matched,'legacy_receptions']).all(), f'Reception reconciliation failed {y}'
  assert not ((reg.receptions>0)&reg.legacy_targets.isna()).any(),f'Receiving row unmatched {y}'
  repair_audit.append({'season':y,'regularRows':len(reg),'matchedLegacyRows':int(matched.sum()),'targetRowsChanged':int((reg.legacy_targets.notna()&(reg.targets!=reg.legacy_targets)).sum()),'zeroTargetsWithReceptionBefore':int(((reg.receptions>0)&(reg.targets==0)).sum()),'zeroTargetsWithReceptionAfter':int(((reg.receptions>0)&(reg.legacy_targets==0)).sum())})
  d['targets']=d.legacy_targets.fillna(d.targets)
 return y,d
profiles=[]; outcomes=[]; excluded=0
sumcols=['fantasy_points_ppr','targets','carries','receptions','receiving_yards','rushing_yards','rushing_tds','receiving_tds','passing_yards','passing_tds','attempts']
for y,df in concurrent.futures.ThreadPoolExecutor(max_workers=8).map(load,range(2000,2027)):
 df=df[df.season_type=='REG'].copy()
 assert ((df.receptions>0)&(df.targets.fillna(0)<=0)).sum()<=2, f'Target coverage failure {y}'
 if 'team' not in df:df['team']=df['recent_team']
 for mode in ['full','partial']:
  if y==2026 and mode=='full':continue
  dd=df[df.week<=11].copy() if mode=='partial' else df.copy()
  sched=dd.groupby('team').game_id.nunique().to_dict()
  offense=dd[(dd.attempts.fillna(0)+dd.targets.fillna(0)+dd.carries.fillna(0)+dd.receptions.fillna(0))>0].copy()
  agg=offense.groupby('player_id')[sumcols].sum()
  games=offense.groupby('player_id').game_id.nunique()
  team=offense.groupby('player_id').team.agg(lambda x:x.mode().iloc[0])
  nteams=offense.groupby('player_id').team.nunique()
  names=offense.groupby('player_id').player_display_name.first()
  positions=offense.groupby('player_id').position.agg(lambda x:x.mode().iloc[0] if len(x.mode()) else '')
  teamstats=dd.groupby('team')[['attempts','passing_yards','carries','targets']].sum()
  qbstats=dd[dd.position=='QB'].groupby('team')[['carries','attempts']].sum()
  intermediate=[]
  for pid,r in agg.iterrows():
   pos=positions[pid]
   if pos not in ['RB','WR','TE','QB']:continue
   g=int(games[pid]); t=team[pid];tg=int(sched[t]);total=float(r.fantasy_points_ppr)
   if mode=='full':outcomes.append(dict(id=pid,season=y,pos=pos,total=total,norm=total*17/(17 if y>=2021 else 16),ppg=total/g,g=g))
   if pid not in players.index:excluded+=1;continue
   p=players.loc[pid]
   if pd.isna(p.birth_date) or pd.isna(p.rookie_season):excluded+=1;continue
   b=datetime.date.fromisoformat(str(p.birth_date));age=y-b.year-((9,1)<(b.month,b.day));exp=y-int(p.rookie_season)+1
   if g<(4 if mode=='partial' else 6) or r.targets+r.carries+r.attempts<20:continue
   if age<20 or exp<1:continue
   co=combine.loc[p.pfr_id] if p.pfr_id in combine.index else None
   height=weight=forty=None
   if co is not None and float(co.season)<=y:
    try:height=int(str(co.ht).split('-')[0])*12+int(str(co.ht).split('-')[1])
    except:pass
    weight=None if pd.isna(co.wt) else float(co.wt);forty=None if pd.isna(co.forty) else float(co.forty)
   pick=None if pd.isna(p.draft_pick) else float(p.draft_pick)
   draftlog=np.log1p(pick) if pick is not None else None
   a=dict(id=pid,name=names[pid],pos=pos,season=y,mode=mode,team=t,age=age,experience=exp,g=g,teamgames=tg,ppr=round(total,2),ppg=total/g,norm=total/tg*17,availability=g/tg,targets=float(r.targets)/g,carries=float(r.carries)/g,receptions=float(r.receptions)/g,receivingMix=float(r.targets)/(r.targets+r.carries) if r.targets+r.carries else 0,ypt=float(r.receiving_yards)/r.targets if r.targets else 0,ypc=float(r.rushing_yards)/r.carries if r.carries else 0,tdShare=(6*(r.rushing_tds+r.receiving_tds)+4*r.passing_tds)/max(total,1),draftlog=draftlog,pick=pick,height=height,weight=weight,forty=forty,teamPass=float(teamstats.loc[t,'attempts'])/tg,qbYpa=float(teamstats.loc[t,'passing_yards'])/max(teamstats.loc[t,'attempts'],1),qbRun=float(qbstats.loc[t,'carries'])/max(float(qbstats.loc[t,'attempts']+qbstats.loc[t,'carries']),1) if t in qbstats.index else None,multiTeam=bool(nteams[pid]>1),opp=float(r.targets+r.carries))
   intermediate.append(a)
  # Competitor uses all observed teammates, including those outside profile eligibility.
  for a in intermediate:
   rivals=[pid for pid in agg.index if pid!=a['id'] and team[pid]==a['team'] and positions[pid]==a['pos']]
   rival=max(rivals,key=lambda pid:float(agg.loc[pid,'targets']+agg.loc[pid,'carries']+ (agg.loc[pid,'attempts'] if a['pos']=='QB' else 0)),default=None)
   a['competition']=a['competitorAge']=a['competitorDraft']=None;a['competitor']='Not observed'
   if rival and not a['multiTeam']:
    opp=float(agg.loc[rival,'targets']+agg.loc[rival,'carries']);a['competition']=opp/max(a['opp']+opp,1);a['competitor']=names[rival]
    if rival in players.index:
     rp=players.loc[rival]
     if pd.notna(rp.birth_date):
      rb=datetime.date.fromisoformat(str(rp.birth_date));a['competitorAge']=y-rb.year-((9,1)<(rb.month,rb.day))
     if pd.notna(rp.draft_pick):a['competitorDraft']=float(np.log1p(rp.draft_pick))
   intermediate_index=None
   profiles.append(a)
 print('Loaded',y,flush=True)
lookup={(r['id'],r['season']):r for r in outcomes}
for r in profiles:
 prev=lookup.get((r['id'],r['season']-1));r['prevPPG']=prev['ppg'] if prev else None;r['priorObserved']=1 if prev else 0
for y in range(2000,2026):
 for pos in ['RB','WR','TE','QB']:
  rr=sorted([r for r in outcomes if r['season']==y and r['pos']==pos],key=lambda r:-r['total']);cut=rr[min(len(rr)-1,23 if pos in ['RB','WR'] else 11)]['total']
  for r in rr:r['relevant']=int(r['total']>=cut)
def clean(x):
 if isinstance(x,dict):return {k:clean(v) for k,v in x.items()}
 if isinstance(x,list):return [clean(v) for v in x]
 if isinstance(x,(np.integer,)):return int(x)
 if isinstance(x,(np.floating,float)):return round(float(x),5) if np.isfinite(x) else None
 return x
(ROOT/'dist/era-profiles.json').write_text(json.dumps(clean(profiles),separators=(',',':')))
(ROOT/'dist/era-outcomes.json').write_text(json.dumps(clean(outcomes),separators=(',',':')))
(ROOT/'dist/era-provenance.json').write_text(json.dumps({'retrieved':'2026-11-30','targetRepairAudit':sorted(repair_audit,key=lambda r:r['season']),'partialThroughWeek':11,'excludedMetadataOrRepeatedModeCount':excluded,'sources':manifest},indent=2))
print('PROFILES',len(profiles),'OUTCOMES',len(outcomes),'EXCLUDED',excluded)
