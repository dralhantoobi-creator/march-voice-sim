// ---------- TCCC tiers: scope of practice ----------
const TIERS={asm:{lv:1,n:K('Tier 1 · All Service Members','المستوى 1 · كل العسكريين'),s:K('ASM','ASM'),kit:K('IFAK','حقيبة الإسعاف الفردية')},
 cls:{lv:2,n:K('Tier 2 · Combat Lifesaver','المستوى 2 · المنقذ القتالي'),s:K('CLS','CLS'),kit:K('CLS bag','حقيبة المنقذ القتالي')},
 medic:{lv:3,n:K('Tier 3 · Combat Medic / Corpsman','المستوى 3 · المسعف القتالي'),s:K('Medic','مسعف'),kit:K('Medic aid bag','حقيبة المسعف')},
 cp:{lv:4,n:K('Tier 4 · Combat Paramedic / Provider','المستوى 4 · المسعف المتقدم / مقدم الرعاية'),s:K('CP','CP'),kit:K('Advanced provider kit','عدة مقدم الرعاية المتقدم')}};
const tierCode=()=>{const c=(S&&S.tierAt)||tier();return TIERS[c]?c:'medic'},tierLv=()=>TIERS[tierCode()].lv,tierName=c=>(TIERS[c]||TIERS.medic).n,LVTIER=['','asm','cls','medic','cp'];
const ALL3={_:3};
const OLV={a_surg:{Secured:3},r_ndc:{_:2},r_nchk:{_:2},m_reass:{_:2},m_fix:{_:2},m_repos:{_:2},m_conv:{_:2},m_conv_do:{_:2},
 c_pelvis:{Binder:3},c_access:ALL3,c_txaq:{Indicated:3},c_txa:ALL3,c_blood:ALL3,c_ca:ALL3,c_crush:{'Fluids running':3},i_blood:ALL3,
 h_tbi:{Herniation:3},p_mon:ALL3,p_cwmp:{_:2},p_ket:ALL3,p_abx:{Oral:2,IV:3},p_burn:{'Start fluids':3},p_access:ALL3,p_rate:ALL3,p_splint:{Splinted:2,Traction:3},
 m2_t1:ALL3,m2_t2:ALL3,m2_t3:ALL3,m2_t4:ALL3,m2_t5:ALL3,m2_first:ALL3,m2_evac:ALL3,t_reassess:{_:2},t_o2:{'Oxygen on':3},t_mon:ALL3,t_blood:ALL3,t_flight:{_:2},p_hold:{_:2}};
const SKN={a_surg:K('A surgical airway','مجرى الهواء الجراحي'),r_ndc:K('Needle decompression','تخفيف الضغط بالإبرة'),r_nchk:K('Checking the decompression','فحص تخفيف الضغط'),m_reass:K('Tourniquet reassessment','إعادة تقييم العاصبة'),m_fix:K('Tourniquet adjustment','ضبط العاصبة'),m_repos:K('Moving the tourniquet','نقل العاصبة'),m_conv:K('Tourniquet conversion','تحويل العاصبة'),m_conv_do:K('Tourniquet conversion','تحويل العاصبة'),
 c_pelvis:K('A pelvic binder','حزام الحوض'),c_access:K('IV or IO access','الخط الوريدي أو داخل العظم'),c_txaq:K('TXA','حمض الترانيكساميك'),c_txa:K('TXA','حمض الترانيكساميك'),c_blood:K('Blood transfusion','نقل الدم'),c_ca:K('Calcium','الكالسيوم'),c_crush:K('Fluids before a crush release','السوائل قبل تحرير السحق'),i_blood:K('Blood transfusion','نقل الدم'),
 h_tbi:K('Hypertonic saline for herniation','المحلول الملحي المركّز للانفتاق'),p_mon:K('Pulse oximetry','قياس التأكسج'),p_cwmp:K('The wound medication pack','حزمة أدوية الجروح'),p_ket:K('Ketamine','الكيتامين'),p_abx:K('Antibiotics','المضادات الحيوية'),p_burn:K('Burn fluid resuscitation','إنعاش الحروق بالسوائل'),p_access:K('IV or IO access','الخط الوريدي أو داخل العظم'),p_rate:K('Burn fluid rate','معدل سوائل الحروق'),p_splint:K('Splinting','التجبير'),
 m2_t1:K('Triage','الفرز'),m2_t2:K('Triage','الفرز'),m2_t3:K('Triage','الفرز'),m2_t4:K('Triage','الفرز'),m2_t5:K('Triage','الفرز'),m2_first:K('Triage','الفرز'),m2_evac:K('Evacuation priority','أولوية الإخلاء'),
 t_reassess:K('Evacuation reassessment','إعادة التقييم أثناء الإخلاء'),t_o2:K('Oxygen','الأكسجين'),t_mon:K('Electronic monitoring','المراقبة الإلكترونية'),t_blood:K('Blood transfusion','نقل الدم'),t_flight:K('In-flight care','الرعاية أثناء الطيران'),p_hold:K('Prolonged care reassessment','إعادة التقييم في الرعاية المطولة')};
