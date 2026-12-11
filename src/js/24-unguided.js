/* ===================== UNGUIDED MODE =====================
   The trainee decides what to do; the app gives no prompts, no phase strip and no answer pads.
   Actions write the same casualty state the guided tree uses, so physiology, 3D, monitor and records work unchanged.
   Scoring is done after the run from the action log (freeScore). */
const FREE_SUP=new Set(['limb','amp','limbs','chest','tensionAfter','shock','airway','lost0','binder','open','pain','junc','jr','tbi','internal','fracture','eye','blunt','spine','vomit','obstructs','ptx','dressBleed','abd','evis','exit']);
const freeOK=k=>{const sc=SCN[k];return !!sc&&!(sc.others&&sc.others.length)&&/^(cuf_start|tfc_start)$/.test(sc.start)&&Object.keys(sc.f||{}).every(x=>FREE_SUP.has(x))};
function guideMode(){if(lessonGuard||(TEAM&&TEAM.role))return 'guided';if(AS&&AS.on)return tierLv()<=1?'stall':'free';const g=$('#guide');return g?g.value:'guided'}
const FAREA=[['check',K('Assess & monitor','التقييم والمراقبة')],['head',K('Head, face & airway','الرأس والوجه ومجرى الهواء')],['chest',K('Chest & breathing','الصدر والتنفس')],['abd',K('Abdomen & pelvis','البطن والحوض')],['limb',K('Arms & legs','الذراعان والساقان')],['drug',K('Drugs & fluids','الأدوية والسوائل')],['care',K('Movement, records & handover','النقل والتوثيق والتسليم')]];
const LIMBS4=['armR','armL','legR','legL'];
const massiveNow=()=>!!(bleedingLimbs().length||(S.f.junc&&!S.jctl&&S.press==null));
const sideNm=s=>s==='L'?K('left','الأيسر'):K('right','الأيمن');
function fSweep(){S.seen.sweep=1;const f=S.f,out=[];
 for(const l of bleedingLimbs()){if(S.tqs.some(q=>q.limb===l.id&&q.fail))continue;out.push([`${trI(LIMBNM[l.id],0)}: ${l.amp?'amputation':'wound'}, bright red bleeding.`,`${trI(LIMBNM[l.id],1)}: ${l.amp?'بتر':'جرح'}، نزيف أحمر قانٍ.`])}
 for(const q of S.tqs)if(q.fail&&q.limb)out.push([`${trI(LIMBNM[q.limb],0)}: bleeding again below the tourniquet!`,`${trI(LIMBNM[q.limb],1)}: نزيف من جديد تحت العاصبة!`]);
 if(f.junc&&!S.jctl)out.push(S.press!=null?K('Junctional wound packed; pressure being held.','الجرح الموصلي محشو؛ والضغط مستمر.'):[`${(S.sc.L&&S.sc.L.junc?S.sc.L.junc[0]:'Junctional area')}: deep wound, pulsing bright red blood — no tourniquet will reach it.`,`${(S.sc.L&&S.sc.L.junc?S.sc.L.junc[1]:'منطقة موصلية')}: جرح عميق، دم أحمر نابض — لا تصله عاصبة.`]);
 if(f.dressBleed&&S.pdress==null)out.push(K('Oozing wound, steady bleeding but not spurting.','جرح ينزّ، نزيف مستمر غير نافث.'));
 return out.length?J(...out):K('No massive bleeding found.','لا يوجد نزيف شديد.')}
const trI=(k,i)=>k[i];
function fAirway(){S.seen.mental=1;const f=S.f;
 if(f.obstructs&&S.cric==null)return K('Gurgling, blood and broken teeth in the mouth; he cannot keep his airway clear.','قرقرة، دم وأسنان مكسورة في الفم؛ لا يستطيع إبقاء مجرى هوائه مفتوحاً.');
 if(f.vomit&&S.suct==null)return K('Vomit in the mouth and throat.','قيء في الفم والحلق.');
 if(f.airway==='unresponsive')return airwayBad()?K('Unresponsive, snoring breathing — airway at risk.','لا يستجيب، تنفس شخيري — مجرى الهواء في خطر.'):K('Unresponsive; the airway is open with what you have done.','لا يستجيب؛ مجرى الهواء مفتوح بما فعلته.');
 return K('Talking clearly; airway open.','يتكلم بوضوح؛ مجرى الهواء مفتوح.')}
function fBreath(){S.seen.rr=1;const v=dispPhys(),f=S.f,out=[[`Breathing ${v.rr} a minute.`,`التنفس ${v.rr} في الدقيقة.`]];
 if(f.chest&&!S.seal)out.push([`${S.sc.L&&S.sc.L.chest?S.sc.L.chest[0]:'Chest'}: open wound, bubbling with each breath.`,`${S.sc.L&&S.sc.L.chest?S.sc.L.chest[1]:'الصدر'}: جرح مفتوح، يفقع مع كل نفس.`]);
 if(tensionActive())out.push(K('Getting more breathless: breath sounds absent on the injured side, neck veins distended.','يزداد ضيق التنفس: أصوات التنفس غائبة في الجهة المصابة، أوردة الرقبة منتفخة.'));
 else if(f.chest&&S.seal)out.push(K('Seal in place; chest rising.','اللاصقة في مكانها؛ الصدر يرتفع.'));
 if(out.length===1)out.push(K('Chest rises equally; no wound seen on the front.','الصدر يرتفع بالتساوي؛ لا جرح في الأمام.'));
 return J(...out)}
function fPulse(){S.seen.radial=1;S.seen.hr=1;S.seen.skin=1;const v=dispPhys(),vt=vitals(),rad=vt[3][1],sk=skinFind(v)[0];return [`Radial pulse ${rad[0].toLowerCase()}, about ${v.hr}. Skin: ${sk[0].toLowerCase()}.`,`النبض الكعبري ${rad[1]}، نحو ${v.hr}. الجلد: ${sk[1]}.`]}
function fAvpu(){S.seen.mental=1;const m=vitals()[4][1];return [`AVPU: ${m[0]}.`,`AVPU: ${m[1]}.`]}
function fPupils(){S.pupils=S.t;return S.f.tbi?K('Pupils equal, slow to react.','الحدقتان متساويتان، بطيئتا الاستجابة.'):K('Pupils equal and reacting.','الحدقتان متساويتان وتستجيبان.')}
function fBack(){S.backChk=S.t;return S.f.exit&&S.seal2==null?K('Exit wound on the back, bubbling.','مخرج في الظهر، يفقع.'):K('Back checked: no other wound.','فُحص الظهر: لا جرح آخر.')}
function fPelvis(){S.pelChk=S.t;return S.f.binder||S.f.internal?K('Pelvis tender and unstable — do not rock it again.','الحوض مؤلم وغير ثابت — لا تحرّكه مرة أخرى.'):K('Pelvis stable, not tender.','الحوض ثابت وغير مؤلم.')}
function fHeadToe(){S.survey=S.t;const f=S.f,o=[];if(f.fracture)o.push(K('Deformed, swollen limb — likely fracture.','طرف مشوه ومتورم — كسر محتمل.'));if(f.eye)o.push(K('Penetrating eye injury.','إصابة عين نافذة.'));if(f.evis)o.push(K('Bowel protruding from an abdominal wound.','أمعاء خارجة من جرح في البطن.'));if(f.spine)o.push(K('Neck and back tenderness after a fall or crash.','ألم في الرقبة والظهر بعد سقوط أو حادث.'));if(f.tbi)o.push(K('Head wound, confused.','جرح في الرأس، مشوش.'));if(f.open)o.push(K('Open wounds need dressing.','جروح مفتوحة تحتاج تضميداً.'));
 return o.length?J(...o):K('No other injuries found.','لا إصابات أخرى.')}
