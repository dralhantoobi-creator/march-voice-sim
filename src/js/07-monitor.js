// ---------- Monitor and findings: only what the trainee could know ----------
const STEMR=[[/responds only to pain/i,'cons',K('Responds to pain only','يستجيب للألم فقط')],[/unconscious|unresponsive/i,'cons',K('Unresponsive','لا يستجيب')],[/confused/i,'cons',K('Confused','مشوش')],[/drowsy/i,'cons',K('Drowsy','نعسان')],[/slow to answer/i,'cons',K('Slow to answer','بطيء الاستجابة')],[/GCS 13/i,'cons',K('GCS 13','غلاسكو 13')],[/crying/i,'cons',K('Awake, crying','واعية وتبكي')],[/frightened/i,'cons',K('Awake, frightened','واعٍ وخائف')],[/fading/i,'cons',K('Talking, fading','يتكلم لكنه يضعف')],[/\bawake\b|talking|walked|asking for|wants to stay/i,'cons',K('Awake, talking','واعٍ ويتكلم')],
 [/snoring/i,'rr',K('Snoring','شخير')],[/gurgling/i,'rr',K('Gurgling','قرقرة')],[/gasps/i,'rr',K('Gasping','شهقات')],[/fast, laboured|breathing fast/i,'rr',K('Fast, laboured','سريع ومجهد')],[/short of breath|worsening breathing/i,'rr',K('Short of breath','ضيق تنفس')],[/breathing noisily/i,'rr',K('Noisy','صاخب')],
 [/pale and sweaty/i,'skin',K('Pale, sweaty','شاحب ومتعرق')],[/hot dry skin/i,'skin',K('Hot, dry','حار وجاف')],[/\bpale\b/i,'skin',K('Pale','شاحب')],[/shivering|soaked/i,'skin',K('Wet, shivering','مبلل ويرتجف')],
 [/fast pulse|heart rate climbing/i,'hr',K('Fast','سريع')]];
function stemFind(sc){const o={},t=(sc&&sc.brief&&sc.brief[0])||'';for(const [re,k,v] of STEMR)if(!o[k]&&re.test(t))o[k]=v;return o}
const ASSESS={A:['mental'],R:['mental','rr'],C:['mental','rr','radial','hr','skin'],H:['mental','rr','radial','hr','skin'],P:['mental','rr','radial','hr','skin'],E:['mental','rr','radial','hr','skin']};
function markAssess(sec){const a=ASSESS[sec];if(!a||!S)return;S.seen=S.seen||{};for(const k of a)S.seen[k]=1}
function skinFind(v){const dead=S.ph&&S.ph.dead;if(dead||inArrest())return [K('Grey, cold','رمادي وبارد'),1];if(S.ph&&S.ph.temp>=39.5)return [K('Hot, dry','حار وجاف'),1];if(v.spo2<85)return [K('Blue lips, dusky','شفتان زرقاوان، داكن'),1];
 if(v.pct>15||v.sbp<90)return [K('Pale, cool, sweaty','شاحب، بارد، متعرق'),1];if(S.ph&&S.ph.temp<35)return [K('Cold, pale','بارد وشاحب'),1];if((S.f.wet||S.f.cold)&&S.hypo==null)return [K('Wet, shivering','مبلل ويرتجف'),1];return [K('Warm, normal colour','دافئ، لون طبيعي'),0]}
function findings(){const v=dispPhys(),sn=S.seen||{},mon=S.mon||0,st=S.stemF||(S.stemF=stemFind(S.sc)),vt=vitals(),ment=vt[4][1],rad=vt[3][1];
 const SRC={stem:K('from the report','من البلاغ'),ass:K('assessed','بالتقييم'),mon:K('monitor','جهاز المراقبة')};
 const t=(lab,val,src,bad,hint)=>({lab,val,src,bad,hint});
 const hr=mon>=1||sn.spo2?t(K('Heart rate','النبض'),v.hr,'mon',v.hr>120||v.hr<50):sn.hr||sn.radial?t(K('Heart rate','النبض'),v.hr,'ass',v.hr>120||v.hr<50):st.hr?t(K('Heart rate','النبض'),st.hr,'stem',1):t(K('Heart rate','النبض'),null,null,0,K('Check the radial pulse','افحص النبض الكعبري'));
 const sp=mon>=1||sn.spo2?t(K('SpO2','تشبع الأكسجين'),v.spo2+'%','mon',v.spo2<90):t(K('SpO2','تشبع الأكسجين'),null,null,0,K('Attach the pulse oximeter','ركّب مقياس التأكسج'));
 const bp=mon>=2?t(K('Systolic BP','الضغط الانقباضي'),v.sbp,'mon',v.sbp<90):sn.radial?t(K('Systolic BP','الضغط الانقباضي'),[K('Radial ','الكعبري ')[0]+rad[0].toLowerCase(),K('','')[1]+'الكعبري '+rad[1]],'ass',rad[0]!=='Strong',K('Estimated from the radial pulse; needs a BP cuff or monitor','تقدير من النبض الكعبري؛ يحتاج جهاز ضغط أو مراقبة')):t(K('Systolic BP','الضغط الانقباضي'),null,null,0,K('Needs a BP cuff or monitor','يحتاج جهاز ضغط أو مراقبة'));
 const rr=mon>=2||sn.rr?t(K('Resp rate','معدل التنفس'),v.rr,mon>=2?'mon':'ass',v.rr>30||v.rr<10):st.rr?t(K('Resp rate','معدل التنفس'),st.rr,'stem',1):t(K('Resp rate','معدل التنفس'),null,null,0,K('Look, listen and feel','انظر واستمع واشعر'));
 const cs=sn.mental?t(K('Consciousness','الوعي'),ment,'ass',ment[0]!=='Alert'):st.cons?t(K('Consciousness','الوعي'),st.cons,'stem',!/^Awake, talking/.test(st.cons[0])):t(K('Consciousness','الوعي'),null,null,0,K('Talk to the casualty: AVPU','كلّم المصاب: AVPU'));
 const sk=sn.skin||sn.radial?(([x,b])=>t(K('Skin','الجلد'),x,'ass',b))(skinFind(v)):st.skin?t(K('Skin','الجلد'),st.skin,'stem',1):t(K('Skin','الجلد'),null,null,0,K('Look at the skin','انظر إلى الجلد'));
 return {tiles:[hr,sp,bp,rr,cs,sk],SRC}}