const TNOTE={a_cons:[2,K('Suction is a medic skill: sit him up, lean him forward, and call the medic if it does not clear.','الشفط مهارة المسعف: أجلسه وأمِله للأمام، واطلب المسعف إن لم ينفتح.')],
 a_vomit:[2,K('No suction in your kit: roll him and sweep the mouth with your fingers.','لا شفط في حقيبتك: اقلبه ونظّف الفم بأصابعك.')],
 r_flail:[2,K('Oxygen is a medic item: position of comfort, and watch for tension.','الأكسجين من أدوات المسعف: وضعية الراحة، وراقب الاسترواح الضاغط.')],
 c_start:[2,K('Shock: keep him flat and warm. IV, TXA and blood come from the medic.','الصدمة: أبقه مستلقياً ودافئاً. الخط الوريدي والترانيكساميك والدم من المسعف.')],
 p_comm:[1,K('Tier 1: report to your leader; the leader or the medic sends the evacuation request.','المستوى 1: أبلغ قائدك؛ يرسل القائد أو المسعف طلب الإخلاء.')],
 t_mon:[9,K('Tier 4: add continuous capnography — EtCO2 35 to 40 for a head injury.','المستوى 4: أضف قياس ثاني أكسيد الكربون المستمر — 35 إلى 40 لإصابة الرأس.'),4]};
function tierNote(id){const t=TNOTE[id];if(!t||(AS&&AS.on))return '';const lv=tierLv();if(t[2]?lv>=t[2]:lv<=t[0])return tr(t[1]);return ''}
function expertLabel(n){const f=S.f;if(!N[n])return null;
 const ten=tensionActive(),unre=S.tqs.find(q=>!q.re&&!q.conv),live=S.tqs.find(q=>!q.conv),shock=shockActive(),cs=canSwallow();
 const pick={m_reass:'Controlled',m_fix:'Tightened',m_repos:'Repositioned',m_conv:(live&&!f.amp&&!shock&&(S.t-live.t)<21600&&!(tierLv()<=2&&(S.t-live.t)>=7200))?'Convert':'Keep',m_conv_do:'Converted',
  a_surg:'Secured',r_ndc:'Decompressed',r_nchk:ten?'No change':'Improved',c_pelvis:f.binder?'Binder':'Not needed',c_access:'Access',c_txaq:(txaInd()&&S.txa==null)?'Indicated':'Not indicated',c_txa:f.child?'Three hundred':'Given',
  c_blood:f.noBlood?'Plasma':'Unit started',c_ca:'Given',c_crush:'Fluids running',i_blood:'Unit started',h_tbi:f.herniation?'Herniation':'Noted',
  m2_t1:'Minimal',m2_t2:'Immediate',m2_t3:'Expectant',m2_t4:'Delayed',m2_t5:'Delayed',m2_first:'Understood',m2_evac:'Five',
  p_mon:'Monitor on',p_cwmp:'Given',p_ket:'Ketamine given',p_abx:f.open?(cs?'Oral':'IV'):'None',p_burn:f.burn>20?'Start fluids':'Not needed',p_access:'Access',
  p_rate:(N.p_rate.o.find(x=>x.val===f.burn*10)||{k:['?']}).k[0],p_splint:f.fracture?'Splinted':'None',p_hold:'Reassessed',
  t_reassess:(S.failQ&&!S.failDone)?'Rebleed':ten?'Tension':shock?'Shock':'Reassessed',t_blood:f.noBlood?'Plasma':'Unit started',t_o2:o2Needed()?'Oxygen on':'Not needed',t_mon:'Monitor on',t_flight:'Continue'}[n];
 return pick||null}
function scopeNeed(id){const m=OLV[id];if(!m||!S||(S.ph&&S.ph.dead))return null;const lab=expertLabel(id);if(!lab)return null;const lv=m[lab]||m._||1;if(lv<=tierLv())return null;
 const o=N[id].o.find(x=>x.k[0]===lab);return o?{lv,o}:null}