function fTemp(){const t=S.ph.temp;return [`Skin feels ${t<35.5?'cold':'cool'}; ${S.hypo!=null?'wrapped and warming':'exposed on the ground'}.`,`الجلد ${t<35.5?'بارد':'بارد قليلاً'}؛ ${S.hypo!=null?'ملفوف ويدفأ':'مكشوف على الأرض'}.`]}
function needAccess(){return S.access==null?K('No IV or IO access yet.','لا يوجد خط وريدي أو داخل العظم بعد.'):null}
// action catalogue: id, label, area, tier level, target ('limb' | 'side' | 'tqpos'), kind (assess | treat | move), MARCH category, run(arg) → reply
const FA=[
 {id:'sweep',k:K('Blood sweep','مسح للبحث عن النزيف'),a:'check',kind:'assess',c:'M',run:fSweep},
 {id:'chk_air',k:K('Check the airway','فحص مجرى الهواء'),a:'head',kind:'assess',c:'A',run:fAirway},
 {id:'avpu',k:K('Check responsiveness (AVPU)','فحص الاستجابة (AVPU)'),a:'check',kind:'assess',c:'A',run:fAvpu},
 {id:'chk_br',k:K('Expose and check breathing','كشف الصدر وفحص التنفس'),a:'chest',kind:'assess',c:'R',run:fBreath},
 {id:'chk_back',k:K('Log-roll and check the back','قلب المصاب وفحص الظهر'),a:'chest',kind:'assess',c:'R',run:fBack},
 {id:'chk_pulse',k:K('Check radial pulse and skin','فحص النبض الكعبري والجلد'),a:'check',kind:'assess',c:'C',run:fPulse},
 {id:'chk_pelvis',k:K('Check the pelvis','فحص الحوض'),a:'abd',kind:'assess',c:'C',run:fPelvis},
 {id:'chk_pupils',k:K('Check pupils','فحص الحدقتين'),a:'head',kind:'assess',c:'H',run:fPupils},
 {id:'chk_temp',k:K('Check temperature and exposure','فحص الحرارة والتعرض'),a:'check',kind:'assess',c:'H',run:fTemp},
 {id:'survey',k:K('Head-to-toe check for other injuries','فحص من الرأس إلى القدم للإصابات الأخرى'),a:'check',kind:'assess',c:'P',run:fHeadToe},
 {id:'reass_tq',k:K('Reassess tourniquets','إعادة تقييم العاصبات'),a:'limb',kind:'assess',c:'M',run:()=>{if(!S.tqs.length)return K('No tourniquet on.','لا عاصبة مركّبة.');let bad=0;for(const q of S.tqs)if(!q.conv){q.re=S.t;if(q.fail)bad=1}return bad?K('Bleeding below a tourniquet — it is not working.','نزيف تحت إحدى العاصبات — لا تعمل.'):K('Tourniquets tight, no bleeding below, no distal pulse.','العاصبات مشدودة، لا نزيف تحتها، ولا نبض بعيد.')}},
 {id:'pulseox',k:K('Pulse oximeter','مقياس التأكسج'),a:'check',lv:3,kind:'assess',c:'C',run:()=>{S.mon=Math.max(S.mon||0,1);S.seen.spo2=1;const v=dispPhys();return [`SpO2 ${v.spo2}%, pulse ${v.hr}.`,`التشبع ${v.spo2}%، النبض ${v.hr}.`]}},
 {id:'ecg',k:K('Monitor leads (ECG, BP)','أسلاك المراقبة (تخطيط، ضغط)'),a:'check',lv:3,kind:'assess',c:'C',run:()=>{S.mon=2;const v=dispPhys();return [`Monitor on: HR ${v.hr}, BP ${v.sbp}/${v.dbp}, RR ${v.rr}.`,`المراقبة: النبض ${v.hr}، الضغط ${v.sbp}/${v.dbp}، التنفس ${v.rr}.`]}},
 {id:'tq',k:K('Tourniquet','عاصبة'),a:'limb',kind:'treat',c:'M',tgt:'limb',run:(l,pos)=>{const site=pos==='high'||S.phase==='CUF'?K('High and tight, under fire','عالياً ومشدوداً تحت النيران'):K('2–3 inches above the wound','٥–٧ سم فوق الجرح');
   const bl=bleedingLimbs().some(x=>x.id===l)||S.tqs.some(q=>q.limb===l&&q.fail);if(!bl)flag('TQ_UNNEEDED');if(pos==='bad')flag('WRONG_SITE');
   addTQ(site,l);if(S.failQ&&S.failQ.limb===l){S.failFix=S.t}return bl?[`Tourniquet on the ${trI(LIMBNM[l],0).toLowerCase()} at ${fmt(S.t)}. The bleeding has stopped.`,`عاصبة على ${trI(LIMBNM[l],1)} عند ${fmt(S.t)}. توقف النزيف.`]:[`Tourniquet on the ${trI(LIMBNM[l],0).toLowerCase()}. There was no bleeding there.`,`عاصبة على ${trI(LIMBNM[l],1)}. لم يكن هناك نزيف.`]}},
 {id:'pack',k:K('Pack the wound and hold pressure (3 min)','حشو الجرح والضغط (٣ دقائق)'),a:'limb',kind:'treat',c:'M',run:()=>{if(!S.f.junc||S.jctl)return K('No wound that needs packing.','لا جرح يحتاج إلى حشو.');S.press=S.t;return K('Wound packed with hemostatic gauze; hold firm pressure for 3 minutes.','حُشي الجرح بشاش مرقئ؛ اضغط بقوة ٣ دقائق.')}},
 {id:'pdress',k:K('Pressure dressing','ضماد ضاغط'),a:'limb',kind:'treat',c:'M',run:()=>{S.pdress=S.t;S.dressed=S.t;return K('Pressure dressing on.','وُضع ضماد ضاغط.')}},
 {id:'recovery',k:K('Recovery position','وضعية الإفاقة'),a:'head',kind:'treat',c:'A',run:()=>{S.apos=S.t;return K('Rolled into the recovery position.','قُلب إلى وضعية الإفاقة.')}},
 {id:'npa',k:K('Nasal airway (NPA)','أنبوب أنفي (NPA)'),a:'head',lv:2,kind:'treat',c:'A',run:()=>{if(S.f.airway==='talking'&&!S.f.vomit){S.npaAwake=1;return K('He gags and pulls it out — he is awake.','يتقيأ ويسحبه — إنه واعٍ.')}S.npa=S.t;return K('NPA in, right nostril.','أُدخل الأنبوب الأنفي في المنخر الأيمن.')}},
 {id:'suction',k:K('Suction the mouth','شفط الفم'),a:'head',lv:3,kind:'treat',c:'A',run:()=>{S.suct=S.t;return K('Mouth and throat cleared.','نُظّف الفم والحلق.')}},
 {id:'sitlean',k:K('Sit up and lean forward','الجلوس والانحناء للأمام'),a:'head',kind:'treat',c:'A',run:()=>{S.sitUp=S.t;return S.f.obstructs&&S.f.airway==='talking'?K('Sitting forward, he can breathe and spit the blood out.','جالساً للأمام، يستطيع التنفس وبصق الدم.'):K('Sitting up.','جالس.')}},
 {id:'cric',k:K('Surgical airway (cric)','مجرى هواء جراحي'),a:'head',lv:3,kind:'treat',c:'A',run:()=>{S.cric=S.t;if(!S.f.obstructs)flag('FALSE_OBSTRUCTION');return K('Surgical airway placed; air moving.','وُضع مجرى هواء جراحي؛ الهواء يتحرك.')}},
 {id:'seal',k:K('Vented chest seal','لاصقة صدر بصمام'),a:'chest',kind:'treat',c:'R',tgt:'sealsite',run:s=>{if(s==='back'){S.seal2=S.t;return K('Seal on the back wound.','لاصقة على جرح الظهر.')}S.seal=S.seal||{t:S.t,last:S.t,v:1};return S.f.chest?K('Vented seal over the chest wound at the end of a breath out.','لاصقة بصمام فوق جرح الصدر في نهاية الزفير.'):K('Seal on — there was no open chest wound on that side.','وُضعت اللاصقة — لم يكن هناك جرح صدري مفتوح في تلك الجهة.')}},
 {id:'needle',k:K('Needle decompression','تخفيف الضغط بالإبرة'),a:'chest',lv:2,kind:'treat',c:'R',tgt:'side',run:s=>{S.ndc=(S.ndc||0)+1;if(tensionActive()){S.decomp=S.t;return K('Rush of air — breathing easier, colour improving.','اندفاع هواء — التنفس أسهل، واللون يتحسن.')}flag('NEEDLE_UNNEEDED');return K('No rush of air; no change.','لا اندفاع هواء؛ لا تغيير.')}},
 {id:'o2',k:K('Oxygen','أكسجين'),a:'chest',lv:3,kind:'treat',c:'H',run:()=>{S.o2=S.t;return K('Oxygen on.','الأكسجين موصول.')}},
 {id:'access',k:K('IV or IO access','خط وريدي أو داخل العظم'),a:'drug',lv:3,kind:'treat',c:'C',run:()=>{S.access=S.access??S.t;return K('IO in, flushing well.','خط داخل العظم يعمل جيداً.')}},
 {id:'txa',k:K('TXA 2 g','حمض الترانيكساميك ٢ غ'),a:'drug',lv:3,kind:'treat',c:'C',run:()=>{const n=needAccess();if(n)return n;S.txa=S.txa??S.t;return [`TXA 2 g given at ${fmt(S.t)}.`,`أُعطي حمض الترانيكساميك ٢ غ عند ${fmt(S.t)}.`]}},
 {id:'blood',k:K('Whole blood transfusion','نقل دم كامل'),a:'drug',lv:3,kind:'treat',c:'C',run:()=>{const n=needAccess();if(n)return n;S.blood=S.blood??S.t;S.ph.units=(S.ph.units||0)+1;return [`Unit ${S.ph.units} of whole blood running.`,`الوحدة ${S.ph.units} من الدم الكامل تُنقل.`]}},
 {id:'calcium',k:K('Calcium 1 g','كالسيوم ١ غ'),a:'drug',lv:3,kind:'treat',c:'C',run:()=>{const n=needAccess();if(n)return n;S.ca=S.ca??S.t;return K('Calcium given.','أُعطي الكالسيوم.')}},
 {id:'binder',k:K('Pelvic binder','حزام الحوض'),a:'abd',lv:3,kind:'treat',c:'C',run:()=>{S.binder=S.binder??S.t;return K('Binder on, over the hips.','الحزام موضوع فوق الوركين.')}},
 {id:'call_medic',k:K('Call for the medic','طلب المسعف'),a:'care',kind:'treat',c:'C',run:()=>{S.medicCalled=S.medicCalled??S.t;return K('Medic is coming to you.','المسعف قادم إليك.')}},
 {id:'blanket',k:K('Hypothermia kit / blanket','عدة منع انخفاض الحرارة / بطانية'),a:'care',kind:'treat',c:'H',run:()=>{S.hypo=S.hypo??S.t;return K('Off the ground, wrapped, head covered.','مرفوع عن الأرض، ملفوف، والرأس مغطى.')}},
 {id:'eyeshield',k:K('Rigid eye shield','واقي عين صلب'),a:'head',kind:'treat',c:'H',run:()=>{S.eyeS=S.t;return K('Rigid shield over the eye.','واقٍ صلب فوق العين.')}},
 {id:'smr',k:K('Spinal motion restriction','تقييد حركة العمود الفقري'),a:'care',kind:'treat',c:'H',run:()=>{S.smr=S.t;S.spineDone=1;if(!S.f.spine)flag('SMR_UNNEEDED');return K('Spine restricted.','قُيّد العمود الفقري.')}},
 {id:'cwmp',k:K('Combat wound medication pack','حزمة أدوية الجروح القتالية'),a:'drug',lv:2,kind:'treat',c:'P',run:()=>{if(!canSwallow())flag('PO_UNSAFE');S.pain={t:S.t,d:'cwmp'};return K('Wound pack taken by mouth.','أُخذت حزمة الأدوية بالفم.')}},
 {id:'ketamine',k:K('Ketamine','كيتامين'),a:'drug',lv:3,kind:'treat',c:'P',run:()=>{S.pain={t:S.t,d:'ket'};return K('Ketamine given; disarm him.','أُعطي الكيتامين؛ انزع سلاحه.')}},
 {id:'abx_po',k:K('Cefadroxil 1 g by mouth','سيفادروكسيل ١ غ بالفم'),a:'drug',lv:2,kind:'treat',c:'P',run:()=>{if(!canSwallow())flag('PO_UNSAFE');S.abx={t:S.t,d:'po'};return K('Cefadroxil taken.','أُخذ السيفادروكسيل.')}},
 {id:'abx_iv',k:K('Ceftriaxone 2 g IV/IO/IM','سيفترياكسون ٢ غ وريدي/داخل العظم/عضلي'),a:'drug',lv:3,kind:'treat',c:'P',run:()=>{S.abx={t:S.t,d:'iv'};return K('Ceftriaxone given.','أُعطي السيفترياكسون.')}},
 {id:'dress',k:K('Dress the wounds','تضميد الجروح'),a:'care',kind:'treat',c:'P',run:()=>{S.dressed=S.t;return K('Wounds dressed.','ضُمّدت الجروح.')}},
 {id:'splint',k:K('Splint the fracture','تجبير الكسر'),a:'limb',lv:2,kind:'treat',c:'P',run:()=>{S.splint=S.t;return S.f.fracture?K('Splinted; pulses checked before and after.','جُبّر؛ فُحص النبض قبل وبعد.'):K('Splint on — no fracture found.','وُضعت الجبيرة — لا كسر.')}},
 {id:'evis',k:K('Cover the evisceration (moist dressing)','تغطية الأحشاء (ضماد رطب)'),a:'abd',kind:'treat',c:'P',run:()=>{S.evisC=S.t;return K('Bowel covered with a moist sterile dressing.','غُطّيت الأمعاء بضماد معقم رطب.')}},
 {id:'cover',k:K('Move the casualty into cover','نقل المصاب إلى الساتر'),a:'care',kind:'move',c:'M',run:()=>{if(S.phase!=='CUF')return K('Already in cover.','أنتما في الساتر بالفعل.');S.phase='TFC';S.coverT=S.t;mark('TFC');return K('In cover. Firing has moved away — tactical field care.','في الساتر. ابتعد إطلاق النار — الرعاية الميدانية التكتيكية.')}},
 {id:'card',k:K('Fill in the casualty card','تعبئة بطاقة المصاب'),a:'care',kind:'treat',c:'P',run:()=>{S.card=S.t;return K('Casualty card filled in.','عُبّئت بطاقة المصاب.')}},
 {id:'evac_req',k:K('Send the evacuation request','إرسال طلب الإخلاء'),a:'care',kind:'treat',c:'P',run:()=>{S.evacReq=S.evacReq??S.t;return K('Evacuation request sent; helicopter in 10 minutes.','أُرسل طلب الإخلاء؛ المروحية خلال ١٠ دقائق.')}},
 {id:'load',k:K('Load for evacuation','التحميل للإخلاء'),a:'care',kind:'move',c:'E',run:()=>{if(S.phase==='TACEVAC')return K('Already on the aircraft.','أنتما على متن الطائرة بالفعل.');if(S.phase==='CUF')return K('Get to cover first.','اذهب إلى الساتر أولاً.');S.phase='TACEVAC';S.evacT=S.t;mark('E');if(S.f.chest&&S.seal&&!S.decomp&&S.tensOn==null&&S.f.tensionAfter>=1200&&S.seal.t+S.f.tensionAfter>S.t+90)S.f.tensionAfter=S.t+90-S.seal.t;return K('On the aircraft. Evacuation care — keep reassessing.','على متن الطائرة. رعاية الإخلاء — واصل إعادة التقييم.')}},
 {id:'mist',k:K('Hand over (MIST) and finish','التسليم (MIST) والإنهاء'),a:'care',kind:'move',c:'E',run:()=>{S.marks.E=S.marks.E??S.t;setTimeout(freeEnd,600);return K('Handed over: mechanism, injuries, signs, treatment.','سُلّم: الآلية، الإصابات، العلامات، العلاج.')}}];