const FSH=[K('HR','النبض'),K('SpO2','التشبع'),K('SBP','الانقباضي'),K('RR','التنفس'),K('Consc.','الوعي'),K('Skin','الجلد')],FCOL=['#39e36a','#3ad3f0','#f3f3f3','#f2e14c','#e9e4d6','#e9e4d6'];
function fmonHTML(){const {tiles,SRC}=findings(),big=$('#fmon').classList.contains('big');
 return tiles.map((x,i)=>`<div class="ft ${x.val==null?'na':''} ${x.bad&&x.val!=null?'bad':''} s-${x.src||'none'}" style="--c:${FCOL[i]}" title="${esc(tr(x.val==null?x.hint:SRC[x.src]))}"><span>${esc(tr(FSH[i]))}</span><b class="${typeof x.val==='object'?'tx':''}">${x.val==null?'—':esc(typeof x.val==='object'?tr(x.val):String(x.val))}</b>${big?`<em>${esc(tr(x.val==null?x.hint:SRC[x.src]))}</em>`:''}</div>`).join('')+`<p class="flg"><i class="s-stem"></i>${esc(tr(SRC.stem))} <i class="s-ass"></i>${esc(tr(SRC.ass))} <i class="s-mon"></i>${esc(tr(SRC.mon))}</p>`}
function findingsHTML(){const {tiles,SRC}=findings();
 return tiles.map(x=>x.val==null?`<div class="fd na"><span>${esc(tr(x.lab))}</span><b>—</b><em>${esc(tr(x.hint))}</em></div>`:`<div class="fd ${x.bad?'bad':''}"${x.hint?` title="${esc(tr(x.hint))}"`:''}><span>${esc(tr(x.lab))}</span><b>${esc(typeof x.val==='object'?tr(x.val):String(x.val))}</b><em>${esc(tr(SRC[x.src]))}</em></div>`).join('')}
