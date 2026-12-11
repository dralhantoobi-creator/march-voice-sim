const SILENT=[['Silent; debrief only','صامتة؛ في المراجعة فقط'],['Compared with scenario findings','مقارنة بمعطيات السيناريو']];

let S;
const tier=()=>$('#tier').value,speed=()=>+$('#spd').value,noise=()=>+$('#noise').value;
const pErr=()=>clamp((noise()-75)/60,0,.7);
const tqAge=q=>S.t-q.t;
const live=q=>!q.conv;
const nextUnre=()=>S.tqs.find(q=>!q.re&&!q.conv);
const tensionActive=()=>!!(!S.decomp&&((S.f.chest&&S.seal&&S.t>=S.seal.t+S.f.tensionAfter)||(S.f.ptx&&S.t>=S.sc.t0+S.f.ptx.at)||(S.arrest&&!S.rosc)));
const inArrest=()=>!!(S.arrest&&!S.rosc);
const LIMBNM={legR:K('Right leg','الساق اليمنى'),legL:K('Left leg','الساق اليسرى'),armR:K('Right arm','الذراع اليمنى'),armL:K('Left arm','الذراع اليسرى')};
const limbs=()=>S.f.limbs||[];
const limbBleeding=l=>!S.tqs.some(q=>q.limb===l.id&&!q.fail);
const bleedingLimbs=()=>limbs().filter(limbBleeding);
const bleeding=()=>!!(bleedingLimbs().length||(S.f.junc&&!S.jctl)||(S.f.dressBleed&&S.pdress==null));
const BV=5.0;
const pct=()=>S.ph?Math.max(0,(S.ph.lost-S.ph.given)/(S.f.bv||BV)*100):0;
const airwayBad=()=>(S.f.airway==='unresponsive'&&S.apos==null&&S.npa==null&&!(S.vis&&S.vis.npa))||(S.f.vomit&&S.suct==null)||(S.f.obstructs&&S.cric==null);
function rates(){const f=S.f;let r=0;
 for(const l of bleedingLimbs())r+=l.r||.0028;
 if(f.dressBleed&&S.pdress==null)r+=f.dressBleed.r;
 if(S.evBleed&&S.t<S.evBleed.until)r+=S.evBleed.r;
 if(f.junc&&!S.jctl)r+=S.press!=null?(S.node==='m_press'?.0003:.0008):(f.jr||.0035);
 if(f.internal)r+=f.internal*(S.binder!=null?.4:1)*(S.txa!=null?.7:1);
 return r}
function phys(){if(TEAM.role==='partner'&&TEAM.st&&TEAM.st.phys)return TEAM.st.phys;const p=pct(),t=S.ph?S.ph.tens:0,dead=S.ph&&S.ph.dead;
 const ch=!!S.f.child;let hr=(ch?102:78)+(ch?2.3:1.9)*Math.min(p,45)+30*t,sbp=(ch?104:124)-Math.max(0,p-(ch?25:12))*(ch?3.2:2.6)-45*t,rr=(ch?22:16)+.32*p+16*t-(airwayBad()?7:0),sp=97-22*t-(airwayBad()?Math.min(33,11+((S.ph&&S.ph.aw)||0)/25):0)-(p>38?4:0)-(S.f.chest&&!S.seal?3:0)-(S.f.smoke&&S.o2==null?3:0)+(S.o2!=null?3:0)-(S.f.blastLung?9:0)-(S.f.flail?(S.flailDone!=null?6:8):0)-(S.f.exit&&S.seal2==null?3:0);
 rr+=(S.f.blastLung?8:0)+(S.f.flail?10:0);
 if(S.crushRel!=null&&S.t-S.crushRel>60&&S.ca==null){hr=Math.min(hr,44);sbp-=22}
 if(dead||inArrest()){hr=0;sbp=0;rr=0;sp=0}
 const et=dead||inArrest()?0:Math.max(8,Math.min(55,38-.35*Math.max(0,p-15)-8*t-(rr>20?(rr-20)*.45:0)-(airwayBad()?6:0)));
 return {et:Math.round(et),hr:Math.round(Math.min(ch?195:165,hr)),sbp:Math.round(Math.max(0,sbp)),dbp:Math.round(Math.max(0,sbp*.62)),rr:Math.round(Math.max(0,rr)),spo2:Math.round(Math.max(0,Math.min(100,sp))),temp:S.ph?S.ph.temp:36.6,pct:p}}
const shockActive=()=>{if(!S.ph)return false;const v=phys();return S.f.child?(v.sbp<82||v.hr>140||pct()>25):(v.sbp<90||pct()>30)};
const txaInd=()=>!!(S.f.shock||S.f.tbi||S.f.chest||S.f.evis||S.f.amp||S.f.internal);
const canSwallow=()=>S.f.airway==='talking'&&!shockActive();
const o2Needed=()=>{const v=phys();return v.spo2<90||!!S.f.blastLung||!!S.f.flail||S.f.airway==='unresponsive'||shockActive()||!!S.f.tbi||!!S.f.smoke};
const CAUSE={bleed:K('Cause: blood loss — the bleeding was not controlled in time.','السبب: فقدان الدم — لم يُسيطر على النزيف في الوقت المناسب.'),hypoxia:K('Cause: lack of oxygen — an airway or breathing problem was not treated.','السبب: نقص الأكسجين — لم تُعالج مشكلة مجرى الهواء أو التنفس.'),tension:K('Cause: untreated tension pneumothorax.','السبب: استرواح صدري ضاغط غير معالَج.'),arrest:K('Cause: traumatic cardiac arrest — both sides of the chest were not decompressed in time.','السبب: توقف قلبي رضحي — لم يُخفَّف الضغط في جهتي الصدر في الوقت المناسب.')};
function die(cause){const ph=S.ph;if(ph.dead)return;ph.dead={t:S.t,cause};S.errs.push({id:'DEATH',t:S.t,sev:'critical',live:true});log('SYS',J(K('The casualty has died.','توفي المصاب.'),CAUSE[cause]));try{navigator.vibrate&&navigator.vibrate([400,120,400])}catch(e){}if(!S.ff)goTo('dead')}
function oVit(o){if(o.dead!=null)return {hr:0,sbp:0,spo2:0,rr:0,p:o.lost/5*100,ment:K('Dead','متوفى')};const p=o.lost/5*100,t=o.tens||0,dying=o.dieAt?Math.min(1,(S.t-S.sc.t0)/o.dieAt):0;
 const hr=Math.round(Math.min(165,78+1.9*Math.min(p,45)+30*t+40*dying)),sbp=Math.round(Math.max(0,124-Math.max(0,p-12)*2.6-45*t-60*dying)),spo2=Math.round(Math.max(0,97-22*t-15*dying)),rr=Math.round(16+.32*p+16*t);
 const ment=o.dieAt?K('No response to pain','لا استجابة للألم'):p>40||spo2<75?K('Unresponsive','لا يستجيب'):p>30||t>.6?K('Confused','مشوش'):K('Alert','واعٍ');return {hr,sbp,spo2,rr,p,ment}}