const FAI=Object.fromEntries(FA.map(a=>[a.id,a]));
const faOK=a=>(a.lv||1)<=tierLv();
// voice: one option per action (and per limb / side), matched by the normal speech matcher; short spoken aliases in both languages
const FVOICE={sweep:[['blood sweep','sweep','check for bleeding'],['مسح','مسح النزيف','ابحث عن النزيف']],chk_air:[['airway','check airway','check the airway'],['مجرى الهواء','افحص مجرى الهواء']],avpu:[['avpu','responsive','check responsiveness'],['الاستجابة','افحص الاستجابة']],
 chk_br:[['breathing','check breathing','expose the chest','expose chest'],['التنفس','افحص التنفس','اكشف الصدر']],chk_back:[['check back','check the back','log roll'],['الظهر','افحص الظهر']],chk_pulse:[['pulse','radial pulse','check pulse'],['النبض','افحص النبض']],
 chk_pelvis:[['pelvis','check pelvis'],['الحوض','افحص الحوض']],chk_pupils:[['pupils','check pupils'],['الحدقة','الحدقتين']],chk_temp:[['temperature','check temperature'],['الحرارة']],survey:[['head to toe','secondary survey','other injuries'],['من الرأس إلى القدم','إصابات أخرى']],
 reass_tq:[['reassess tourniquet','reassess tourniquets','check tourniquet'],['إعادة تقييم العاصبة','افحص العاصبة']],pulseox:[['pulse ox','pulse oximeter','oximeter','saturation'],['مقياس التأكسج','التشبع']],ecg:[['monitor','ecg','monitor leads'],['جهاز المراقبة','التخطيط']],
 pack:[['pack','packing','pack the wound','hemostatic gauze','combat gauze'],['حشو','احش الجرح','شاش مرقئ']],pdress:[['pressure dressing'],['ضماد ضاغط']],recovery:[['recovery position','recovery'],['وضعية الإفاقة']],npa:[['npa','nasal airway','nasopharyngeal'],['أنبوب أنفي','الأنبوب الأنفي']],
 suction:[['suction'],['شفط']],sitlean:[['sit up','lean forward','sit him up'],['اجلس','أجلسه']],cric:[['cric','surgical airway','cricothyroidotomy'],['مجرى هواء جراحي']],o2:[['oxygen'],['أكسجين','الأكسجين']],
 access:[['iv','io','access','iv access','io access'],['خط وريدي','داخل العظم']],txa:[['txa','tranexamic acid'],['ترانيكساميك','حمض الترانيكساميك']],blood:[['blood','whole blood','transfusion'],['دم','دم كامل','نقل الدم']],calcium:[['calcium'],['كالسيوم']],
 binder:[['binder','pelvic binder'],['حزام الحوض']],call_medic:[['call medic','call the medic','medic'],['المسعف','اطلب المسعف']],blanket:[['blanket','hypothermia kit','hypothermia','keep him warm'],['بطانية','انخفاض الحرارة','دفّئه']],
 eyeshield:[['eye shield','shield the eye'],['واقي العين']],smr:[['spinal','spine','c collar','spinal restriction'],['العمود الفقري','تقييد العمود الفقري']],cwmp:[['wound pack','pill pack','medication pack'],['حزمة الأدوية','حزمة أدوية الجروح']],
 ketamine:[['ketamine'],['كيتامين']],abx_po:[['cefadroxil','oral antibiotic','antibiotic by mouth'],['سيفادروكسيل','مضاد بالفم']],abx_iv:[['ceftriaxone','iv antibiotic'],['سيفترياكسون']],dress:[['dress the wounds','dress wounds','dressing'],['تضميد','ضمّد الجروح']],
 splint:[['splint'],['جبيرة','جبّر']],evis:[['cover the bowel','cover bowel','evisceration'],['الأحشاء','غطّ الأمعاء']],cover:[['move to cover','into cover','cover'],['الساتر','إلى الساتر']],card:[['card','casualty card'],['البطاقة','بطاقة المصاب']],
 evac_req:[['nine line','9 line','evac request','request evacuation','call evac'],['طلب الإخلاء','اطلب الإخلاء']],load:[['load','load him','load for evacuation'],['التحميل','حمّله']],mist:[['handover','hand over','mist','finish'],['التسليم','سلّم']],
 tq:[['tourniquet','tq'],['عاصبة']],seal:[['chest seal','seal'],['لاصقة','لاصقة صدر']],needle:[['needle','needle decompression','decompress'],['إبرة','تخفيف الضغط']]};