function wounds(){if(TEAM.role==='partner'&&TEAM.st)return TEAM.st.w;
 const w=[],L=S.sc.L||{},site=(k,d)=>L[k]||d,fmtW=(st,inj)=>[st[0]+': '+inj[0],st[1]+': '+inj[1]];
 for(const l of limbs()){const st=LIMBNM[l.id],inj=l.amp?K('amputation','بتر'):l.openFx?K('open fracture, bone visible','كسر مفتوح، العظم ظاهر'):l.near?K('near amputation, foot turned out','شبه بتر، القدم ملتوية'):K('gunshot wound','طلق ناري'),on=S.tqs.filter(q=>q.limb===l.id),conv=on.length&&on.every(q=>q.conv),fail=on.some(q=>q.fail)&&limbBleeding(l);
  w.push(J(fmtW(st,inj),limbBleeding(l)?(fail?K('— fresh bleeding below the loosened tourniquet','— نزيف جديد تحت العاصبة المرتخية'):K('— bright red bleeding, pulsing','— نزيف أحمر قانٍ نابض')):conv?K('— tourniquet converted to a pressure dressing, no rebleed','— حُوّلت العاصبة إلى ضماد ضاغط، لا نزيف'):K('— tourniquet on, bleeding controlled','— العاصبة مركّبة، والنزيف تحت السيطرة')))}
 if(S.f.junc){const st=site('junc',K('Right groin','الأربية اليمنى'));w.push(J(fmtW(st,K('gunshot wound','طلق ناري')),S.jctl?K('— packed, dressing on','— محشو ومضمد'):S.press!=null?K('— packed, pressure being held','— محشو، والضغط مستمر'):K('— heavy bleeding, cannot take a tourniquet','— نزيف غزير، لا تصلح له عاصبة')))}
 if(S.f.priorTQ){const q=S.tqs[0];w.push(q.conv?K('Left arm: tourniquet converted or removed','الذراع اليسرى: حُوّلت العاصبة أو أُزيلت'):q.re?K('Left arm: tourniquet on, reassessed, no bleeding','الذراع اليسرى: العاصبة مركّبة وأُعيد تقييمها، لا نزيف'):K('Left arm: tourniquet on, no bleeding seen','الذراع اليسرى: العاصبة مركّبة، لا نزيف ظاهر'))}
 if(S.f.chest){const st=site('chest',K('Left chest','الصدر الأيسر'));
  if(!S.seal)w.push(J(fmtW(st,K('small wound','جرح صغير')),K('— bubbling with each breath','— فقاعات مع كل نفس')));
  else w.push(J(st[0]?[st[0]+':',st[1]+':']:'',S.seal.off?K('seal removed','أُزيلت اللاصقة'):S.seal.v?K('vented seal on','لاصقة بصمام'):K('non-vented seal on','لاصقة بلا صمام'),tensionActive()?K('— rising distress, breath sounds absent on that side','— ضيق تنفس متزايد، وغياب أصوات التنفس في هذه الجهة'):S.decomp?K('— decompressed, breathing easier','— خُفِّف الضغط، والتنفس أسهل'):''))}
 if(S.f.internal&&!S.f.evis)w.push(S.binder!=null?K('Pelvis: binder on, still tender','الحوض: الحزام مركّب، ولا يزال مؤلماً'):K('Pelvis: severe pain, unstable to gentle pressure, bruising','الحوض: ألم شديد، غير ثابت عند الضغط اللطيف، وكدمات'));
 if(S.f.evis)w.push(S.evisC!=null?K('Abdomen: bowel covered with a moist non-adhesive dressing','البطن: الأمعاء مغطاة بضماد رطب غير لاصق'):K('Abdomen: fragment wound, a loop of bowel protruding','البطن: جرح شظية، وجزء من الأمعاء بارز'));
 if(S.f.eye===2)w.push(S.eyeS!=null?K('Both eyes: rigid shields on; he is being guided and reassured','العينان: واقيان صلبان؛ ويُقاد ويُطمأن'):K('Both eyes: debris and blood, cannot see','العينان: شظايا ودم، لا يرى'));
 if(S.f.eye===1)w.push(S.eyeS!=null?K('Right eye: rigid shield on','العين اليمنى: واقٍ صلب'):K('Right eye: penetrating injury, blood on the lids','العين اليمنى: إصابة نافذة، ودم على الجفنين'));
 if(S.f.eye===1)w.push(K('Left forearm: small laceration, oozing','الساعد الأيسر: جرح صغير ينزّ'));
 if(S.f.burn)w.push(S.dressed!=null?[`Burns: about ${S.f.burn}%, dry dressings on`,`الحروق: نحو ${S.f.burn}%، ضمادات جافة`]:(S.f.circBurn?K('Burns: right forearm, about 9%','الحروق: الساعد الأيمن، نحو 9%'):S.f.burn<=10?K('Burns: both hands and the face, red and blistered, about 10%','الحروق: اليدان والوجه، احمرار وفقاعات، نحو 10%'):[`Burns: arms and the front of the chest, blistered and charred, about ${S.f.burn}%`,`الحروق: الذراعان ومقدمة الصدر، فقاعات ومناطق متفحمة، نحو ${S.f.burn}%`]));
 if(S.f.smoke)w.push(K('Airway: hoarse voice, soot around the nose and mouth','مجرى الهواء: صوت أجش، وسخام حول الأنف والفم'));
 if(S.f.tbi)w.push(K('Head: scalp wound or swelling, drowsy, pupils equal','الرأس: جرح أو تورم في فروة الرأس، نعسان، الحدقتان متساويتان'));
 if(S.f.airway==='unresponsive')w.push((S.apos??S.npa)!=null?(S.npa!=null?K('Airway: recovery position, NPA in','مجرى الهواء: وضعية الإفاقة، أنبوب أنفي'):K('Airway: recovery position, head back, chin up','مجرى الهواء: وضعية الإفاقة، الرأس للخلف والذقن مرفوع')):K('Airway: snoring, tongue falling back','مجرى الهواء: شخير، واللسان يرتد للخلف'));
 const fa=S.f.airway;
 if(S.f.abd)w.push(K('Abdomen: gunshot wound left of the navel, tender and getting firmer','البطن: طلق ناري يسار السرة، مؤلم ويزداد صلابة'));
 for(const o of S.others||[]){const v=oVit(o),tg=S.tri&&o.tri?S.tri[o.tri]:null;w.push([`${o.name[0]} (${o.inj[0]})${tg?' ['+tg+']':''}: ${o.dead!=null?'dead':`HR ${v.hr}, BP ${v.sbp}, SpO2 ${v.spo2}%, ${v.ment[0].toLowerCase()}`}`,`${o.name[1]} (${o.inj[1]})${tg?' ['+tr(TRINAME[tg]||K(tg,tg))+']':''}: ${o.dead!=null?'متوفى':`النبض ${v.hr}، الضغط ${v.sbp}، التشبع ${v.spo2}%، ${v.ment[1]}`}`])}
 if(S.f.second)w.push(S.secondDone!=null?K('Bravo: chest seal on, sitting up, watched for tension','برافو: لاصقة صدر، جالس، تحت المراقبة'):S.buddy!=null?K('Bravo: buddy holding a gloved hand over the chest wound','برافو: زميله يضع يداً بقفاز فوق الجرح الصدري'):K('Bravo: chest wound, breathing fast, nobody with him','برافو: جرح صدري، تنفس سريع، لا أحد معه'));
 if(S.f.mass&&S.tri)w.push([`Triage: ${[1,2,3,4,5].map(i=>i+' '+(S.tri[i]||'?')).join(', ')}`,`الفرز: ${[1,2,3,4,5].map(i=>i+' '+(S.tri[i]||'?')).join('، ')}`]);
 if(S.f.child)w.push(K('Child: frightened, crying for her mother. Normal at 6 years: heart rate 75–120, breathing 20–25, systolic 90–110. Children keep their blood pressure until late — a fast heart rate and cool, pale skin are the early signs of shock.','الطفلة: خائفة، تبكي وتنادي أمها. الطبيعي في عمر 6 سنوات: النبض 75–120، والتنفس 20–25، والانقباضي 90–110. يحافظ الأطفال على ضغطهم حتى وقت متأخر — تسرّع النبض والجلد البارد الشاحب هما العلامتان المبكرتان للصدمة.'));
 if(S.f.epw)w.push(S.epwSec!=null?K('Detainee: searched, restrained, escort present','المحتجز: فُتّش وقُيّد، والمرافق حاضر'):K('Detainee: not yet searched','المحتجز: لم يُفتَّش بعد'));
 if(S.f.dressBleed){const d=S.f.dressBleed;w.push(J([d.site[0]+': '+d.inj[0],d.site[1]+': '+d.inj[1]],S.pdress!=null?K('— pressure dressing on, bleeding controlled','— ضماد ضاغط، النزيف تحت السيطرة'):K('— still bleeding','— لا يزال ينزف')))}
 if(S.f.circBurn)w.push(S.circ>0?K('Right forearm: circumferential burn, elevated, fingers being checked','الساعد الأيمن: حرق محيطي، مرفوع، والأصابع تحت المراقبة'):K('Right forearm: burned all the way round, leathery; fingers cool, slow capillary refill','الساعد الأيمن: محروق من كل الجهات، جلدي؛ والأصابع باردة، وامتلاء الشعيرات بطيء'));
 if(S.f.heat)w.push(S.cool!=null?[`Skin: being cooled — ${S.ph.temp.toFixed(1)}°`,`الجلد: قيد التبريد — ${S.ph.temp.toFixed(1)}°`]:[`Skin: hot and dry, ${S.ph.temp.toFixed(1)}°; confused`,`الجلد: ساخن وجاف، ${S.ph.temp.toFixed(1)}°؛ مشوش`]);
 if(S.f.cold)w.push(S.hypo!=null?K('Cold: wrapped, heater on the torso, handled gently','البرد: مغطى، والمدفأة على الجذع، ويُعامل بلطف'):K('Cold: pale, soaked, drowsy, no longer shivering','البرد: شاحب، مبلل، نعسان، وتوقف عن الارتجاف'));
 if(S.f.wet)w.push(S.hypo!=null?K('Uniform: wet clothes off, wrapped','الزي: نُزعت الملابس المبللة، مغطى'):K('Uniform: soaked through, shivering in the wind','الزي: مبلل تماماً، يرتجف في الريح'));
 if(S.f.chem)w.push(S.decon!=null?K('Contamination: outer clothing removed, skin decontaminated','التلوث: نُزعت الملابس الخارجية، ونُظّف الجلد'):K('Contamination: liquid droplets on his sleeves and neck','التلوث: قطرات سائلة على كمّيه ورقبته'));
 if(S.f.fracture==='forearm')w.push(S.splint!=null?K('Left forearm: splinted','الساعد الأيسر: مجبّر'):K('Left forearm: swollen and tender, probably broken','الساعد الأيسر: متورم ومؤلم، غالباً مكسور'));
 if(S.f.herniation)w.push(S.hts!=null?K('Head: left pupil fixed and dilated; hypertonic saline running, head up','الرأس: الحدقة اليسرى ثابتة ومتوسعة؛ المحلول مفرط التوتر جارٍ، والرأس مرفوع'):K('Head: left pupil fixed and dilated, right pupil reacts','الرأس: الحدقة اليسرى ثابتة ومتوسعة، واليمنى تستجيب'));
 if(S.f.headPen)w.push(S.headDr!=null?K('Head: fragment wound, right side, loosely dressed','الرأس: جرح شظية في الجهة اليمنى، مضمد بلطف'):K('Head: fragment wound to the right side of the skull, oozing blood and brain tissue','الرأس: جرح شظية في الجهة اليمنى من الجمجمة، ينزّ دماً ونسيجاً دماغياً'));
 if(S.f.spine)w.push(S.smr!=null?K('Neck: spinal motion restriction on','الرقبة: تقييد حركة العمود الفقري مطبّق'):S.f.airway==='unresponsive'?K('Neck: cannot be assessed — unconscious after a rollover','الرقبة: لا يمكن تقييمها — فاقد الوعي بعد انقلاب'):K('Neck: pain and tenderness at the back, tingling in both hands','الرقبة: ألم وإيلام في الخلف، ووخز في اليدين'));
 if(S.f.fracture==='femur')w.push(S.splint!=null?K('Right thigh: splinted, foot pulse present','الفخذ الأيمن: مجبّر، والنبض في القدم موجود'):K('Right thigh: swollen, shortened and turned out, no wound','الفخذ الأيمن: متورم وقصير ومائل للخارج، دون جرح'));
 if(S.f.crush)w.push(S.crushDone?K('Legs: freed from the rubble, pale and numb','الساقان: حُرّرتا من الركام، شاحبتان ومخدرتان'):K('Legs: pinned under a concrete slab for about three hours','الساقان: عالقتان تحت لوح خرساني منذ نحو ثلاث ساعات'));
 if(fa==='facial')w.push(S.cric!=null?K('Face: shattered jaw; cricothyroidotomy in','الوجه: فك مهشم؛ بضع الغشاء الحلقي الدرقي مركّب'):K('Face: shattered jaw, blood pooling in the mouth, gurgling','الوجه: فك مهشم، ودم يتجمع في الفم، مع قرقرة'));
 if(fa==='burn')w.push(S.cric!=null?K('Airway: cricothyroidotomy in','مجرى الهواء: بضع الغشاء الحلقي الدرقي مركّب'):K('Airway: stridor, voice fading, singed nasal hair','مجرى الهواء: صرير، والصوت يخفت، وشعر الأنف محروق'));
 if(fa==='neck')w.push(S.cric!=null?K('Neck: swelling; cricothyroidotomy in below it','الرقبة: تورم؛ بضع الغشاء الحلقي الدرقي مركّب تحته'):K('Neck: expanding swelling, voice changing, noisy breathing','الرقبة: تورم يكبر، وتغير في الصوت، وتنفس صاخب'));
 if(fa==='protect')w.push(K('Face: fragment wounds to both cheeks and the nose, talking clearly, spitting blood','الوجه: جروح شظايا في الخدين والأنف، يتكلم بوضوح ويبصق الدم'));
 if(S.f.vomit)w.push(S.suct!=null?K('Mouth: cleared, on his side','الفم: نُظّف، وهو على جانبه'):K('Mouth: vomit pooling, gurgling','الفم: قيء متجمع، مع قرقرة'));
 if(S.f.ptx){const sd=S.f.ptx.side==='R'?K('right','اليمنى'):K('left','اليسرى');w.push([`Chest: bruising over the ${sd[0]} ribs, no open wound${tensionActive()?' — breath sounds absent on that side, rising distress':S.decomp?' — needle decompressed':''}`,`الصدر: كدمات فوق الأضلاع ${sd[1]}، دون جرح مفتوح${tensionActive()?' — أصوات التنفس غائبة في تلك الجهة، وضيق متزايد':S.decomp?' — خُفّف الضغط بالإبرة':''}`])}
 if(S.f.exit&&S.backChk!=null)w.push(S.seal2!=null?K('Back: exit wound below the right shoulder blade, sealed','الظهر: مخرج تحت لوح الكتف الأيمن، أُغلق'):K('Back: exit wound below the right shoulder blade, open','الظهر: مخرج تحت لوح الكتف الأيمن، مفتوح'));
 if(S.f.flail)w.push(S.flailDone!=null?K('Left chest: flail segment, position of comfort','الجهة اليسرى من الصدر: صدر سائب، في وضعية الراحة'):K('Left chest: a segment moves in as he breathes in, crackling under the fingers','الجهة اليسرى من الصدر: جزء ينخفض مع الشهيق، مع طقطقة تحت الأصابع'));
 if(S.f.blastLung)w.push(K('Chest: no wounds; fast breathing, coughing blood-stained froth','الصدر: لا جروح؛ تنفس سريع، وسعال مع رغوة مدماة'));
 if(S.f.arrest&&S.arrest!=null)w.push(S.rosc!=null?K('Circulation: pulse back after decompressing both sides','الدورة الدموية: عاد النبض بعد تخفيف الضغط في الجهتين'):K('No pulse, not breathing','لا نبض ولا تنفس'));
 if(S.f.arrest)w.push(K('Abdomen: gunshot wound, distended','البطن: طلق ناري، منتفخ'));
 if(S.hypo)w.push(K('Hypothermia kit on','عدة الوقاية من انخفاض الحرارة مركّبة'));
 return w;
}
function renderAlert(){const a=S.alert,el=$('#alr');if(a&&a.sev!=='critical'&&Date.now()-a.at>8000)S.alert=null;if(!S.alert){el.hidden=true;return}el.hidden=false;el.className='alr '+S.alert.sev;el.textContent=tr(S.alert.msg)}
const HC={};function $h(sel){return HC[sel]||(HC[sel]={set innerHTML(h){const e=$(sel);if(e&&e._h!==h){e.innerHTML=h;e._h=h}}})}
function renderLive(){
 $('#clk').textContent=fmt(S.t);renderAlert();
 const n=N[S.node];$('#dyn').textContent=S.pend?'':[tr(n.dyn?n.dyn():''),tierNote(S.node)].filter(Boolean).join(' ');
 $h('#vit').innerHTML=findingsHTML();{const f=$('#fmon');if(f){f.hidden=!!S.lesson||!$('#vis3d').checked;if(!f.hidden)$h('#fmonT').innerHTML=fmonHTML()}}
 $h('#wounds').innerHTML=wounds().map(x=>`<li>${esc(tr(x))}</li>`).join('');
 const rows=[];
 for(const q of S.tqs){const a=tqAge(q);rows.push(`<div class="tm"><span>${tr(K('Tourniquet','العاصبة'))} ${q.n}</span><div class="bar tq"><i style="width:${clamp(a/28800*100,0,100)}%"></i></div><em>${q.conv?tr(K('converted','حُوّلت')):hm(a)}${q.re&&!q.conv?' · '+tr(K('reassessed','أُعيد تقييمها')):!q.conv&&a>=6300?' · '+tr(K('due','مستحقة')):''}</em></div>`)}
 if(S.press!=null&&!S.jctl){const r=Math.max(0,180-(S.t-S.press));rows.push(`<div class="tm"><span>${tr(K('Pressure','الضغط'))}</span><div class="bar"><i style="width:${(180-r)/1.8}%"></i></div><em>${r?fmt(r):tr(K('done','اكتمل'))}</em></div>`)}
 if(S.seal){const iv=S.seal.v?300:120,r=Math.max(0,iv-(S.t-S.seal.last));rows.push(`<div class="tm"><span>${tr(K('Seal check','فحص اللاصقة'))}</span><div class="bar"><i style="width:${(iv-r)/iv*100}%"></i></div><em>${fmt(r)}</em></div>`)}
 rows.push(`<div class="tm"><span>${tr(K('TXA window','نافذة TXA'))}</span><div class="bar"><i style="width:${clamp(S.t/10800*100,0,100)}%"></i></div><em>${S.txa!=null?tr(K('given','أُعطي'))+' '+fmt(S.txa):S.t>10800?tr(K('closed','مغلقة')):fmt(10800-S.t)+' '+tr(K('left','متبقٍ'))}</em></div>`);
 $h('#tms').innerHTML=rows.join('');
}
function render(){
 const n=N[S.node];setTimeout(teamPads,0);
 $('#phs').textContent=tr(S.phase==='CUF'?UI.cuf:S.phase==='TACEVAC'?K('TACTICAL EVACUATION CARE','رعاية الإخلاء التكتيكي'):UI.tfc)+(n.sec==='FREE'?'':' · '+tr(SECNAME[n.sec]));
 $('#ph').innerHTML=SECS.map(k=>`<span class="${n.sec===k?'on':S.marks[k]!=null?'done':''}">${tr(SECLBL[k])}</span>`).join('');
 $('#asrq').textContent=$('#inmode').value==='tap'?tr(UI.asr)+' '+Math.round(pErr()*100)+'%':tr(K('MICROPHONE','الميكروفون'));
 $('#brief').textContent=tr(S.sc.brief);document.body.classList.toggle('blind',$('#train').value==='blind'||!!(AS&&AS.on)||!!S.free);document.body.classList.toggle('free',!!S.free&&S.node==='free');
 if(S.pend){$('#say').textContent=tr(J(S.pend.t,K('Affirm or negative?','مؤكد أم سلبي؟')));
  $('#pads').innerHTML=`<button class="pad crit" data-a="1"><kbd>1</kbd>${tr(UI.affirm)}<small>${tr(UI.logIt)}</small></button><button class="pad" data-a="0"><kbd>2</kbd>${tr(UI.negative)}<small>${tr(UI.cancel)}</small></button>`}
 else{$('#say').textContent=tr(n.p);
  $('#pads').innerHTML=S.free&&S.node==='free'?'':n.o.map((o,i)=>`<button class="pad${o.crit?' crit':''}" data-i="${i}"><kbd>${i+1}</kbd>${esc(tr(o.k))}${o.h?`<small>${esc(tr(o.h))}</small>`:''}</button>`).join('')}
 if(S.free){const b=$('#freeLast');if(b)b.textContent=S.fLast?tr(S.fLast):''}
 runLbl();renderAlert();renderLive();renderLog();saveState();
}
function saveState(){try{if(!S||S.lesson||lessonGuard)return;const o=Object.assign({},S,{sc:null,f:null,run:false,savedAt:Date.now(),pend:S.pend?{node:S.node,i:N[S.node].o.indexOf(S.pend.o),wrong:S.pend.wrong,t:S.pend.t}:null});localStorage.setItem('march-run',JSON.stringify(o))}catch(e){}}
function loadState(){try{const o=JSON.parse(localStorage.getItem('march-run')||'null');if(!o||!o.ph||!SCN[o.k]||!N[o.node]||Date.now()-o.savedAt>12*3600e3||!o.tierAt)return false;o.sc=SCN[o.k];o.f=Object.assign(JSON.parse(JSON.stringify(o.sc.f)),o.fMod||{});if(o.pend){const op=N[o.pend.node]&&N[o.pend.node].o[o.pend.i];o.pend=op?{o:op,wrong:o.pend.wrong,t:o.pend.t}:null}o.run=false;S=o;$('#scn').value=o.k;S.log.push({t:S.t,w:'SYS',x:K('Resumed where you left off. Press Resume or tap the mic bar to carry on.','استُكمل من حيث توقفت. اضغط "استئناف" أو شريط الميكروفون للمتابعة.')});return true}catch(e){return false}}
function renderLog(){$('#log').innerHTML=S.log.slice(-80).reverse().map(l=>`<li><time>${fmt(l.t)}</time><span class="w ${l.w}">${tr(WHO[l.w])}</span><span>${esc(tr(l.x))}</span></li>`).join('')}
function cardText(){
 const L=[];S.tqs.forEach(q=>L.push([`TQ${q.n} ${q.site[0]} at ${fmt(q.t)}${q.re!=null?', reassessed '+fmt(q.re):''}${q.conv!=null?', converted '+fmt(q.conv):''}`,`عاصبة ${q.n}: ${q.site[1]} عند ${fmt(q.t)}${q.re!=null?'، أُعيد تقييمها '+fmt(q.re):''}${q.conv!=null?'، حُوّلت '+fmt(q.conv):''}`]));
 const add=(v,e,a)=>{if(v!=null)L.push([`${e} at ${fmt(v)}`,`${a} عند ${fmt(v)}`])};
 add(S.press,'Hemostatic packing','حشو مرقئ');add(S.apos??S.npa,'Airway','مجرى الهواء');
 if(S.seal)add(S.seal.t,S.seal.v?'Vented chest seal':'Non-vented chest seal',S.seal.v?'لاصقة صدر بصمام':'لاصقة صدر بلا صمام');
 if(S.ndc)L.push([`Needle decompression ×${S.ndc}, first at ${fmt(S.first.ndc)}`,`تخفيف الضغط بالإبرة ×${S.ndc}، الأول عند ${fmt(S.first.ndc)}`]);
 add(S.binder,'Pelvic binder','حزام الحوض');add(S.eyeS,'Rigid eye shield','واقي عين صلب');add(S.evisC,'Evisceration covered','تغطية الأحشاء');add(S.access,'IV/IO','خط وريدي / داخل العظم');add(S.txa,'TXA 2 g','حمض الترانيكساميك 2 غ');add(S.blood,'Whole blood unit 1','وحدة الدم الكامل الأولى');add(S.ca,'Calcium','الكالسيوم');add(S.hypo,'Hypothermia prevention','الوقاية من انخفاض الحرارة');if(S.pain)add(S.pain.t,S.pain.d==='ket'?'Ketamine':'Combat wound medication pack',S.pain.d==='ket'?'كيتامين':'حزمة أدوية جروح القتال');if(S.abx)add(S.abx.t,S.abx.d==='iv'?'Ceftriaxone 2 g':'Cefadroxil 1 g PO',S.abx.d==='iv'?'سيفترياكسون 2 غ':'سيفادروكسيل 1 غ بالفم');if(S.burnRate)L.push([`Burn fluids ${S.burnRate} ml/hr`,`سوائل الحروق ${S.burnRate} مل/ساعة`]);add(S.o2,'Oxygen','الأكسجين');if((S.ph.units||0)>1)L.push([`Whole blood ×${S.ph.units}`,`دم كامل ×${S.ph.units}`]);
 return L;
}
function readback(){const L=cardText();const t=[0,1].map(i=>(i?'بطاقة الإصابة. ':'Casualty card. ')+(L.length?L.map(x=>x[i]).join(i?'. ':'. '):(i?'لا تدخلات مسجلة':'No interventions logged'))+'.');log('VA',t);speak(t,1)}
function debrief(){
 const e=S.errs.filter(x=>x.id!=='JUNC_DONE'&&x.id!=='SEAL_CHECK'),cnt=s=>e.filter(x=>x.sev===s).length;
 const score=Math.max(0,100-25*cnt('critical')-10*cnt('major')-3*cnt('advisory'));
 const onset=S.f.chest&&S.seal?S.seal.t+S.f.tensionAfter:null,nd=K('not done','لم يُنفَّذ');
 const m=[];
 if(S.f.limb)m.push([K('Injury to bleeding controlled','من الإصابة حتى السيطرة على النزيف'),S.first.allTq!=null?fmt(S.first.allTq):nd]);
 if(S.f.junc)m.push([K('Injury to packing','من الإصابة حتى الحشو'),S.press!=null?fmt(S.press):nd]);
 if(S.f.chest)m.push([K('Injury to chest seal','من الإصابة حتى لاصقة الصدر'),S.first.seal!=null?fmt(S.first.seal):nd]);
 if(onset!=null&&S.t>=onset)m.push([K('Tension onset to decompression','من بدء الاسترواح حتى التخفيف'),S.first.ndc!=null?fmt(S.first.ndc-onset):nd]);
 if(S.f.shock||S.f.tbi)m.push([K('TXA','حمض الترانيكساميك'),S.txa!=null?fmt(S.txa):nd]);
 if(S.f.priorTQ)m.push([K('Tourniquet reassessed at','أُعيد تقييم العاصبة عند'),S.tqs[0].re!=null?HM(S.tqs[0].re):nd]);
 m.push([K('Say-agains / confirmations','طلبات الإعادة / التأكيدات'),S.asr.again+' / '+S.asr.conf],[K('Misheard keywords, caught','كلمات مسموعة خطأً، التُقطت'),S.asr.mis+', '+S.asr.caught]);
 const errs=e.map(x=>`<tr><td class="n">${fmt(x.t)}</td><td class="sev ${x.sev}">${tr(SEVN[x.sev])}</td><td>${esc(tr(RULES[x.id].say))}${x.live?'':` <span class="chip">${tr(KIND.Instructor)}</span>`}</td></tr>`).join('')||`<tr><td colspan="3">${tr(K('No rule violations.','لا مخالفات للقواعد.'))}</td></tr>`;
 const d=$('#debrief');d.hidden=false;d.dataset.on=1;
 d.innerHTML=`<h3>${tr(K('Debrief · lane score','المراجعة · درجة المسار'))} ${score}</h3><p class="note" style="margin-top:0">${tr(K('Score: 100, minus 25 per critical, 10 per major and 3 per advisory flag. A training heuristic, not a validated measure.','الدرجة: 100 ناقص 25 لكل خطأ حرج، و10 لكل رئيسي، و3 لكل تنبيهي. مؤشر تدريبي وليس مقياساً مُعتمداً.'))}</p>
 <table><tbody>${m.map(([a,b])=>`<tr><td>${esc(tr(a))}</td><td class="n">${esc(tr(b))}</td></tr>`).join('')}</tbody></table>
 <h3 style="margin-top:12px">${tr(K('Flags','المخالفات'))}</h3><div class="scroll"><table><tbody>${errs}</tbody></table></div>
 <h3 style="margin-top:12px">${tr(K('Card','البطاقة'))}</h3><ul class="wl">${cardText().map(x=>`<li>${esc(tr(x))}</li>`).join('')||`<li>${tr(K('Nothing logged','لا شيء مسجل'))}</li>`}</ul>`;
}