function othersStep(dt){for(const o of S.others||[]){if(o.dead!=null)continue;
 const stopped=(o.stopTri&&S.tri&&S.tri[o.tri]===o.stopTri)||(o.chest&&S.secondDone!=null&&false);o.lost+=stopped?0:o.r*dt;
 if(o.chest){if(S.secondDone!=null)o.tens=Math.max(0,o.tens-dt/120);else o.tens=Math.min(1,o.tens+dt/(S.buddy!=null?2400:600));o.tf=o.tens>=1?o.tf+dt:0;
  if(o.tens>=.5&&!o.said.t){o.said.t=1;log('SYS',[`${o.name[0]} is struggling to breathe.`,`${o.name[1]} يعاني صعوبة في التنفس.`])}}
 const v=oVit(o);if(o.lost/5>=.5||o.tf>180||(o.dieAt&&S.t-S.sc.t0>=o.dieAt)){o.dead=S.t;log('SYS',[`${o.name[0]} has died.`,`توفي ${o.name[1]}.`])}}}
function physStep(dt){const ph=S.ph;if(!ph||ph.dead)return;othersStep(dt);
 ph.lost+=rates()*dt;ph.aw=airwayBad()?(ph.aw||0)+dt:0;
 const want=(ph.units||0)*(S.f.child?.25:.5);if(ph.given<want)ph.given=Math.min(want,ph.given+dt*.0017);
 ph.tens=tensionActive()?Math.min(1,ph.tens+dt/150):0;if(tensionActive()&&S.tensOn==null)S.tensOn=S.t;ph.tfull=ph.tens>=1?(ph.tfull||0)+dt:0;
 if(S.f.heat)ph.temp=Math.min(42.5,Math.max(37.4,ph.temp+dt/60*(S.cool!=null?-.12:.008)));
 else{const loss=.02+(pct()>20?.02:0)+(S.f.burn?.03:0)+(S.f.wet&&S.hypo==null?.05:0),gain=S.f.cold||S.f.wet?.035:.01;ph.temp=Math.min(36.8,Math.max(28,ph.temp+(S.hypo==null?-dt/60*loss:dt/60*gain)))}
 const v=phys();ph.hyp=v.sbp<45?ph.hyp+dt:0;ph.hpx=v.spo2<66?ph.hpx+dt:0;
 if(inArrest()){ph.hyp=0;ph.hpx=0;if(S.t-S.arrest>300)die('arrest')}
 else if(pct()>=50||ph.hyp>40)die('bleed');else if(ph.tfull>240)die('tension');else if(ph.hpx>120)die('hypoxia');
 ph.hk=(ph.hk||0)+dt;if(ph.hk>=15){ph.hk=0;(S.hist=S.hist||[]).push({t:Math.round(S.t),hr:v.hr,sbp:v.sbp,spo2:v.spo2})}
}
function advance(sec){let left=sec;while(left>0&&!(S.ph&&S.ph.dead)){const d=Math.min(5,left);S.t+=d;physStep(d);left-=d;checkTimed()}}
function ff(sec){S.ff=1;const wasShock=shockActive();let left=sec;while(left>0&&!(S.ph&&S.ph.dead)){advance(Math.min(15,left));left-=15;if((S.ph.tens>=.3)||(!wasShock&&shockActive())){S.ffCut=1;break}}S.ff=0}
const mark=p=>{if(S.marks[p]==null)S.marks[p]=S.t};
const back=()=>{if(S.ret){const r=S.ret;S.ret=null;return r}return S.f.crush&&!S.crushDone?'c_crush':'c_pelvis'};
function addTQ(site,limb){const hint=S.tqLimbHint;S.tqLimbHint=null;const l=limb||hint||(bleedingLimbs()[0]||limbs()[0]||{}).id||(S.f.priorTQ?'armL':null);S.tqs.push({n:S.tqs.length+1,t:S.t,site,re:null,conv:null,limb:l});if(S.first.tq==null)S.first.tq=S.t;if(S.first.allTq==null&&limbs().length&&!bleedingLimbs().length)S.first.allTq=S.t}
const tqRb=()=>[`Tourniquet ${S.tqs.length+1} on at ${fmt(S.t)}. Mark the time on the tourniquet and the card.`,`العاصبة ${S.tqs.length+1} مركّبة عند ${fmt(S.t)}. اكتب الوقت على العاصبة والبطاقة.`];
const toC=()=>{mark('C');return 'h_start'};