const LSAY={armR:[['right arm'],['الذراع اليمنى']],armL:[['left arm'],['الذراع اليسرى']],legR:[['right leg'],['الساق اليمنى']],legL:[['left leg'],['الساق اليسرى']],L:[['left'],['اليسرى','الأيسر']],R:[['right'],['اليمنى','الأيمن']],back:[['back'],['الظهر']]};
function freeOpts(){const o=[];const al=(id,arg)=>{const v=FVOICE[id];if(!v)return [];if(!arg)return [...v[0],...v[1]];const L=LSAY[arg]||[[],[]],out=[];for(let i=0;i<2;i++)for(const a of v[i])for(const l of L[i])out.push(a+' '+l,l+' '+a);return out};
 for(const a of FA){if(!faOK(a))continue;
  if(a.tgt){const args=a.tgt==='limb'?LIMBS4:a.tgt==='side'?['L','R']:['L','R','back'];for(const x of args)o.push({k:[`${a.k[0]} ${x in LIMBNM?LIMBNM[x][0].toLowerCase():x==='back'?'back':trI(sideNm(x),0)}`,`${a.k[1]} ${x in LIMBNM?LIMBNM[x][1]:x==='back'?'الظهر':trI(sideNm(x),1)}`],free:a.id,arg:x,alt:al(a.id,x)});
   o.push({k:a.k,free:a.id,alt:al(a.id)})}
  else o.push({k:a.k,free:a.id,alt:al(a.id)})}return o}
function freeRun(id,arg,pos){const a=FAI[id];if(!a||!S||!S.free||S.done||(S.ph&&S.ph.dead))return null;if(!S.run)start(true);
 if(!faOK(a)){const r=K('Not in your kit at this tier — call the medic.','ليست في حقيبتك في هذا المستوى — اطلب المسعف.');freeSay(r);return r}
 if(a.tgt&&!arg&&S.heard&&Date.now()-S.heard.at<3000){const t=' '+S.heard.raw.toLowerCase()+' ',R_=/\bright\b|اليمنى|الأيمن|يمين/.test(t),L_=/\bleft\b|اليسرى|الأيسر|يسار/.test(t),arm=/\barm\b|ذراع/.test(t),leg=/\bleg\b|\bthigh\b|ساق|فخذ/.test(t),bk=/\bback\b|الظهر/.test(t);
  if(a.tgt==='limb'&&(R_||L_)&&(arm||leg))arg=(arm?'arm':'leg')+(R_?'R':'L');else if(a.tgt!=='limb'&&bk&&a.tgt==='sealsite')arg='back';else if(a.tgt!=='limb'&&(R_||L_))arg=R_?'R':'L'}
 {const okT=a.tgt==='limb'?LIMBS4.includes(arg):a.tgt==='side'?['L','R'].includes(arg):a.tgt==='sealsite'?['L','R','back'].includes(arg):true;
  if(!okT){const r=a.tgt==='limb'?K('Which limb? Say right or left, arm or leg.','أي طرف؟ قل الأيمن أو الأيسر، ذراع أو ساق.'):K('Which side? Say left or right.','أي جهة؟ قل الأيسر أو الأيمن.');freeSay(r);return r}}
 if(a.kind==='treat'&&S.phase==='CUF'&&a.c!=='M')flag('CUF_CARE');
 if(a.kind==='treat'&&a.c!=='M'&&massiveNow()&&!S.fired.bleedFirst){S.fired.bleedFirst=1;flag('BLEED_NOT_FIRST')}
 const lab=a.tgt==='limb'&&arg?[`${a.k[0]} — ${LIMBNM[arg][0].toLowerCase()}`,`${a.k[1]} — ${LIMBNM[arg][1]}`]:a.tgt&&arg?[`${a.k[0]} — ${arg==='back'?'back':trI(sideNm(arg),0)}`,`${a.k[1]} — ${arg==='back'?'الظهر':trI(sideNm(arg),1)}`]:a.k;
 {const sec=S.phase==='CUF'?'CUF':S.phase==='TACEVAC'?'E':a.c;if(S.seq[S.seq.length-1].sec!==sec)S.seq.push({sec,t:S.t})}
 const r=a.run(arg,pos);S.flog.push({t:S.t,id,arg:arg||null,kind:a.kind,c:a.c,ph:S.phase,lab,r});
 log('MEDIC',lab);freeSay(r);S.lastAct=Date.now();S.nudgeN=0;render();return r}
function freeSay(r){S.fLast=r;log('VA',r);speak(r,1);const b=$('#freeLast');if(b)b.textContent=tr(r)}
function freeEnd(){if(!S||!S.free||S.done)return;S.marks.H=S.marks.H??S.t;goTo('end')}
function freeTick(){if(!S||!S.free||!S.run||S.done||(S.ph&&S.ph.dead))return;
 if(S.press!=null&&!S.jctl&&S.t-S.press>=180){S.jctl=S.t;freeSay(K('Three minutes of pressure: the junctional bleeding has stopped.','ثلاث دقائق من الضغط: توقف النزيف الموصلي.'))}
 if(S.t-S.sc.t0>=2400){freeSay(K('Time is up for this case.','انتهى وقت هذه الحالة.'));freeEnd();return}
 if(S.free==='stall'&&Date.now()-(S.lastAct||Date.now())>25000){S.lastAct=Date.now();S.nudges=(S.nudges||0)+1;const nx=freeExpect().find(x=>!x.done);
  flag('FREE_NUDGE');freeSay(nx?[`Think it through: ${nx.hint[0]}`,`فكّر: ${nx.hint[1]}`]:K('Think it through: what does this casualty need next?','فكّر: ماذا يحتاج هذا المصاب الآن؟'))}}
// expected care for this casualty, in order — used for nudges and for the debrief
function freeExpect(){const f=S.f,lv=tierLv(),did=id=>S.flog.some(x=>x.id===id),e=[],add=(lab,hint,done)=>e.push({lab,hint,done:!!done});
 const cuf=S.sc.start==='cuf_start';
 if(f.limb)for(const l of limbs())add([`Tourniquet — ${LIMBNM[l.id][0].toLowerCase()}${cuf?', high and tight':''}`,`عاصبة — ${LIMBNM[l.id][1]}${cuf?'، عالياً ومشدوداً':''}`],K('massive bleeding.','النزيف الشديد.'),!limbBleeding(l));
 if(cuf)add(K('Move into cover','النقل إلى الساتر'),K('you are still under fire.','ما زلت تحت النيران.'),S.phase!=='CUF');
 if(f.junc)add(K('Pack the junctional wound, 3 min pressure','حشو الجرح الموصلي وضغط ٣ دقائق'),K('massive bleeding.','النزيف الشديد.'),S.press!=null);
 if(f.dressBleed)add(K('Pressure dressing','ضماد ضاغط'),K('bleeding.','النزيف.'),S.pdress!=null);
 add(K('Check the airway','فحص مجرى الهواء'),K('the airway.','مجرى الهواء.'),did('chk_air'));
 if(f.airway==='unresponsive')add(K('Recovery position or NPA','وضعية الإفاقة أو أنبوب أنفي'),K('the airway.','مجرى الهواء.'),S.apos!=null||S.npa!=null);
 if(f.vomit)add(K('Clear the vomit','تنظيف القيء'),K('the airway.','مجرى الهواء.'),S.suct!=null);
 if(f.obstructs)add(lv>=3?K('Surgical airway','مجرى هواء جراحي'):K('Sit up, lean forward; call the medic','الجلوس والانحناء؛ اطلب المسعف'),K('the airway.','مجرى الهواء.'),S.cric!=null||(lv<3&&S.sitUp!=null));
 add(K('Expose and check breathing','كشف الصدر وفحص التنفس'),K('breathing.','التنفس.'),did('chk_br'));
 if(f.chest)add(K('Vented chest seal','لاصقة صدر بصمام'),K('breathing.','التنفس.'),S.seal);
 if(f.exit)add(K('Check the back; seal the exit wound','فحص الظهر؛ لاصقة على المخرج'),K('breathing.','التنفس.'),S.seal2!=null);
 if(f.chest||f.ptx)add(K('Watch for tension; needle decompression if it develops','راقب الاسترواح الضاغط؛ إبرة إن ظهر'),K('breathing.','التنفس.'),S.tensOn==null||S.decomp);
 add(K('Check radial pulse and skin','فحص النبض الكعبري والجلد'),K('circulation.','الدورة الدموية.'),did('chk_pulse'));
 if(f.shock||f.internal){if(lv>=3){add(K('IV/IO access','خط وريدي أو داخل العظم'),K('circulation.','الدورة الدموية.'),S.access!=null);add(K('Whole blood, then calcium','دم كامل ثم كالسيوم'),K('circulation.','الدورة الدموية.'),S.blood!=null)}else add(K('Call the medic for shock care','اطلب المسعف لعلاج الصدمة'),K('circulation.','الدورة الدموية.'),S.medicCalled!=null)}
 if(txaInd()&&lv>=3)add(K('TXA within 3 hours','حمض الترانيكساميك خلال ٣ ساعات'),K('circulation.','الدورة الدموية.'),S.txa!=null);
 if(f.binder)add(lv>=3?K('Pelvic binder','حزام الحوض'):K('Call the medic for a pelvic binder','اطلب المسعف لحزام الحوض'),K('circulation.','الدورة الدموية.'),S.binder!=null||(lv<3&&S.medicCalled!=null));
 add(K('Prevent hypothermia','الوقاية من انخفاض الحرارة'),K('hypothermia.','انخفاض الحرارة.'),S.hypo!=null);
 if(f.tbi)add(K('Head injury: pupils, oxygen','إصابة الرأس: الحدقتان، الأكسجين'),K('the head injury.','إصابة الرأس.'),S.pupils!=null);
 if(f.eye)add(K('Rigid eye shield','واقي عين صلب'),K('the eye.','العين.'),S.eyeS!=null);
 if(f.spine)add(K('Spinal motion restriction','تقييد حركة العمود الفقري'),K('the spine.','العمود الفقري.'),S.smr!=null);
 add(K('Pain control','تسكين الألم'),K('pain.','الألم.'),S.pain);add(K('Antibiotics for open wounds','مضادات حيوية للجروح المفتوحة'),K('antibiotics.','المضادات الحيوية.'),S.abx);
 if(f.fracture)add(K('Splint','تجبير'),K('the fracture.','الكسر.'),S.splint!=null);if(f.evis)add(K('Cover the evisceration','تغطية الأحشاء'),K('the abdomen.','البطن.'),S.evisC!=null);
 add(K('Casualty card and evacuation request','بطاقة المصاب وطلب الإخلاء'),K('evacuation.','الإخلاء.'),S.card!=null&&S.evacReq!=null);
 add(K('Reassess in evacuation; hand over (MIST)','إعادة التقييم في الإخلاء؛ التسليم (MIST)'),K('the handover.','التسليم.'),S.marks.E!=null);
 return e}
