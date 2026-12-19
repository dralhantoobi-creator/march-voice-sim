function scoreRun(){
 const r=trainScore();S.score=r;renderScore();recordResult(r);
 const e={id:S.id,k:S.k,tier:S.tierAt||tier(),noise:S.noiseAt||noise(),total:r.total,ph:r.ph,time:r.time};
 const i=HIST.findIndex(x=>x.id===S.id);if(i>=0)HIST[i]=e;else HIST.push(e);
 HIST=HIST.slice(-20);try{localStorage.setItem('march-hist',JSON.stringify(HIST))}catch(err){}
 renderHist();
 const weak=PH.filter(([k,m])=>r.ph[k]/m<.8);
 speak([`MARCH score ${r.total}. ${GRADE(r.total)[0]}.`+(weak.length?' Work on '+weak.map(w=>SECNAME[w[0]][0]).join(', ')+'.':''),`درجة MARCH ${r.total}. ${GRADE(r.total)[1]}.`+(weak.length?' ركّز على '+weak.map(w=>SECNAME[w[0]][1]).join('، ')+'.':'')]);
}
function renderScore(){
 const r=S.score,d=$('#score');if(!r){d.hidden=true;return}d.hidden=false;
 const end=S.marks.H!=null?S.marks.H:S.t,t0=S.sc.t0,span=Math.max(1,end-t0);
 const segs=S.seq.map((s,i)=>({sec:s.sec,a:s.t,b:i+1<S.seq.length?S.seq[i+1].t:end})).filter(s=>s.a<end&&s.sec!=='END').map(s=>({...s,b:Math.min(s.b,end)}));
 const tl=segs.map(s=>{const w=(s.b-s.a)/span*100;return `<span style="width:${Math.max(w,1.2)}%;background:${PCOL[s.sec]}" title="${esc(tr(SECNAME[s.sec]))} ${fmt(s.a-t0)}–${fmt(s.b-t0)}">${w>7?tr(SECLBL[s.sec]):''}</span>`}).join('');
 const weak=PH.filter(([k,m])=>r.ph[k]/m<.8),tierAt=S.tierAt||tier();
 d.innerHTML=`<h3 style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">${tr(K('MARCH sequence score','درجة تسلسل MARCH'))} <span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="askWhy">🎓 ${tr(K('Ask the tutor why','اسأل المعلّم لماذا'))}</button><button class="btn go" id="aarBtn">${tr(K('After-action report','تقرير ما بعد التمرين'))}</button></span></h3>
 <div style="display:flex;gap:16px;align-items:end;flex-wrap:wrap"><span class="big">${r.total}</span><span><b>${tr(GRADE(r.total))}</b><br><span class="note">${esc(tr(S.sc.name))} · ${tr(tierName(tierAt))} · ${S.noiseAt==='mic'?tr(K('microphone','الميكروفون')):(S.noiseAt||noise())+' dB'}</span></span></div>
 ${r.dead?`<p class="coach"><b>${tr(K('Casualty died','توفي المصاب'))}.</b> ${tr(CAUSE[r.dead.cause])} ${tr(K('Score capped at 40.','الدرجة محدودة بـ 40.'))}</p>`:''}
 <div class="tl">${tl}</div>${histSvg()}<div class="tlx"><span>${tr(K('first contact','أول تماس'))}</span><span>${tr(K('survey done','اكتمل المسح'))} ${r.time!=null?fmt(r.time):'—'} (${tr(K('lane target','هدف المسار'))} 5:00)</span></div>
 <div class="rows">${PH.map(([k,m])=>`<div><span>${tr(SECNAME[k])}</span><div class="bar"><i style="width:${r.ph[k]/m*100}%;background:${r.ph[k]/m>=.8?'var(--ok)':r.ph[k]/m>=.5?'var(--amb)':'var(--red)'}"></i></div><b class="n">${r.ph[k]}/${m}</b></div>`).join('')}</div>
 ${r.ded?`<p class="note">${tr([`Closed-loop and placement discipline: −${r.ded} (misheard commands affirmed, items in the wrong place or for the wrong step).`,`انضباط الحلقة المغلقة والتطبيق: −${r.ded} (أوامر مسموعة خطأً، أو أدوات في مكان أو خطوة خاطئة).`])}</p>`:''}
 ${freeSeqHTML(r)}${weak.map(([k])=>`<p class="coach"><b>${tr(SECNAME[k])}.</b> ${tr(COACH[k])}</p>`).join('')||`<p class="coach" style="border-color:var(--ok)">${tr(K('Every phase at 80% or more.','كل المراحل عند 80% أو أكثر.'))}</p>`}
 <details><summary>${tr(K('Item breakdown','تفصيل البنود'))}</summary><table class="stack"><thead><tr><th>${tr(K('Phase','المرحلة'))}</th><th>${tr(K('Item','البند'))}</th><th class="n">${tr(K('Points','النقاط'))}</th><th>${tr(K('Note','ملاحظة'))}</th></tr></thead><tbody>${r.it.map(x=>`<tr><td>${x.ph}</td><td>${esc(tr(x.label))}</td><td class="n">${x.got}/${x.max}</td><td>${esc(tr(x.note))}</td></tr>`).join('')}</tbody></table></details>
 <p class="note">${tr(K('Tension can develop after the survey ends. Keep reassessing, then press Update score to include it. Weights and lane targets are training heuristics, not validated measures.','قد يتطور الاسترواح بعد انتهاء المسح. واصل إعادة التقييم ثم اضغط "تحديث الدرجة" لاحتسابه. الأوزان وأهداف المسار مؤشرات تدريبية وليست مقاييس مُعتمدة.'))}</p>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="rescore">${tr(K('Update score','تحديث الدرجة'))}</button><button class="btn go" id="nextScn">${tr(K('Next scenario','السيناريو التالي'))}</button></div>`;
}
function evMarks(){return [[S.first.tq,'TQ'],[S.press,'Pack'],[S.seal&&S.seal.t,'Seal'],[S.first.ndc,'NDC'],[S.cric,'Cric'],[S.txa,'TXA'],[S.blood,K('Blood','دم')],[S.binder,K('Binder','حزام')],[S.evacReq,'EVAC']].filter(e=>e[0]!=null)}
function histSvg(o){const H=(o?o.hist:S.hist)||[];if(H.length<2)return '';const W=600,Hh=150,t0=H[0].t,t1=H[H.length-1].t||t0+1,x=t=>8+(t-t0)/(t1-t0||1)*(W-16),y=(v,lo,hi)=>Hh-14-(v-lo)/(hi-lo)*(Hh-28);
 const line=(k,lo,hi,c)=>`<polyline fill="none" stroke="${c}" stroke-width="2" points="${H.map(p=>x(p.t).toFixed(1)+','+y(Math.max(lo,Math.min(hi,p[k])),lo,hi).toFixed(1)).join(' ')}"/>`;
 const ev=(o?o.ev:evMarks()).filter(e=>e[0]!=null&&e[0]>=t0).map(e=>[e[0],tr(e[1])]);
 return `<div style="margin-top:10px"><svg viewBox="0 0 ${W} ${Hh}" style="width:100%;height:auto;display:block" role="img" aria-label="Vital signs over time">${ev.map(e=>`<line x1="${x(e[0])}" x2="${x(e[0])}" y1="4" y2="${Hh-10}" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="3 3"/><text x="${x(e[0])+3}" y="12" font-size="11" fill="currentColor" opacity=".7">${e[1]}</text>`).join('')}${line('hr',40,170,'#c8102e')}${line('sbp',40,170,'#b07a12')}${line('spo2',60,100,'#3d6a28')}</svg><div class="tlx"><span style="color:light-dark(#b00d28,#ff7b7b)">${tr(K('HR','النبض'))}</span><span style="color:light-dark(#7a4f00,#e0a83e)">${tr(K('Systolic BP','الضغط الانقباضي'))}</span><span style="color:light-dark(#2f5a1d,#8fcf6d)">SpO2</span><span>${fmt(t1-t0)}</span></div></div>`}