function medicDo(id,o){S.node=id;S.pend=null;const n=N[id];markAssess(n.sec);if(S.seq[S.seq.length-1].sec!==n.sec)S.seq.push({sec:n.sec,t:S.t});
 const nm=SKN[id]||K('Care','رعاية');(S.medLog=S.medLog||[]).push({node:id,k:o.k[0],t:S.t});(S.medChain=S.medChain||[]).push(nm);
 log('SYS',[`Medic: ${nm[0]} — “${o.k[0]}”.`,`المسعف: ${nm[1]} — «${o.k[1]}».`]);
 if(o.chk){const e=o.chk();if(e)flag(e)}if(o.act)o.act();goTo(typeof o.go==='function'?o.go():o.go)}
function goTo(id){if(id==='a_start'&&S.f&&S.f.junc&&!S.jctl&&S.press==null&&!S.juncRouted&&!(S.ph&&S.ph.dead)){S.juncRouted=1;id='m_junc'}if(id==='r_start'&&S.f&&S.f.arrest&&!S.arrest&&!(S.ph&&S.ph.dead)){S.arrest=S.t;flag('ARREST')}if(id==='tfc_start'&&S.f&&S.f.tqFail&&!S.failQ&&!S.ff){S.node=id;if(tqFailCheck(1))return}
 {const nd=scopeNeed(id);if(nd){if(S.medicAt!=null)return medicDo(id,nd.o);S.dlg={id,lv:nd.lv};id='x_call'}}
 if(AS&&AS.on&&(id==='end'||id==='dead'))setTimeout(asStationDone,400);
 S.node=id;S.pend=null;const n=N[id];markAssess(n.sec);if(S.seq[S.seq.length-1].sec!==n.sec)S.seq.push({sec:n.sec,t:S.t});const mc=S.medChain&&S.medChain.length?[`The medic has done: ${[...new Set(S.medChain.map(x=>x[0]))].join(', ')}.`,`أنجز المسعف: ${[...new Set(S.medChain.map(x=>x[1]))].join('، ')}.`]:null;S.medChain=[];log('VA',J(n.p,n.dyn?n.dyn():''));{const cl=S.run&&!S.ff&&id!=='x_call'?casLine():null;if(cl)speakCas(cl)}speak(mc?J(mc,PS(n)):PS(n));render();if(TEAM.role==='host')teamPub(0);if(LINK.role==='trainee')setTimeout(()=>sendStatus(0),50);if(id==='end'&&!S.done){S.done=true;if($('#train').value==='off')debrief();else scoreRun()}}
function start(silent){if(S.run)return;S.run=true;wake();try{if(SCE.snd!=='off'||STR.lvl!=='off'){const ac=stressAC();if(ac&&ac.state!=='running')ac.resume()}}catch(e){}if(inMode()==='hands'&&!micBlock()&&!conv){conv=true;startRec()}if(S.tierAt==null){S.tierAt=tier();S.noiseAt=$('#inmode')&&$('#inmode').value!=='tap'?'mic':noise();const nd=scopeNeed(S.node);if(nd){S.dlg={id:S.node,lv:nd.lv};S.node='x_call';render()}}runLbl();const n=N[S.node];if(!silent)speak(PS(n),1)}
const runLbl=()=>$('#run').textContent=tr(S.run?UI.pause:S.tierAt!=null?UI.resume:UI.start);
function press(i){
 if(!S.run)start();
 const n=N[S.node],o=n.o[i];if(!o)return;
 log('MEDIC',[`"${o.k[0]}"`,`"${o.k[1]}"`]);
 const pe=inMode()==='tap'?pErr():0,r=Math.random();
 if(r<pe*.35){S.asr.again++;log('VA',K('Say again.','أعِد.'));speak(K('Say again.','أعِد.'),1);return}
 let heard=o;
 if(r<pe*.5&&n.o.length>1){const oth=n.o.filter(x=>x!==o);heard=oth[Math.floor(Math.random()*oth.length)];S.asr.mis++}
 if(heard!==o||r<pe||heard.crit){
  askConfirm(heard,heard!==o);return}
 commit(o);
}
function askConfirm(heard,wrong){S.asr.conf++;const t=(heard.crit&&heard.rb)?heard.rb():[`Heard "${heard.k[0]}".`,`سُمع "${heard.k[1]}".`];
 S.pend={o:heard,wrong,t};const m=J(t,K('Affirm or negative?','مؤكد أم سلبي؟'));log('VA',m);speak(m,1);render()}