function freeScore(){const f=S.f,t0=S.sc.t0,lv=tierLv(),it=[],did=id=>S.flog.some(x=>x.id===id),n=id=>S.errs.filter(e=>e.id===id).length;
 const add=(ph,label,max,got,note)=>it.push({ph,label,max,got:clamp(Math.round(got),0,max),note}),YES=K('Done.','تم.'),NO=K('Not done.','لم يُنفَّذ.');
 const miss=(id,cond)=>{if(cond&&!n(id))S.errs.push({id,t:S.t,sev:RULES[id].sev,live:false})};
 const cuf=S.sc.start==='cuf_start',massive=!!(f.limb||f.junc);
 if(f.limb){const nL=Math.max(1,limbs().length),tgt=60+30*(nL-1),d=S.first.allTq==null?null:S.first.allTq-t0,left=bleedingLimbs().length;
  add('M',K('Every bleeding limb controlled','السيطرة على كل طرف نازف'),10,left?0:10,left?K('Bleeding not controlled.','لم يُسيطر على النزيف.'):YES);
  add('M',[`Tourniquet speed, target ${tgt} s`,`سرعة العاصبات، الهدف ${tgt} ث`],8,d==null?0:d<=tgt?8:d<=tgt*2?4:1,d==null?NO:[`${fmt(d)} after first contact.`,`بعد ${fmt(d)} من أول تماس.`]);miss('MISSED_HEM',left)}
 if(f.junc){const d=S.press==null?null:S.press-t0;add('M',K('Junctional wound packed, target 90 s','حشو الجرح الموصلي، الهدف 90 ث'),10,d==null?0:d<=90?10:d<=180?5:2,d==null?NO:[`Packed ${fmt(d)} after first contact.`,`الحشو بعد ${fmt(d)} من أول تماس.`]);miss('MISSED_HEM',S.press==null)}
 if(massive)add('M',K('Bleeding treated before anything else','علاج النزيف قبل أي شيء آخر'),6,n('BLEED_NOT_FIRST')?0:6,n('BLEED_NOT_FIRST')?K('Other care started while massive bleeding continued.','بدأت رعاية أخرى والنزيف الشديد مستمر.'):YES);
 else add('M',K('Blood sweep, no unnecessary tourniquet','مسح النزيف، دون عاصبة غير لازمة'),8,(did('sweep')?4:0)+(n('TQ_UNNEEDED')?0:4),n('TQ_UNNEEDED')?K('Tourniquet on a limb that was not bleeding.','عاصبة على طرف غير نازف.'):did('sweep')?YES:K('No blood sweep.','لم يُجرَ مسح للنزيف.'));
 if(cuf)add('M',K('Under fire: bleeding only, then into cover','تحت النيران: النزيف فقط، ثم إلى الساتر'),5,(n('CUF_CARE')?0:3)+(S.phase!=='CUF'?2:0),n('CUF_CARE')?K('Other care done while under fire.','رعاية أخرى تحت النيران.'):S.phase==='CUF'?K('Never moved into cover.','لم ينتقل إلى الساتر.'):YES);
 if(f.dressBleed)add('M',K('Pressure dressing','ضماد ضاغط'),4,S.pdress!=null?4:0,S.pdress!=null?YES:NO);
 add('A',K('Airway assessed','تقييم مجرى الهواء'),4,did('chk_air')?4:0,did('chk_air')?YES:NO);
 {let g=8,why=K('No intervention needed.','لا حاجة لتدخل.');
  if(f.obstructs){const ok=S.cric!=null||(lv<3&&S.sitUp!=null);g=ok?8:0;why=ok?YES:K('Obstruction not relieved.','لم يُرفع الانسداد.');miss('MISSED_AIRWAY',!ok)}
  else if(f.vomit){g=S.suct!=null||S.apos!=null?8:0;why=g?YES:K('Vomit not cleared.','لم يُنظّف القيء.');miss('MISSED_VOMIT',!g)}
  else if(f.airway==='unresponsive'){g=S.apos!=null||S.npa!=null?8:0;why=g?YES:K('Unconscious casualty left on his back with no airway adjunct.','مصاب فاقد الوعي تُرك على ظهره دون أداة لمجرى الهواء.');miss('MISSED_AIRWAY',!g)}
  else{g=8-(n('FALSE_OBSTRUCTION')?8:0)-(S.npaAwake?3:0);if(g<8)why=K('Unneeded airway procedure.','إجراء غير لازم لمجرى الهواء.')}
  add('A',K('Airway managed','إدارة مجرى الهواء'),8,g,why)}
 add('R',K('Breathing assessed (chest exposed)','تقييم التنفس (كشف الصدر)'),4,did('chk_br')?4:0,did('chk_br')?YES:NO);
 if(f.chest){add('R',K('Open chest wound sealed','إغلاق جرح الصدر المفتوح'),7,S.seal?7:0,S.seal?YES:NO);miss('MISSED_SEAL',!S.seal)}
 if(f.exit)add('R',K('Back checked, exit wound sealed','فحص الظهر وإغلاق المخرج'),4,S.seal2!=null?4:S.backChk!=null?2:0,S.seal2!=null?YES:NO);
 if(S.tensOn!=null){const d=S.decomp?S.decomp-S.tensOn:null;add('R',K('Tension pneumothorax decompressed','تخفيف الاسترواح الضاغط'),8,d==null?0:d<=120?8:d<=240?4:1,d==null?K('Not decompressed.','لم يُخفَّف.'):[`${fmt(d)} after it began.`,`بعد ${fmt(d)} من بدايته.`]);miss('MISSED_TENSION',d==null)}
 if(n('NEEDLE_UNNEEDED'))add('R',K('No needle without signs of tension','لا إبرة دون علامات الاسترواح'),3,0,K('Needle with no tension.','إبرة دون استرواح ضاغط.'));
 add('C',K('Circulation assessed (radial pulse, skin)','تقييم الدورة (النبض الكعبري، الجلد)'),4,did('chk_pulse')||(S.mon||0)>=1?4:0,did('chk_pulse')?YES:NO);
 if(f.shock||f.internal){if(lv>=3){add('C',K('IV/IO access','خط وريدي أو داخل العظم'),3,S.access!=null?3:0,S.access!=null?YES:NO);add('C',K('Whole blood for shock','دم كامل للصدمة'),5,S.blood!=null?5:0,S.blood!=null?YES:NO);add('C',K('Calcium with blood','كالسيوم مع الدم'),2,S.blood==null?0:S.ca!=null?2:0,S.ca!=null?YES:NO);miss('MISSED_SHOCK',S.blood==null)}
  else{add('C',K('Medic called for shock care','طلب المسعف لعلاج الصدمة'),6,S.medicCalled!=null?6:0,S.medicCalled!=null?YES:NO);miss('MISSED_SHOCK',S.medicCalled==null)}}
 else add('C',K('No unneeded IV, fluids or blood','لا خط وريدي أو سوائل أو دم دون حاجة'),4,S.blood==null?4:1,S.blood==null?YES:K('Blood given without shock.','أُعطي دم دون صدمة.'));
 if(txaInd()&&lv>=3){add('C',K('TXA within 3 hours','حمض الترانيكساميك خلال ٣ ساعات'),4,S.txa==null?0:S.txa-t0<=10800?4:1,S.txa==null?NO:[`Given at ${fmt(S.txa)}.`,`أُعطي عند ${fmt(S.txa)}.`]);miss('MISSED_TXA',S.txa==null)}
 if(f.binder){const ok=S.binder!=null||(lv<3&&S.medicCalled!=null);add('C',K('Pelvic binder','حزام الحوض'),4,ok?4:0,ok?YES:NO);miss('MISSED_BINDER',!ok)}
 add('H',K('Hypothermia prevention','الوقاية من انخفاض الحرارة'),4,S.hypo!=null?4:0,S.hypo!=null?YES:NO);miss('MISSED_HYPO',S.hypo==null);
 if(f.tbi)add('H',K('Head injury: pupils and oxygen','إصابة الرأس: الحدقتان والأكسجين'),4,(S.pupils!=null?2:0)+(S.o2!=null||lv<3?2:0),S.pupils!=null?YES:NO);
 if(f.eye)add('H',K('Rigid eye shield','واقي عين صلب'),4,S.eyeS!=null?4:0,S.eyeS!=null?YES:NO);
 if(f.spine)add('H',K('Spinal motion restriction','تقييد حركة العمود الفقري'),3,S.smr!=null?3:0,S.smr!=null?YES:NO);
 add('P',K('Analgesia','تسكين الألم'),3,!S.pain?0:n('PO_UNSAFE')&&S.pain.d==='cwmp'?0:3,S.pain?YES:NO);miss('MISSED_PAIN',!S.pain&&f.pain);
 add('P',K('Antibiotics for open wounds','مضادات حيوية للجروح المفتوحة'),3,!S.abx?0:n('PO_UNSAFE')&&S.abx.d==='po'?0:3,S.abx?YES:NO);miss('MISSED_ABX',!S.abx&&f.open);
 if(f.fracture){add('P',K('Fracture splinted','تجبير الكسر'),3,S.splint!=null?3:0,S.splint!=null?YES:NO);miss('MISSED_SPLINT',S.splint==null)}
 if(f.evis)add('P',K('Evisceration covered','تغطية الأحشاء'),3,S.evisC!=null?3:0,S.evisC!=null?YES:NO);
 add('P',K('Casualty card and evacuation request','بطاقة المصاب وطلب الإخلاء'),4,(S.card!=null?2:0)+(S.evacReq!=null?2:0),S.card!=null&&S.evacReq!=null?YES:NO);
 const eT=S.evacT,reE=eT!=null&&S.flog.some(x=>x.t>=eT&&x.kind==='assess');
 add('E',K('Reassessed during evacuation','إعادة التقييم أثناء الإخلاء'),4,reE?4:0,reE?YES:eT==null?K('Never loaded for evacuation.','لم يُحمَّل للإخلاء.'):NO);
 add('E',K('Oxygen when indicated','الأكسجين عند الاستطباب'),2,!o2Needed()||lv<3||S.o2!=null?2:0,S.o2!=null?YES:o2Needed()&&lv>=3?NO:K('Not needed.','غير لازم.'));
 add('E',K('Handover (MIST)','التسليم (MIST)'),2,S.marks.E!=null?2:0,S.marks.E!=null?YES:NO);
 for(const [k,m] of PH){const xs=it.filter(x=>x.ph===k),tot=xs.reduce((a,x)=>a+x.max,0);if(!tot)continue;const fct=m/tot;xs.forEach(x=>{x.max=+(x.max*fct).toFixed(1);x.got=+(x.got*fct).toFixed(1)})}
 const ph={};PH.forEach(([k])=>ph[k]=Math.round(it.filter(x=>x.ph===k).reduce((a,x)=>a+x.got,0)));
 const ded=3*(S.nudges||0)+3*n('WRONG_SITE')+2*n('TQ_UNNEEDED')+2*n('PO_UNSAFE')+2*n('SMR_UNNEEDED');
 const dead=S.ph&&S.ph.dead;let total=Math.max(0,PH.reduce((a,[k])=>a+ph[k],0)-ded);if(dead)total=Math.min(total,40);
 return {it,ph,ded,total,dead,time:S.marks.H!=null?S.marks.H-t0:null,free:S.free,seq:S.flog.slice(),exp:freeExpect()}}