function renderHist(){
 const d=$('#hist');if(!HIST.length){d.hidden=true;return}d.hidden=false;
 d.innerHTML=`<h3 style="display:flex;justify-content:space-between;align-items:center">${tr(K('Training history','سجل التدريب'))} <button class="btn" id="clrHist">${tr(K('Clear','مسح'))}</button></h3><div class="scroll"><table><thead><tr><th>${tr(UI.lScn)}</th><th class="n">dB</th>${PH.map(([k])=>`<th class="n">${k}</th>`).join('')}<th class="n">${tr(K('Total','المجموع'))}</th></tr></thead><tbody>${HIST.slice().reverse().map(x=>`<tr><td>${esc(x.k&&SCN[x.k]?tr(SCN[x.k].name):String(x.scn||''))}${x.tier&&x.tier!=='medic'?' ('+tr(TIERS[x.tier]?TIERS[x.tier].s:K(x.tier,x.tier))+')':''}</td><td class="n">${x.noise==='mic'?tr(K('mic','ميك')):+x.noise}</td>${PH.map(([k,m])=>`<td class="n" style="color:${x.ph[k]/m<.8?'var(--red)':'inherit'}">${+x.ph[k]}</td>`).join('')}<td class="n"><b>${+x.total}</b></td></tr>`).join('')}</tbody></table></div>
 <p class="note">${tr(K('Kept in this browser only. Phase scores under 80% are shown in red.','محفوظ في هذا المتصفح فقط. درجات المراحل دون 80% تظهر بالأحمر.'))}</p>`;
}