/* --- training mode --- */
const PH=[['M',25],['A',12],['R',15],['C',18],['H',10],['P',12],['E',8]];
const PCOL={CUF:'#c8102e',M:'#7d1d24',A:'#4a5223',R:'#2d5866',C:'#8f5800',H:'#55524a',P:'#2f6b5a',E:'#1f4e79',END:'#8a8775'};
const SHORT={OUT_OF_SCOPE:K('tried a skill above your tier','محاولة مهارة أعلى من المستوى'),SEQ_TQ_REASSESS:K('left M with a tourniquet unchecked','مغادرة M دون فحص العاصبة'),JUNC_PRESSURE:K('pressure released early','رفع الضغط مبكراً'),TQ_CONV_TIER:K('conversion out of scope','تحويل خارج النطاق'),TQ_6H_CONV:K('conversion after 6 h','تحويل بعد 6 ساعات'),CONV_CONTRA:K('conversion despite amputation or shock','تحويل رغم البتر أو الصدمة'),TQ_REASSESS_OVERDUE:K('reassessment overdue','تأخر إعادة التقييم')};
const COACH={M:K('Drill the sweep: high and tight under fire, then expose and reassess every tourniquet before you move to airway. Pack junctional wounds and hold the full 3 minutes.','درّب على المسح: عالية ومشدودة تحت النيران، ثم اكشف وأعد تقييم كل عاصبة قبل الانتقال إلى مجرى الهواء. احشُ الجروح الوصلية واضغط 3 دقائق كاملة.'),
 A:K('Say what you see: an unresponsive casualty is never "talking". Head tilt and chin lift or jaw thrust, then the recovery position with the chin away from the chest.','قل ما تراه: المصاب الذي لا يستجيب لا "يتكلم". إمالة الرأس ورفع الذقن أو دفع الفك، ثم وضعية الإفاقة مع إبعاد الذقن عن الصدر.'),
 R:K('Expose front, back and armpits. After a seal, every check asks the tension question; burp or remove the seal before the needle.','اكشف الأمام والظهر والإبطين. بعد اللاصقة، كل فحص يطرح سؤال الاسترواح؛ نفّس اللاصقة أو أزلها قبل الإبرة.'),
 C:K('Name the shock signs aloud: weak radial pulse, altered without head injury. TXA for expected transfusion or significant head injury, inside 3 h.','سمِّ علامات الصدمة بصوت عالٍ: نبض كعبري ضعيف، تشوش دون إصابة رأس. حمض الترانيكساميك لنقل الدم المتوقع أو إصابة الرأس الكبيرة، خلال 3 ساعات.'),
 P:K('After MARCH, work through PAWS: pain relief that matches whether he can swallow, antibiotics for every open wound, cover eviscerations without forcing, burn fluids above 20% TBSA, then send the evacuation request.','بعد MARCH أكمل PAWS: مسكن يناسب قدرته على البلع، ومضاد حيوي لكل جرح مفتوح، وغطِّ الأحشاء دون إدخالها بالقوة، وسوائل للحروق فوق 20%، ثم أرسل طلب الإخلاء.'),
 E:K('In evacuation, re-assess everything as if you had never seen him: shock comes back, tension comes back. Oxygen for shock, unconsciousness, TBI, smoke or low saturation.','في الإخلاء أعد تقييم كل شيء كأنك تراه لأول مرة: قد تعود الصدمة ويعود الاسترواح. الأكسجين للصدمة وفقدان الوعي وإصابة الرأس والدخان وانخفاض التشبع.'),
 H:K('Wrap every casualty, and ask the head-injury question every time; it changes your oxygen and blood-pressure targets.','غطِّ كل مصاب، واسأل عن إصابة الرأس في كل مرة؛ فهي تغيّر أهداف الأكسجين وضغط الدم.')};
const GRADE=t=>t>=90?K('Proficient','متمكن'):t>=75?K('Competent','كفء'):t>=60?K('Needs practice','يحتاج تدريباً'):K('Remediate','يحتاج إعادة تأهيل');