function freeSeqHTML(r){if(!r||!r.free)return '';const seq=r.seq||[],exp=r.exp||[];
 return `<div class="fseq"><div><h4>${tr(K('What you did','ما فعلته'))}</h4><ol>${seq.length?seq.map(x=>`<li><span class="t">${fmt(x.t)}</span> ${esc(tr(x.lab))}${x.ph==='CUF'&&x.kind==='treat'&&x.c!=='M'?' <em class="bad">'+tr(K('under fire','تحت النيران'))+'</em>':''}</li>`).join(''):`<li class="note">${tr(K('No actions.','لا إجراءات.'))}</li>`}</ol></div>
 <div><h4>${tr(K('Expected, in order','المتوقع، بالترتيب'))}</h4><ol>${exp.map(x=>`<li class="${x.done?'ok':'miss'}">${x.done?'✓':'✗'} ${esc(tr(x.lab))}</li>`).join('')}</ol></div></div>`}

function trainScore(){return S.free?freeScore():trainScoreG()}
function trainScoreG(){
 const n=id=>S.errs.filter(e=>e.id===id&&!((e.id==='TQ_REASSESS_OVERDUE'||e.id==='TQ_6H')&&e.t<S.sc.t0+180)).length,f=S.f,t0=S.sc.t0,it=[];
 const add=(ph,label,max,got,note)=>it.push({ph,label,max,got:clamp(Math.round(got),0,max),note});
 const OK=K('Correct call.','قرار صحيح.');
 add('M',K('Found or cleared massive bleeding','اكتشاف النزيف الشديد أو استبعاده'),10,n('MISSED_HEM')?0:10,n('MISSED_HEM')?K('Said "none" with massive bleeding present.','قال "لا يوجد" مع وجود نزيف شديد.'):OK);
 if(f.limb){const nL=Math.max(1,(f.limbs||[]).length),tgt=60+30*(nL-1),d=S.first.allTq==null?null:S.first.allTq-t0;add('M',[`Tourniquet speed${nL>1?' (all '+nL+' limbs)':''}, target ${tgt} s`,`سرعة العاصبات${nL>1?' ('+nL+' أطراف)':''}، الهدف ${tgt} ث`],8,d==null?0:d<=tgt?8:d<=tgt*2?4:1,d==null?K('Not every bleeding limb was controlled.','لم يُسيطر على كل الأطراف النازفة.'):[`All bleeding controlled ${fmt(d)} after first contact.`,`سُيطر على كل النزيف بعد ${fmt(d)} من أول تماس.`])}
 if(f.tqFail&&S.failAt!=null){const d=S.failFix!=null&&S.failAt!=null?S.failFix-S.failAt:null;add('M',K('Rebleed control after tourniquet failure','السيطرة على النزيف بعد فشل العاصبة'),4,d==null?0:d<=60?4:d<=120?2:0,d==null?(S.failAt!=null?K('Not controlled.','لم يُسيطر عليه.'):K('Failure did not occur in this run.','لم يحدث الفشل في هذا التمرين.')):[`Controlled ${fmt(d)} after it started.`,`سُيطر عليه بعد ${fmt(d)} من بدايته.`])}
 else if(f.junc){const d=S.press==null?null:S.press-t0;add('M',K('Packing speed, target 90 s','سرعة الحشو، الهدف 90 ث'),8,d==null?0:d<=90?8:d<=180?4:1,d==null?K('Wound not packed.','لم يُحشَ الجرح.'):[`Packed ${fmt(d)} after first contact.`,`الحشو بعد ${fmt(d)} من أول تماس.`])}
 else if(f.priorTQ){const q=S.tqs[0];const late=t0>=7200,okRe=q.re!=null&&(late?q.re-t0<=300:q.re<=7200);add('M',late?K('Overdue tourniquet reassessed on arrival','إعادة تقييم العاصبة المتأخرة عند الوصول'):K('Tourniquet reassessed within 2 h','إعادة تقييم العاصبة خلال ساعتين'),8,okRe?8:q.re!=null?3:0,q.re!=null?[`Reassessed ${hm(q.re,0)} after application.`,`أُعيد التقييم بعد ${hm(q.re,1)} من التركيب.`]:K('Not reassessed.','لم يُعد التقييم.'))}
 else add('M',K('Hemorrhage control','السيطرة على النزيف'),8,8,K('Nothing to control.','لا شيء يستدعي السيطرة.'));
 const md=['SEQ_TQ_REASSESS','JUNC_PRESSURE','TQ_CONV_TIER','TQ_6H_CONV','CONV_CONTRA','TQ_REASSESS_OVERDUE'].filter(x=>n(x));
 add('M',K('Tourniquet and pressure discipline','انضباط العاصبة والضغط'),7,7-4*md.length,md.length?[0,1].map(i=>(i?'مخالفات: ':'Flagged: ')+md.map(x=>SHORT[x][i]).join(i?'، ':', ')+'.'):K('No gate or sequence flags.','لا مخالفات منع أو تسلسل.'));
 add('A',K('Airway assessment','تقييم مجرى الهواء'),8,n('ASSESS_AIRWAY')||n('MISSED_OBSTRUCTION')?0:8,n('ASSESS_AIRWAY')?K('Airway status called wrongly.','قُيّمت حالة مجرى الهواء بشكل خاطئ.'):n('MISSED_OBSTRUCTION')?K('Called the airway clear while it was obstructed.','اعتبر مجرى الهواء سالكاً وهو مسدود.'):OK);
 {const fa=f.airway;let g=7,why=K('None needed.','لا حاجة.');
  if(f.obstructs){g=S.cric!=null?7:0;why=S.cric!=null?[`Surgical airway at ${fmt(S.cric)}.`,`مجرى هواء جراحي عند ${fmt(S.cric)}.`]:K('Obstruction never relieved.','لم يُرفع الانسداد.')}
  else if(f.vomit){g=S.suct!=null?7:(S.apos??S.npa)!=null?3:0;why=S.suct!=null?K('Rolled and suctioned.','قُلب وشُفط.'):K('Vomit not cleared.','لم يُنظّف القيء.')}
  else if(fa==='unresponsive'){g=(S.apos??S.npa)!=null?7:0;why=(S.apos??S.npa)!=null?K('Airway opened and placed in the recovery position.','فُتح مجرى الهواء ووُضع المصاب في وضعية الإفاقة.'):K('Airway not opened or positioned.','لم يُفتح مجرى الهواء ولم يوضع بالوضعية.')}
  else if(fa==='protect'){const bad=n('FALSE_OBSTRUCTION')||S.npa!=null||S.cric!=null;g=bad?0:7;why=bad?K('Unnecessary adjunct or surgical airway.','أداة أو مجرى هواء جراحي غير ضروري.'):K('Allowed to protect his own airway.','تُرك يحمي مجرى هوائه بنفسه.')}
  add('A',K('Airway intervention','تدخل مجرى الهواء'),7,g,why)}
 add('R',K('Open chest wound','الجرح الصدري المفتوح'),8,n('MISSED_CHEST')?0:8,n('MISSED_CHEST')?K('Missed the open chest wound.','فات اكتشاف الجرح الصدري المفتوح.'):f.chest?K('Found and sealed.','اكتُشف ولُصق.'):K('Correctly cleared.','استُبعد بشكل صحيح.'));
 if(f.chest)add('R',K('Back and armpits checked','فحص الظهر والإبطين'),3,n('MISSED_EXIT')?0:S.backChk!=null?3:0,n('MISSED_EXIT')?K('Exit wound missed.','فات المخرج.'):S.backChk!=null?(S.seal2!=null?K('Exit wound found and sealed.','اكتُشف المخرج وأُغلق.'):K('Checked.','فُحص.')):K('Back not checked.','لم يُفحص الظهر.'));
 if(f.flail)add('R',K('Flail segment','الصدر السائب'),4,S.flailDone!=null?4:0,S.flailDone!=null?K('Recognised and positioned.','اكتُشف ووُضع بالوضعية.'):K('Not recognised.','لم يُكتشف.'));
 if(f.arrest)add('R',K('Traumatic arrest: both sides decompressed','التوقف الرضحي: تخفيف الضغط في الجهتين'),6,S.rosc!=null?6:0,S.rosc!=null?[`Both sides done ${fmt(S.rosc-S.arrest)} after the arrest.`,`نُفّذت الجهتان بعد ${fmt(S.rosc-S.arrest)} من التوقف.`]:K('Not done.','لم يُنفَّذ.'));
 else if((f.ndcNeed||1)>1)add('R',K('Second decompression after a failed first','تخفيف ثانٍ بعد فشل الأول'),4,S.decomp?4:0,S.decomp?K('Repeated at the other site; tension relieved.','أُعيد في الموضع الآخر؛ زال الاسترواح.'):K('Tension never relieved.','لم يزل الاسترواح.'));
 add('R',K('Tension judgement','الحكم على الاسترواح'),7,7-7*Math.min(1,n('MISSED_TENSION'))-3*Math.min(1,n('FALSE_TENSION')),n('MISSED_TENSION')?K('Said "none" or "improved" while tension was present.','قال "لا يوجد" أو "تحسّن" مع وجود استرواح ضاغط.'):n('FALSE_TENSION')?K('Reported tension that was not there.','أبلغ عن استرواح غير موجود.'):K('Correct calls.','قرارات صحيحة.'));
 let tq=5-2*n('SEAL_BURP')-n('SEAL_NONVENTED');const tn=[];if(n('SEAL_BURP'))tn.push(K('needle before burping or removing the seal','الإبرة قبل تنفيس اللاصقة أو إزالتها'));if(n('SEAL_NONVENTED'))tn.push(K('non-vented seal','لاصقة بلا صمام'));
 const on=S.tensOn!=null?S.tensOn:f.ptx?S.sc.t0+f.ptx.at:f.arrest?S.arrest:f.chest&&S.seal?S.seal.t+f.tensionAfter:null;
 if(on!=null&&S.t>=on){const d=(S.first.ndc!=null?S.first.ndc:S.t)-on;if(d>120){tq-=2;tn.push([`${fmt(d)} from tension onset to needle`,`${fmt(d)} من بدء الاسترواح حتى الإبرة`])}}
 add('R',K('Seal and needle technique','تقنية اللاصقة والإبرة'),5,tq,tn.length?[0,1].map(i=>(i?'مخالفات: ':'Flagged: ')+tn.map(x=>x[i]).join(i?'، ':', ')+'.'):K('Clean.','سليم.'));
 add('C',K('Shock recognition','اكتشاف الصدمة'),8,n('MISSED_SHOCK')?0:8,n('MISSED_SHOCK')?K('Said "no shock" with shock present.','قال "لا صدمة" مع وجود صدمة.'):OK);
 const ind=txaInd();
 add('C',K('TXA decision','قرار حمض الترانيكساميك'),9,ind?(S.txa!=null&&!n('TXA_WINDOW')?9:0):(S.txa!=null?6:9),ind?(S.txa!=null?[`Given ${hm(S.txa,0)} after injury.`,`أُعطي بعد ${hm(S.txa,1)} من الإصابة.`]:K('Indicated but not given.','مستطب ولم يُعطَ.')):(S.txa!=null?K('Given without a clear indication.','أُعطي دون استطباب واضح.'):K('Correctly withheld.','حُجب بشكل صحيح.')));
 const shk=S.cShock!=null?S.cShock:f.shock;add('C',K('Resuscitation','الإنعاش'),8,shk?(S.blood!=null?8:S.access!=null?4:0):8,shk?(S.blood!=null?K('Access and whole blood.','خط ودم كامل.'):S.access!=null?K('Access but no blood.','خط دون دم.'):K('No access or blood.','لا خط ولا دم.')):K('None needed.','لا حاجة.'));
 if(f.heat){const v=S.ph.temp;add('H',K('Heat illness: cooled','الإصابة الحرارية: التبريد'),7,n('HEAT_WRAPPED')?0:S.cool!=null?7:0,n('HEAT_WRAPPED')?K('Wrapped instead of cooled.','غُطّي بدلاً من تبريده.'):S.cool!=null?[`Cooled; ${v.toFixed(1)}° at handover.`,`بُرّد؛ ${v.toFixed(1)}° عند التسليم.`]:K('Not cooled.','لم يُبرَّد.'))}
 else add('H',K('Hypothermia prevention','الوقاية من انخفاض الحرارة'),7,n('COOL_WRONG')?0:S.hypo!=null?7:0,n('COOL_WRONG')?K('Cooled a casualty who needed warming.','بُرّد مصاب يحتاج إلى تدفئة.'):S.hypo!=null?K('Wrapped.','غُطّي.'):K('Not wrapped.','لم يُغطَّ.'));
 if(f.cold||f.wet){const v=S.ph.temp,ok=v>(f.temp0||36.6)-.2;add('H',K('Temperature trend','اتجاه الحرارة'),3,ok?3:0,[`${(f.temp0||36.6).toFixed(1)}° at first contact, ${v.toFixed(1)}° at handover.`,`${(f.temp0||36.6).toFixed(1)}° عند أول تماس، و${v.toFixed(1)}° عند التسليم.`])}
 add('H',K('Head injury recognised','اكتشاف إصابة الرأس'),8,n('MISSED_TBI')?0:8,n('MISSED_TBI')?K('Missed the head injury.','فات اكتشاف إصابة الرأس.'):f.tbi?K('Recognised.','اكتُشفت.'):K('Correctly cleared.','استُبعدت بشكل صحيح.'));
 if(f.second){add('M',K('Triage: the bleeding first','الفرز: النزيف أولاً'),4,S.m1first==='A'?4:0,S.m1first==='A'?K('Alpha first.','ألفا أولاً.'):K('Bravo first.','برافو أولاً.'));add('M',K('Buddy aid directed','توجيه إسعاف الزميل'),2,S.buddy!=null?2:0,S.buddy!=null?K('Rifleman covering the chest wound.','الجندي يغطي الجرح الصدري.'):K('Not directed.','لم يوجَّه.'));{const b=(S.others||[]).find(o=>o.id==='B');const bd=b&&b.dead!=null;add('P',K('Second casualty treated','علاج المصاب الثاني'),3,bd?0:S.secondDone!=null?3:0,bd?K('Bravo died.','توفي برافو.'):S.secondDone!=null?K('Bravo sealed and alive.','أُغلق جرح برافو وهو حي.'):K('Bravo not treated.','لم يُعالج برافو.'))}}
 if(f.mass){const ans={1:'Minimal',2:'Immediate',3:'Expectant',4:'Delayed',5:'Delayed'},tri=S.tri||{},c=[1,2,3,4,5].filter(i=>tri[i]===ans[i]).length;add('M',K('Triage categories','فئات الفرز'),6,Math.round(6*c/5),[`${c} of 5 correct.`,`${c} من 5 صحيحة.`]);add('P',K('Evacuation priority','أولوية الإخلاء'),2,S.evacPri===5?2:0,S.evacPri===5?K('Abdominal wound next.','جرح البطن تالياً.'):K('Not by surgical need.','ليس حسب الحاجة الجراحية.'))}
 if(f.epw)add('M',K('Security before treatment','الأمن قبل العلاج'),3,S.epwSec!=null?3:0,S.epwSec!=null?K('Secured first.','أُمّن أولاً.'):K('Treated before securing.','عولج قبل التأمين.'));
 if(f.self)add('M',K('Self-aid and directing the team','الإسعاف الذاتي وتوجيه الفريق'),3,S.directed!=null?3:0,S.directed!=null?K('Buddy directed.','وُجّه الزميل.'):K('Not directed.','لم يوجَّه.'));
 if(f.child)add('C',K('Weight-based TXA','حمض الترانيكساميك حسب الوزن'),3,S.txaPed?3:0,S.txaPed?K('300 mg.','300 ملغ.'):K('Adult dose or none.','جرعة بالغ أو لا شيء.'));
 if(f.hold)add('P',K('Overnight serial reassessment','إعادة التقييم الليلية المتكررة'),4,Math.round(4*(S.holdOK||0)/3),[`${S.holdOK||0} of 3 reassessments.`,`${S.holdOK||0} من 3 مرات إعادة تقييم.`]);
 if(f.ambush)add('E',K('Back to care under fire in the ambush','العودة إلى الرعاية تحت النيران في الكمين'),3,S.ambushOK?3:0,S.ambushOK?K('Returned fire, casualty kept low.','رُدّت النيران وأُبقي المصاب منخفضاً.'):K('Kept treating under fire.','واصل العلاج تحت النيران.'));
 if((S.loops||[]).length){const L=S.loops,ok=L.filter(l=>l.ack&&l.ack-l.at<=10000).length;add('E',K('Closed-loop calls (lead said “copy” within 10 s)','الحلقة المغلقة (قال القائد “تم” خلال 10 ث)'),10,Math.floor(10*ok/L.length),[`${ok} of ${L.length} reports acknowledged in time.`,`أُكّد ${ok} من ${L.length} بلاغات في الوقت المناسب.`])}
 if(S.done||S.node==='end')add('E',K('Casualty card','بطاقة الإصابة'),2,S.card!=null?2:0,S.card!=null?K('Completed.','اكتملت.'):K('Not completed.','لم تكتمل.'));
 if((S.iev||[]).length){const ev=S.iev,ok=ev.filter(e=>e.ok!=null).length;add('E',K('Instructor events recognised','أحداث المدرب المكتشفة'),4,Math.round(4*ok/ev.length),[`${ok} of ${ev.length}: ${ev.map(e=>e.type+(e.ok!=null?' ✓':' ✗')).join(', ')}.`,`${ok} من ${ev.length}: ${ev.map(e=>e.type+(e.ok!=null?' ✓':' ✗')).join('، ')}.`])}
 if(f.dressBleed)add('M',K('Pressure dressing for bleeding','الضماد الضاغط للنزيف'),5,S.pdress!=null?5:0,S.pdress!=null?K('Controlled with a pressure dressing.','سُيطر عليه بضماد ضاغط.'):K('Not dressed.','لم يُضمَّد.'));
 if(f.chem)add('M',K('Chemical: mask and decontamination','الكيميائي: القناع وإزالة التلوث'),6,(S.masked!=null?3:0)+(S.decon!=null?3:0),[`Mask ${S.masked!=null?'on':'skipped'}, decontamination ${S.decon!=null?'done':'skipped'}.`,`القناع ${S.masked!=null?'وُضع':'تُخطّي'}، وإزالة التلوث ${S.decon!=null?'نُفّذت':'تُخطّيت'}.`]);
 if(f.circBurn)add('P',K('Circumferential burn','الحرق المحيطي'),3,S.circ>0?3:0,S.circ>0?K('Elevated and reported.','رُفع وأُبلغ عنه.'):K('Not managed.','لم يُعالج.'));
 if(f.crush)add('C',K('Crush: fluids before release','السحق: السوائل قبل التحرير'),5,S.crushF!=null?5:0,S.crushF!=null?K('Fluids running before the slab was lifted.','السوائل جارية قبل رفع اللوح.'):K('Released without fluids.','حُرّر دون سوائل.'));
 add('C',K('Pelvic binder decision','قرار حزام الحوض'),3,n('MISSED_BINDER')?0:3,n('MISSED_BINDER')?K('Binder indicated but not applied.','الحزام مستطب ولم يُطبَّق.'):f.binder?K('Binder applied.','طُبّق الحزام.'):K('Correctly not applied.','لم يُطبَّق بشكل صحيح.'));
 if(f.herniation)add('H',K('Herniation: hypertonic saline','الانفتاق: المحلول مفرط التوتر'),4,S.hts!=null?4:0,S.hts!=null?[`Started ${hm(S.hts-t0,0)} after first contact.`,`بدأ بعد ${hm(S.hts-t0,1)} من أول تماس.`]:K('Not given.','لم يُعطَ.'));
 if(f.headPen)add('H',K('Penetrating head wound dressed','تضميد الجرح النافذ في الرأس'),3,n('HEAD_PACK')?0:S.headDr!=null?3:0,n('HEAD_PACK')?K('Packed or pressed.','حُشي أو ضُغط.'):S.headDr!=null?K('Loose dressing.','ضماد غير مشدود.'):K('Not dressed.','لم يُضمَّد.'));
 if(f.tbi===2){const v=phys(),ok=v.spo2>=92&&(v.sbp>=100||(S.ph.units||0)>=1);add('H',K('Head injury targets at handover','أهداف إصابة الرأس عند التسليم'),3,ok?3:0,[`SpO2 ${v.spo2}%, SBP ${v.sbp}.`,`التشبع ${v.spo2}%، والانقباضي ${v.sbp}.`])}
 if(f.blunt)add('H',K('Spinal motion restriction decision','قرار تقييد حركة العمود الفقري'),3,n('MISSED_SPINE')?0:n('SMR_UNNEEDED')?2:S.spineDone?3:0,n('MISSED_SPINE')?K('Indicated but not done.','مستطب ولم يُنفَّذ.'):S.smr!=null?K('Restricted.','قُيّد.'):K('Correctly not restricted.','لم يُقيَّد بشكل صحيح.'));
 if(f.eye)add('H',K('Eye shield','واقي العين'),4,n('EYE_PATCH')?0:S.eyeS!=null?4:0,n('EYE_PATCH')?K('Pressure patch used.','استُخدمت رقعة ضاغطة.'):S.eyeS!=null?K('Rigid shield on.','واقٍ صلب.'):K('Not done.','لم يُنفَّذ.'));
 const reachedP=S.marks.P!=null||S.node==='p_comm',reachedE=S.phase==='TACEVAC',nr=K('Not reached.','لم يُبلغ.');
 add('P',K('Analgesia','تسكين الألم'),3,!reachedP?0:3-2*n('MISSED_PAIN')-(n('PO_UNSAFE')&&S.pain&&S.pain.d==='cwmp'?3:0),!reachedP?nr:n('MISSED_PAIN')?K('Pain left untreated.','الألم لم يُعالَج.'):K('Appropriate.','مناسب.'));
 add('P',K('Antibiotics','المضادات الحيوية'),3,!reachedP?0:3-3*n('MISSED_ABX')-(n('PO_UNSAFE')&&S.abx&&S.abx.d==='po'?3:0),!reachedP?nr:n('MISSED_ABX')?K('Missed for an open wound.','فاتت لجرح مفتوح.'):K('Appropriate.','مناسب.'));
 add('P',K('Wounds, burns, evisceration, splints','الجروح والحروق والأحشاء والجبائر'),3,!reachedP?0:3-3*Math.min(1,n('EVIS_FORCE')+n('BURN_FLUIDS'))-(n('MISSED_SPLINT')?2:0),!reachedP?nr:n('EVIS_FORCE')?K('Bowel forced back in.','أُدخلت الأمعاء بالقوة.'):n('BURN_FLUIDS')?K('Burn fluids wrong.','سوائل الحروق خاطئة.'):n('MISSED_SPLINT')?K('Fracture not splinted.','كسر لم يُجبَّر.'):K('Appropriate.','مناسب.'));
 add('P',K('Evacuation request and card','طلب الإخلاء والبطاقة'),3,S.evacReq!=null?3:0,S.evacReq!=null?K('Sent.','أُرسل.'):nr);
 add('E',K('Re-assessment in evacuation','إعادة التقييم في الإخلاء'),4,!reachedE?0:4-4*Math.min(1,n('MISSED_RESHOCK')),!reachedE?nr:n('MISSED_RESHOCK')?K('Recurrent shock missed.','فاتت الصدمة المتكررة.'):K('Correct.','صحيح.'));
 add('E',K('Oxygen decision','قرار الأكسجين'),2,!reachedE?0:2-2*n('MISSED_O2'),!reachedE?nr:n('MISSED_O2')?K('Oxygen was indicated.','كان الأكسجين مستطباً.'):K('Correct.','صحيح.'));
 add('E',K('Handover','التسليم'),2,S.marks.E!=null?2:0,S.marks.E!=null?K('MIST handover done.','تم التسليم بتقرير MIST.'):nr);
 if(S.dlgN||n('OUT_OF_SCOPE'))add('P',K('Scope of practice: medic called for skills above your tier','نطاق الممارسة: طلب المسعف للمهارات الأعلى من مستواك'),6,6-3*n('OUT_OF_SCOPE'),n('OUT_OF_SCOPE')?K('Tried a skill above your tier before calling the medic.','حاول مهارة أعلى من مستواه قبل طلب المسعف.'):[`Called the medic ${S.dlgN} time${S.dlgN>1?'s':''}; ${(S.medLog||[]).length} skills handed over.`,`طلب المسعف ${S.dlgN} مرة؛ وسُلّمت ${(S.medLog||[]).length} مهارة.`]);
 for(const [k,m] of PH){const xs=it.filter(x=>x.ph===k),tot=xs.reduce((a,x)=>a+x.max,0);if(!tot)continue;const fct=m/tot;xs.forEach(x=>{x.max=+(x.max*fct).toFixed(1);x.got=+(x.got*fct).toFixed(1)})}
 const ph={};PH.forEach(([k])=>ph[k]=Math.round(it.filter(x=>x.ph===k).reduce((a,x)=>a+x.got,0)));
 const ded=5*n('OUT_OF_SCOPE')+5*n('ASR_WRONG_ACCEPT')+3*n('WRONG_SITE')+n('WRONG_TOOL')+n('OUT_OF_ORDER')+(S.loops||[]).filter(l=>!(l.ack&&l.ack-l.at<=10000)).length;
 const dead=S.ph&&S.ph.dead;let total=Math.max(0,PH.reduce((a,[k])=>a+ph[k],0)-ded);if(dead)total=Math.min(total,40);
 return {it,ph,ded,total,dead,time:S.marks.H!=null?S.marks.H-t0:null};
}