/* --- static views --- */
const CUE={
 modes:{h:K('Modes by phase','الأنماط حسب المرحلة'),cols:[K('Phase','المرحلة'),K('Prompt style','أسلوب التوجيه'),K('Questions','الأسئلة'),K('Channel','القناة')],rows:[
  [K('Care under fire','الرعاية تحت النيران'),K('6 words or fewer, imperative, hemorrhage only','ست كلمات أو أقل، بصيغة الأمر، للنزيف فقط'),K('One: "Bleeding stopped?"','سؤال واحد: "هل توقف النزيف؟"'),K('Bone-conduction, low volume; screen dark; haptic on timers','توصيل عظمي بصوت منخفض؛ الشاشة مطفأة؛ اهتزاز للمؤقتات')],
  [K('Tactical field care','الرعاية الميدانية التكتيكية'),K('One MARCH step per prompt, finding then action','خطوة واحدة من MARCH لكل توجيه: الملاحظة ثم الإجراء'),K('Binary or 2–3 keyword choices','إجابة ثنائية أو 2–3 كلمات مفتاحية'),K('Headset; screen shows prompt and clocks','سماعة رأس؛ الشاشة تعرض التوجيه والمؤقتات')],
  [K('Reassessment / prolonged care','إعادة التقييم / الرعاية المطولة'),K('Timed loops: tourniquets, seal, TXA window, vitals','حلقات موقوتة: العاصبات، اللاصقة، نافذة TXA، العلامات الحيوية'),K('Status checks','أسئلة حالة'),K('Headset and screen; speaker allowed if tactically clear','سماعة وشاشة؛ يُسمح بمكبر الصوت إن سمح الوضع التكتيكي')],
  [K('Handoff','التسليم'),K('Card readback in DD1380 order, MIST summary','قراءة البطاقة بترتيب DD1380 وملخص MIST'),K('None; listener says "copy"','لا أسئلة؛ المستلم يقول "استلمت"'),K('Speaker or radio patch','مكبر صوت أو ربط بالراديو')]]},
 recog:{h:K('Recognition and confirmation','التعرف والتأكيد'),rows:[
  [K('Confidence ≥ 0.85','الثقة ≥ 0.85'),K('Accept. Non-critical steps advance silently with a short tone.','قبول. الخطوات غير الحرجة تتقدم بصمت مع نغمة قصيرة.')],
  [K('0.60–0.85','0.60–0.85'),K('"Heard X. Affirm or negative?"','"سُمع X. مؤكد أم سلبي؟"')],
  [K('< 0.60','< 0.60'),K('"Say again." Third miss on one step: haptic double-buzz, show the keywords on screen, switch to the card for that step.','"أعِد." عند الإخفاق الثالث في الخطوة نفسها: اهتزاز مزدوج، عرض الكلمات المفتاحية على الشاشة، والانتقال إلى البطاقة لتلك الخطوة.')],
  [K('Critical actions','الإجراءات الحرجة'),K('Always read back with a timestamp, whatever the confidence: tourniquet, chest seal, decompression, airway secured, TXA, blood, conversion.','تُقرأ دائماً مع الوقت مهما كانت الثقة: العاصبة، لاصقة الصدر، تخفيف الضغط، تأمين مجرى الهواء، TXA، الدم، التحويل.')],
  [K('Answer words','كلمات الإجابة'),K('"Affirm" and "negative", never "yes" and "no", which are easily lost or misheard in noise. Keywords on one step start with different sounds, in both languages.','"مؤكد" و"سلبي" بدلاً من "نعم" و"لا"، لأن الكلمات القصيرة جداً تضيع أو يُساء سماعها في الضجيج. الكلمات المفتاحية في الخطوة الواحدة تبدأ بأصوات مختلفة، في اللغتين.')]]},
 prio:{h:K('Interrupt priority','أولوية المقاطعة'),rows:[
  ['P1',K('Safety: tourniquet past 2 h and not reassessed, past 6 h, tension check overdue. Cuts into current speech; repeats every 5 min until cleared.','السلامة: عاصبة تجاوزت ساعتين دون إعادة تقييم، أو تجاوزت 6 ساعات، أو فحص استرواح متأخر. يقطع الكلام الجاري ويتكرر كل 5 دقائق حتى المعالجة.'),'critical'],
  ['P2',K('Time windows: TXA window closing, reassessment due in 15 min, 3-minute pressure complete. Waits for the current prompt to finish.','النوافذ الزمنية: قرب إغلاق نافذة TXA، إعادة تقييم مستحقة خلال 15 دقيقة، اكتمال 3 دقائق ضغط. ينتظر انتهاء التوجيه الحالي.'),'major'],
  ['P3',K('Sequence: a step skipped or out of order, such as a care-under-fire tourniquet not reassessed before airway.','التسلسل: خطوة متخطاة أو في غير ترتيبها، مثل عدم إعادة تقييم عاصبة الرعاية تحت النيران قبل مجرى الهواء.'),'advisory'],
  ['P4',K('Documentation: card fields still blank. Held until the end of the primary survey.','التوثيق: حقول فارغة في البطاقة. يؤجَّل حتى نهاية المسح الأولي.'),''],
  [K('Hold','إيقاف'),K('No interrupts on steps where both hands are busy (pressure hold, needle decompression, surgical airway). Waiting P1 alerts fire as soon as the step is left.','لا مقاطعات في الخطوات التي تشغل اليدين (الضغط، تخفيف الضغط بالإبرة، مجرى الهواء الجراحي). تُطلق تنبيهات P1 المنتظرة فور مغادرة الخطوة.'),'']]},
 timing:{h:K('Timing parameters','معايير التوقيت'),rows:[
  [K('Reprompt after silence (field care)','إعادة التوجيه بعد الصمت (الرعاية الميدانية)'),K('15 s','15 ث')],[K('Reprompt after silence (under fire)','إعادة التوجيه بعد الصمت (تحت النيران)'),K('30 s, once','30 ث، مرة واحدة')],
  [K('Tension check interval, vented seal','فاصل فحص الاسترواح، لاصقة بصمام'),K('5 min','5 د')],[K('Tension check interval, non-vented','فاصل فحص الاسترواح، بلا صمام'),K('2 min','2 د')],
  [K('Hemostatic packing pressure','الضغط على الحشو المرقئ'),K('3 min','3 د')],[K('Tourniquet reassessment warning / due','تنبيه / استحقاق إعادة تقييم العاصبة'),K('1 h 45 / 2 h','1 س 45 د / 2 س')],
  [K('Conversion beyond 2 h','التحويل بعد ساعتين'),K('Medic / CPP','المسعف / مقدم الرعاية')],[K('TXA window warning / closed','تنبيه / إغلاق نافذة TXA'),K('2 h 30 / 3 h','2 س 30 د / 3 س')]]},
 fail:{h:K('When things fail','عند الإخفاق'),rows:[
  [K('Device lost, damaged or battery flat','فقدان الجهاز أو تلفه أو نفاد البطارية'),K('The paper card stays the legal record. The assistant only ever adds to it, so care goes on without it.','تبقى البطاقة الورقية السجل الرسمي. المساعد يكمّلها فقط، فتستمر الرعاية بدونه.')],
  [K('Jamming, no network','التشويش وانقطاع الشبكة'),K('Recognition, speech and rules all run on the device. Nothing needs the cloud.','التعرف على الكلام والنطق والقواعد تعمل كلها على الجهاز دون حاجة إلى السحابة.')],
  [K('Medic overloaded','إرهاق المسعف'),K('Saying "quiet" stops everything except P1 alerts for 2 minutes.','قول "صمت" يوقف كل شيء عدا تنبيهات P1 لمدة دقيقتين.')],
  [K('Several casualties','عدة مصابين'),K('"Casualty two" switches context. Each casualty keeps its own clocks, and P1 alerts name the casualty.','"المصاب الثاني" ينقل السياق. لكل مصاب مؤقتاته، وتذكر تنبيهات P1 المصاب.')],
  [K('Language','اللغة'),K('Each medic sets a language; the recogniser only listens for that language’s keywords. Readbacks and the card stay in the medic’s language; the DD1380 export stays in English.','يختار كل مسعف لغته؛ ويستمع المُعرِّف لكلماتها المفتاحية فقط. القراءات التأكيدية والبطاقة بلغة المسعف؛ ويبقى تصدير DD1380 بالإنجليزية.')]]}
};
const EXTRA=[K('affirm','مؤكد'),K('negative','سلبي'),K('say again','أعِد'),K('quiet','صمت'),K('casualty two','المصاب الثاني')];
const MEAS={h:K('How to measure it','كيف يُقاس'),p:K('A randomised crossover study in a simulation lane: each medic runs matched casualties with the voice assistant and with the card, in a balanced order, under scripted stressors (recorded gunfire at 110 dB or more, night with NVGs, three or more casualties, a physical exertion run-in). Run Arabic- and English-speaking medics in their own language and compare.','دراسة عشوائية متقاطعة في مسار محاكاة: ينفذ كل مسعف حالات متكافئة مرة بالمساعد الصوتي ومرة بالبطاقة، بترتيب متوازن، تحت ضغوط مُعدّة مسبقاً (أصوات إطلاق نار مسجلة بشدة 110 ديسيبل أو أكثر، ليل مع نظارات رؤية ليلية، ثلاثة مصابين أو أكثر، جهد بدني قبل البدء). درّب المسعفين الناطقين بالعربية والإنجليزية كلاً بلغته وقارن النتائج.'),rows:[
 [K('Primary','الأساسي'),K('Critical-action errors per casualty (the rule list), time to hemorrhage control','أخطاء الإجراءات الحرجة لكل مصاب (قائمة القواعد)، والزمن حتى السيطرة على النزيف')],
 [K('Timing','التوقيت'),K('Tourniquet reassessed within 2 h, TXA within 3 h, delay from tension onset to decompression','إعادة تقييم العاصبة خلال ساعتين، TXA خلال 3 ساعات، والتأخر من بدء الاسترواح حتى التخفيف')],
 [K('Record','السجل'),K('DD1380 fields complete and correct against video','اكتمال حقول DD1380 وصحتها مقارنة بالفيديو')],
 [K('Load','العبء'),K('NASA-TLX, heart rate and HRV, salivary cortisol if available','مقياس NASA-TLX، معدل ضربات القلب وتغيّره، والكورتيزول اللعابي إن توفر')],
 [K('System','النظام'),K('ASR word error rate at each noise level and in each language, confirmations and say-agains per run, misheard keywords that were accepted','معدل أخطاء التعرف عند كل مستوى ضجيج وفي كل لغة، وعدد التأكيدات وطلبات الإعادة في كل تمرين، والكلمات المسموعة خطأً التي قُبلت')]]};