function answer(yes){const p=S.pend;if(!p)return;S.pend=null;log('MEDIC',yes?K('"Affirm"','"مؤكد"'):K('"Negative"','"سلبي"'));
 if(yes){if(p.wrong)flag('ASR_WRONG_ACCEPT');commit(p.o)}else{if(p.wrong)S.asr.caught++;speak(J(K('Cancelled.','أُلغي.'),N[S.node].sp||N[S.node].p),1);render()}}
function commit(o){
 if(o.free){freeRun(o.free,o.arg);return}
 if(TEAM.role==='partner'){if(!partnerTurn())return;relayPub(tTopic('p'),{type:'ans',node:S.node,k:o.k[0]});log('MEDIC',[`Me: “${o.k[0]}”`,`أنا: “${o.k[1]}”`]);$('#heard').textContent=tr(K('Sent to the lead medic.','أُرسل إلى القائد.'));return}
 if(teamWait()&&!TEAM.fromPartner){$('#heard').textContent=tr(K('This is the second medic’s task — wait for the report.','هذه مهمة المسعف الثاني — انتظر البلاغ.'));return}
 if(o.block){const b=o.block();if(b){flag(b);render();return}}
 if(o.chk){const e=o.chk();if(e)flag(e)}
 if(o.act)o.act();
 goTo(typeof o.go==='function'?o.go():o.go);
}
function checkTimed(){
 if(S.ph&&S.ph.dead)return;
 tqFailCheck(0);
 for(const q of S.tqs){if(q.conv)continue;const a=tqAge(q);
  if(!q.re&&a>=6300)once('w'+q.n,'TQ_REASSESS_WARN');
  if(!q.re&&a>=7200)once('o'+q.n+'_'+Math.floor((a-7200)/300),'TQ_REASSESS_OVERDUE');
  if(a>=21600)once('s'+q.n,'TQ_6H')}
 if(S.press!=null&&!S.pressAnn&&S.t-S.press>=180&&S.node==='m_press'){S.pressAnn=1;flag('JUNC_DONE')}
 const n=N[S.node];
 if(S.seal&&!S.free&&S.phase==='TFC'&&!S.ff&&!S.pend&&n.sec!=='R'&&!n.hold&&S.t-S.seal.last>=(S.seal.v?300:120)){S.seal.last=S.t;flag('SEAL_CHECK');S.ret=S.node;goTo('r_tension')}
 if(txaInd()&&S.txa==null&&S.t>=9000&&S.t<10800)once('txa','TXA_WARN');
}

const VOK={hr:[0,220],sbp:[0,250],spo2:[0,100],rr:[0,60],et:[0,80],temp:[28,43]};
function dispPhys(){const v=phys();if(!S||!S.vo||(S.ph&&S.ph.dead))return v;const o={...v},now=Date.now();
 for(const [k,e] of Object.entries(S.vo)){const f=e.dur?Math.min(1,(now-e.t0)/e.dur):1,x=e.from+(e.to-e.from)*f;o[k]=k==='temp'?Math.round(x*10)/10:Math.round(x)}
 if(S.vo.sbp)o.dbp=Math.round(o.sbp*.62);return o}
function vitals(){const v=dispPhys(),p=v.pct,dead=S.ph&&S.ph.dead;
 const rad=dead||inArrest()||v.sbp<70?K('Absent','غائب'):v.sbp<90?K('Weak','ضعيف'):K('Strong','قوي');
 const ment=dead||inArrest()?K('No response','لا استجابة'):(v.sbp<55||p>42)?K('Unresponsive','لا يستجيب'):S.f.airway==='unresponsive'?K('Pain only','للألم فقط'):(S.ph&&(S.ph.temp>=40||S.ph.temp<33.5))?K('Confused','مشوش'):(p>30||v.sbp<80)?K('Confused','مشوش'):S.f.tbi?K('GCS 13','غلاسكو 13'):p>15?K('Anxious','قلق'):K('Alert','واعٍ');
 return [[K('HR','النبض'),v.hr,v.hr>120||v.hr<50,'hr'],[K('SpO2','تشبع O2'),v.spo2+'%',v.spo2<90,'spo2'],[K('RR','التنفس'),v.rr,v.rr>30||v.rr<10,'rr'],[K('Radial','الكعبري'),rad,rad[0]!=='Strong','radial'],[K('Mental','الوعي'),ment,ment[0]!=='Alert','mental'],[K('BP','الضغط'),v.sbp+'/'+v.dbp,v.sbp<90,'bp'],[K('Temp','الحرارة'),v.temp.toFixed(1)+'°',v.temp<36,'temp']];
}