function tbl(rows,cols,stack){return `<div class="scroll"><table${stack?' class="stack"':''}>${cols?`<thead><tr>${cols.map(c=>`<th>${tr(c)}</th>`).join('')}</tr></thead>`:''}<tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(tr(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function renderStatic(){
 try{if($('#setBtn'))setTexts()}catch(e){}
 document.querySelectorAll('[data-t]').forEach(el=>{const v=UI[el.dataset.t];if(v)el.textContent=tr(v)});
 {const pb=$('#pickBtn'),rb=$('#resBtn');if(pb)pb.textContent=tr(K('Browse cases','تصفح الحالات'));if(rb)rb.textContent=tr(K('Results','النتائج'));{const so=$('#stress');if(so){const L=[K('Off','إيقاف'),K('Moderate','متوسط'),K('High','عالٍ')];[...so.options].forEach((o,i)=>o.textContent=tr(L[i]))}}{const ib=$('#linkBtn');if(ib)ib.textContent=tr(K('Instructor link','رابط المدرب'));const pc=$('#pchkBtn');if(pc)pc.textContent=tr(K('Phone check','فحص الهاتف'));const sb=$('#studyBtn');if(sb)sb.textContent=tr(K('Research','البحث'));const eb=$('#editBtn');if(eb)eb.textContent=tr(K('Case editor','محرر الحالات'));const tb=$('#teamBtn');if(tb)tb.textContent=tr(K('Team','الفريق'))}if($('#teamP')&&!$('#teamP').hidden)renderTeamP();if(typeof renderTeamBar==='function')renderTeamBar();if($('#editor')&&!$('#editor').hidden)renderEditor();if($('#study')&&!$('#study').hidden)renderStudy();if($('#pchk')&&!$('#pchk').hidden)renderPchk();if(!$('#instP').hidden)renderInstP();if(!$('#console').hidden)renderConsole();if(pb&&!$('#picker').hidden)renderPicker();if(rb&&!$('#results').hidden)renderResults()}
 $('#scn').innerHTML=Object.entries(SCN).map(([k,s])=>`<option value="${k}"${S&&S.k===k?' selected':''}>${esc(tr(s.name))}</option>`).join('');
 [...$('#tier').options].forEach(o=>o.text=tr(TIERS[o.value].n));
 const tro=$('#train').options;tro[0].text=tr(UI.tOn);tro[1].text=tr(UI.tBlind);tro[2].text=tr(UI.tOff);
 const io=$('#inmode').options;io[0].text=tr(UI.inHands);io[1].text=tr(UI.inPtt);io[2].text=tr(UI.inTap);
 const ml=$('#mL').options;ml[0].text=tr(UI.mxDay);ml[1].text=tr(UI.mxNight);
 $('#nz').textContent=$('#noise').value+' dB';
 $('#treeCols').innerHTML=['CUF','M','A','R','C','H','END'].map(sec=>`<div class="sec"><h3>${tr(SECNAME[sec])}</h3>${Object.entries(N).filter(([,n])=>n.sec===sec).map(([id,n])=>`<div class="node"><code>${id}${n.hold?' · '+tr(K('hold (no interrupts)','إيقاف (لا مقاطعات)')):''}</code><p>${esc(tr(n.p))}</p><ul>${n.o.map(o=>`<li>${o.crit?'<b>':''}“${esc(tr(o.k))}”${o.crit?'</b>':''} → <code>${esc(o.to||(typeof o.go==='string'?o.go:'…'))}</code>${o.block?' · '+tr(K('gated','مُقيَّد')):''}</li>`).join('')}</ul></div>`).join('')}</div>`).join('');
 const v=[...new Set(Object.values(N).flatMap(n=>n.o.map(o=>tr(o.k).toLowerCase())).concat(EXTRA.map(tr)))].sort((a,b)=>a.localeCompare(b,LANG));
 $('#cueBody').innerHTML=`<div class="card"><h3>${tr(CUE.modes.h)}</h3>${tbl(CUE.modes.rows,CUE.modes.cols,1)}</div>
  <div class="card"><h3>${tr(CUE.recog.h)}</h3>${tbl(CUE.recog.rows)}</div>
  <div class="card"><h3>${tr(CUE.prio.h)}</h3><table><tbody>${CUE.prio.rows.map(r=>`<tr><td class="sev ${r[2]}">${esc(tr(r[0]))}</td><td>${esc(tr(r[1]))}</td></tr>`).join('')}</tbody></table></div>
  <div class="card"><h3>${tr(CUE.timing.h)}</h3><table><tbody>${CUE.timing.rows.map(r=>`<tr><td>${esc(tr(r[0]))}</td><td class="n">${esc(tr(r[1]))}</td></tr>`).join('')}</tbody></table></div>
  <div class="card"><h3>${tr(K('Closed vocabulary','المفردات المغلقة'))}</h3><p class="note" style="margin-top:0">${tr(K('Every keyword the recogniser listens for in this language. A small grammar running on the device works with no network.','كل كلمة مفتاحية يستمع لها المُعرِّف بهذه اللغة. قواعد صغيرة تعمل على الجهاز دون شبكة.'))}</p>${v.map(w=>`<span class="chip">${esc(w)}</span>`).join('')}</div>
  <div class="card"><h3>${tr(CUE.fail.h)}</h3>${tbl(CUE.fail.rows)}</div>`;
 $('#ruleTbl').innerHTML=`<thead><tr>${['hRule','hType','hTrig','hDoes','hSev','hBasis'].map(k=>`<th>${tr(UI[k])}</th>`).join('')}</tr></thead><tbody>${Object.entries(RULES).map(([id,r])=>`<tr><td><code>${id}</code></td><td>${tr(KIND[r.kind])}</td><td>${esc(tr(r.trig))}</td><td>${tr(r.say)?'“'+esc(tr(r.say))+'” ':''}${esc(tr(r.resp||SILENT[0]))}</td><td class="sev ${r.sev}">${tr(SEVN[r.sev])}</td><td>${esc(tr(r.basis||SILENT[1]))}</td></tr>`).join('')}</tbody>`;
 $('#measure').innerHTML=`<h3>${tr(MEAS.h)}</h3><p style="margin-top:0">${esc(tr(MEAS.p))}</p>${tbl(MEAS.rows)}`;
 $('#mx thead').innerHTML=`<tr><th>${tr(UI.crit)}</th><th>${tr(UI.wt)}</th><th class="n">${tr(UI.ai)}</th><th class="n">${tr(UI.card)}</th><th class="n">${tr(UI.hyb)}</th><th>${tr(UI.why)}</th></tr>`;
}

const CRIT=[
 {k:K('Time to first critical action','الزمن حتى أول إجراء حرج'),w:5,ai:3,cd:3,f:z=>({ai:-.8*z.nf,cd:0}),why:K('Under fire both rely on drilled reflexes; voice adds little and can distract when the noise is high.','تحت النيران يعتمد الأسلوبان على ردود الفعل المدرَّبة؛ الصوت يضيف قليلاً وقد يشتت في الضجيج العالي.')},
 {k:K('MARCH sequence adherence','الالتزام بتسلسل MARCH'),w:5,ai:4.5,cd:3,f:z=>({ai:-1.5*z.nf,cd:-.2*(z.c-1)-.5*z.l}),why:K('Voice enforces the order. Card adherence drops as casualties multiply and in the dark.','الصوت يفرض الترتيب. الالتزام بالبطاقة يتراجع مع تعدد المصابين وفي الظلام.')},
 {k:K('Timing compliance (tourniquet 2 h, TXA 3 h)','الالتزام بالتوقيت (العاصبة ساعتان، TXA ثلاث ساعات)'),w:5,ai:5,cd:2.5,f:z=>({ai:z.h>4?-.5:0,cd:-Math.min(1.2,z.h/4)-.15*(z.c-1)}),why:K('Clocks start automatically. Card timing depends on memory and a watch, which fails in long care.','المؤقتات تبدأ تلقائياً. التوقيت مع البطاقة يعتمد على الذاكرة والساعة، ويفشل في الرعاية الطويلة.')},
 {k:K('DD1380 completeness','اكتمال بطاقة DD1380'),w:4,ai:4.5,cd:3,f:z=>({ai:-1*z.nf,cd:-.7*z.l-.15*(z.c-1)}),why:K('Spoken actions are timestamped. Cards are written last, by torchlight.','الإجراءات المنطوقة تُسجَّل بوقتها. البطاقات تُكتب أخيراً وعلى ضوء المصباح.')},
 {k:K('Hands-free operation','العمل دون استخدام اليدين'),w:4,ai:4.5,cd:1.5,f:z=>({ai:-2*z.nf,cd:0}),why:K('The main reason for voice. Noise forces repeats, which eats the gain.','السبب الرئيسي لاستخدام الصوت. الضجيج يفرض التكرار فيضيع المكسب.')},
 {k:K('Cognitive load (inverse)','العبء المعرفي (معكوس)'),w:4,ai:3.5,cd:3,f:z=>({ai:-1.5*z.nf,cd:-.25*(z.c-1)-.5*z.l}),why:K('Prompts take over remembering steps, but repeats in noise frustrate. Cards add reading load.','التوجيهات تتولى تذكّر الخطوات، لكن التكرار في الضجيج مُحبِط. البطاقات تضيف عبء القراءة.')},
 {k:K('Robustness to noise','التحمل في الضجيج'),w:3,ai:4,cd:4.5,f:z=>({ai:-3.5*z.nf,cd:0}),why:K('Recognition errors climb quickly above about 100 dB, even with throat or bone-conduction mics.','أخطاء التعرف ترتفع بسرعة فوق نحو 100 ديسيبل، حتى مع ميكروفونات الحنجرة أو التوصيل العظمي.')},
 {k:K('Light and noise discipline','انضباط الضوء والصوت'),w:3,ai:3.5,cd:3,f:z=>({ai:0,cd:-1*z.l}),why:K('Bone conduction keeps quiet and the screen can stay dark. A card needs light at night.','التوصيل العظمي يحافظ على الهدوء ويمكن إبقاء الشاشة مطفأة. البطاقة تحتاج إلى ضوء ليلاً.')},
 {k:K('Resilience to failure','المقاومة للأعطال'),w:4,ai:2.5,cd:5,f:z=>({ai:-1*z.e,cd:0}),why:K('Battery, damage and software faults. Paper does not crash.','البطارية والتلف وأعطال البرمجيات. الورق لا يتعطل.')},
 {k:K('Mass-casualty scalability','القابلية للتوسع في الإصابات الجماعية'),w:3,ai:3,cd:4,f:z=>({ai:z.c>3?-.6:0,cd:-.1*(z.c-1)}),why:K('One card per casualty is simple. Voice must switch context and name the casualty in every alert.','بطاقة لكل مصاب أمر بسيط. الصوت يحتاج إلى تبديل السياق وذكر المصاب في كل تنبيه.')},
 {k:K('Scope guardrails by tier','ضوابط النطاق حسب المستوى'),w:3,ai:4.5,cd:2,f:()=>({ai:0,cd:0}),why:K('Voice can block out-of-scope actions, such as conversion after 2 h by a CLS. A card cannot.','يمكن للصوت منع الإجراءات خارج النطاق، مثل التحويل بعد ساعتين من غير الطبيين. البطاقة لا تستطيع.')},
 {k:K('Handoff quality','جودة التسليم'),w:3,ai:4.5,cd:3.5,f:z=>({ai:-.5*z.nf,cd:-.5*z.l}),why:K('Structured readback in card order, compared with handwriting that may be unreadable.','قراءة منظمة بترتيب البطاقة، مقابل خط يد قد لا يُقرأ.')}
];
function renderMatrix(){
 const z={nf:clamp((+$('#mN').value-85)/45,0,1),c:+$('#mC').value,h:+$('#mT').value,l:+$('#mL').value,e:$('#mE').checked?1:0};
 $('#mNv').textContent=$('#mN').value+' dB';$('#mCv').textContent=z.c;$('#mTv').textContent=tr(K(z.h+' h',z.h+' س'));
 let ta=0,tc=0,th=0,tw=0;
 $('#mx tbody').innerHTML=CRIT.map((c,i)=>{const d=c.f(z);const a=clamp(c.ai+d.ai,.5,5),b=clamp(c.cd+d.cd,.5,5),h=clamp(Math.max(a,b)-.3,.5,5);ta+=a*c.w;tc+=b*c.w;th+=h*c.w;tw+=c.w;
  return `<tr><td>${esc(tr(c.k))}</td><td><input type="range" min="0" max="5" value="${c.w}" data-w="${i}" aria-label="${esc(tr(UI.wt))}" style="width:90px"> ${c.w}</td><td class="n">${a.toFixed(1)}</td><td class="n">${b.toFixed(1)}</td><td class="n">${h.toFixed(1)}</td><td class="note">${esc(tr(c.why))}</td></tr>`}).join('');
 tw=tw||1;const T=[[UI.ai,ta/tw,'var(--red)'],[UI.card,tc/tw,'var(--ol)'],[UI.hyb,th/tw,'var(--ink)']];
 $('#mTot').innerHTML=T.map(([l,v,c])=>`<div><span>${tr(l)}</span><div class="bar"><i style="width:${v/5*100}%;background:${c}"></i></div><b class="n">${v.toFixed(2)}</b></div>`).join('');
 const best=T.slice().sort((a,b)=>b[1]-a[1])[0][0],gap=Math.abs(T[0][1]-T[1][1]).toFixed(2);
 $('#mVerdict').textContent=tr([`Under these conditions ${best[0]} leads; AI voice and card are ${gap} apart. `,`في هذه الظروف يتقدم ${best[1]}؛ والفرق بين الصوت والبطاقة ${gap}. `])+tr(z.nf>.6?K('At this noise level, recognition failure takes away most of what voice gains.','عند هذا المستوى من الضجيج، يُضيع فشل التعرف معظم مكاسب الصوت.'):z.h>=2?K('In longer care, automatic timing is where voice earns its place.','في الرعاية الأطول، التوقيت التلقائي هو ما يمنح الصوت قيمته.'):K('At the point of injury the two are close; the difference shows later in timing and documentation.','عند نقطة الإصابة يتقارب الأسلوبان؛ ويظهر الفرق لاحقاً في التوقيت والتوثيق.'));
}

function setLang(l){
 LANG=l;try{localStorage.setItem('march-lang',l)}catch(e){}
 const h=document.documentElement;h.lang=l;h.dir=l==='ar'?'rtl':'ltr';document.title=l==='ar'?'محاكي MARCH الصوتي':'MARCH voice simulator';
 $('#lgEn').setAttribute('aria-pressed',l==='en');$('#lgAr').setAttribute('aria-pressed',l==='ar');
 try{speechSynthesis.cancel()}catch(e){}
 stopRec();renderStatic();renderMatrix();render();renderHist();renderScore();micUI();instUI();fillVoices();if(conv&&inMode()==='hands'){startRec();if(S.run){const n=N[S.node];speak(S.pend?J(S.pend.t,K('Affirm or negative?','مؤكد أم سلبي؟')):PS(n),1)}}if($('#debrief').dataset.on&&!$('#debrief').hidden)debrief();
}


