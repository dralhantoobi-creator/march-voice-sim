// ---------- Assessment mode ----------
const AS_SETS={core:{n:K('Core MARCH (5 stations)','MARCH الأساسي (5 محطات)'),k:['arm','groin','chest','rollover','tbishock']},
 ext:{n:K('Extended (8 stations)','الموسّع (8 محطات)'),k:['arm','groin','chest','rollover','tbishock','facegsw','burn','pelvis']}};
let AS={on:false};try{AS=JSON.parse(localStorage.getItem('march-assess')||'{"on":false}')}catch(e){}
const asSave=()=>{try{localStorage.setItem('march-assess',JSON.stringify(AS))}catch(e){}};
const asHist=()=>{try{return JSON.parse(localStorage.getItem('march-assess-hist')||'[]')}catch(e){return []}};
function asOpen(){const h=asHist(),sel=AS.on?null:1;
 $('#asBody').innerHTML=`<div class="top"><h2 id="asH">${tr(K('Assessment','التقييم'))} <button class="btn" data-x="close">${tr(K('Close','إغلاق'))}</button></h2></div>
 ${AS.on?`<p>${tr(K('An assessment is in progress','يجري تقييم الآن'))}: <b>${esc(AS.name)}</b>, ${tr(K('station','المحطة'))} ${AS.i+1}/${AS.list.length}.</p><div class="ctl"><button class="btn" data-as="abandon">${tr(K('Abandon assessment','إلغاء التقييم'))}</button></div>`:
 `<p>${tr(K('A fixed set of stations with no hints, no coaching and no corrections during the run. Each station passes if the casualty is alive at handover, there is no critical error, and the score is 80 or more. The cases vary slightly each time. At the end you get a printable competency record.','مجموعة ثابتة من المحطات دون تلميحات أو توجيه أو تصحيح أثناء التمرين. تنجح المحطة إذا كان المصاب حياً عند التسليم، ولا يوجد خطأ حرج، والدرجة 80 أو أكثر. تختلف الحالات قليلاً كل مرة. في النهاية تحصل على سجل كفاءة قابل للطباعة.'))}</p>
 <div class="ctl"><label>${tr(K('Trainee name','اسم المتدرب'))} <input id="asName" class="erow-in" style="min-height:44px;padding:0 10px;border:1px solid var(--line);border-radius:10px;font:16px var(--body)" value="${esc((localStorage.getItem('march-trainee')||''))}"></label>
 <label>${tr(K('Stations','المحطات'))} <select id="asSet">${Object.entries(AS_SETS).map(([k,v])=>`<option value="${k}">${tr(v.n)}</option>`).join('')}</select></label>
 <span class="note">${tr(K('Tier','المستوى'))}: ${tr(tierName(tier()))}</span></div>
 <div class="ctl"><button class="btn go" data-as="start">${tr(K('Start assessment','ابدأ التقييم'))}</button></div>`}
 ${h.length?`<h3>${tr(K('Past assessments','التقييمات السابقة'))}</h3><ul class="ash">${h.slice(-12).reverse().map((a,i)=>`<li><button class="btn" data-as="view" data-i="${h.length-1-i}">${new Date(a.end).toLocaleDateString()} · ${esc(a.name)} · ${a.pass?'✓ '+tr(K('Pass','ناجح')):'✗ '+tr(K('Not yet competent','لم يصل للكفاءة بعد'))}</button></li>`).join('')}</ul>`:''}`;
 $('#asP').hidden=false;document.body.style.overflow='hidden'}
function asStart(){const name=($('#asName').value||'').trim()||tr(K('Trainee','متدرب')),set=$('#asSet').value;try{localStorage.setItem('march-trainee',name)}catch(e){}
 AS={on:true,name,set,list:AS_SETS[set].k.slice(),i:0,res:[],tier:tier(),lang:LANG,start:Date.now()};asSave();closePk('#asP');asLoad()}
function asLoad(){if(!AS.on)return;document.body.classList.add('assess');$('#scn').value=AS.list[AS.i];newRun();renderAsBar();$('#stage').scrollIntoView({block:'start'})}
function renderAsBar(){const b=$('#asBar');if(!b)return;b.hidden=!AS.on;document.body.classList.toggle('assess',!!AS.on);if(!AS.on)return;
 const done=AS.res.length>AS.i;b.innerHTML=`<b>${tr(K('Assessment','التقييم'))}</b> · ${esc(AS.name)} · ${tr(K('station','المحطة'))} ${AS.i+1}/${AS.list.length}${done?` · ${tr(K('complete','اكتملت'))} <button class="btn go" data-as="${AS.i<AS.list.length-1?'next':'finish'}">${AS.i<AS.list.length-1?tr(K('Next station','المحطة التالية')):tr(K('See the record','اعرض السجل'))}</button>`:''}`}
function asCrit(){return [...new Set(S.errs.filter(e=>e.sev==='critical').map(e=>e.id))]}
function asStationDone(){if(!AS.on||!S||S.lesson||AS.res.length>AS.i)return;if(!S.score)scoreRun();const r=S.score;if(!r)return;
 const crit=asCrit(),dead=!!(S.ph&&S.ph.dead),pass=!dead&&!crit.length&&r.total>=80;
 AS.res.push({k:S.k,name:S.sc.name,score:r.total,dead,cause:dead?S.ph.dead.cause:null,crit,pass,seed:S.seed||null,t:Math.round(S.t-S.sc.t0)});asSave();renderAsBar();
 speak(AS.i<AS.list.length-1?K('Station complete. Press next station when ready.','اكتملت المحطة. اضغط المحطة التالية عند الاستعداد.'):K('Assessment complete.','اكتمل التقييم.'),1)}
function asFinish(){const rec={name:AS.name,tier:AS.tier,set:AS.set,start:AS.start,end:Date.now(),app:APP_VERSION,cv:GL.reviewed,res:AS.res,pass:AS.res.length===AS.list.length&&AS.res.every(x=>x.pass)};
 const h=asHist();h.push(rec);try{clQueue({type:'assess',id:String(rec.start),dev:devId(),t:rec.end,app:APP_VERSION,cv:GL.reviewed,who:rec.name,tier:rec.tier,pass:rec.pass,set:rec.set,res:rec.res.map(x=>({k:x.k,score:x.score,pass:x.pass,dead:x.dead,crit:x.crit}))})}catch(err){}try{localStorage.setItem('march-assess-hist',JSON.stringify(h.slice(-50)))}catch(e){}AS={on:false};asSave();renderAsBar();document.body.classList.remove('assess');newRun();asRecord(rec)}
function asRecord(a){const tot=Math.round(a.res.reduce((s,x)=>s+x.score,0)/Math.max(1,a.res.length));
 $('#asBody').innerHTML=`<div class="top"><h2 id="asH">${tr(K('Competency record','سجل الكفاءة'))} <span><button class="btn" data-as="print">${tr(K('Print','اطبع'))}</button> <button class="btn" data-x="close">${tr(K('Close','إغلاق'))}</button></span></h2></div>
 <div class="asrec"><p><b>${esc(a.name)}</b> · ${tr(tierName(a.tier))} · ${tr(AS_SETS[a.set].n)}<br>${new Date(a.end).toLocaleString(LANG==='ar'?'ar-AE':'en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})} · MARCH TCCC simulator v${esc(a.app||'')}${a.cv?' · '+tr(K('content reviewed','مراجعة المحتوى'))+' '+esc(a.cv):''}</p>
 <p class="asov ${a.pass?'ok':'bad'}">${a.pass?tr(K('COMPETENT: all stations passed','كفء: اجتاز جميع المحطات')):tr(K('NOT YET COMPETENT','لم يصل للكفاءة بعد'))} · ${tr(K('mean score','متوسط الدرجة'))} ${tot}</p>
 <table><tr><th>${tr(K('Station','المحطة'))}</th><th>${tr(K('Score','الدرجة'))}</th><th>${tr(K('Result','النتيجة'))}</th></tr>
 ${a.res.map((x,i)=>`<tr><td>${i+1}. ${esc(tr(x.name))}${x.crit.length||x.dead?`<br><small class="ascrit">${x.dead?tr(K('Casualty died','توفي المصاب'))+(CAUSE[x.cause]?': '+esc(tr(CAUSE[x.cause])):'')+(x.crit.length?' · ':''):''}${x.crit.map(id=>esc(tr(SHORT[id]||(RULES[id]&&RULES[id].say)||K(id,id)).replace(/[.。]\s*$/,''))).join('; ')}</small>`:''}</td><td>${x.score}</td><td class="${x.pass?'asok':'asno'}">${x.pass?'✓ '+tr(K('Pass','ناجح')):'✗ '+tr(K('Fail','راسب'))}</td></tr>`).join('')}</table>
 <p class="note">${tr(K('Pass rule per station: casualty alive at handover, no critical error, score 80 or more. Cases varied slightly each run (seed recorded). A training record, not a certification; the instructor signs off.','قاعدة النجاح لكل محطة: المصاب حي عند التسليم، ولا خطأ حرجاً، والدرجة 80 أو أكثر. اختلفت الحالات قليلاً في كل تمرين (سُجّل رقم البذرة). سجل تدريبي وليس شهادة؛ والمدرب يعتمده.'))}</p>
 <p style="margin-top:28px">${tr(K('Instructor','المدرب'))}: ______________________ &nbsp; ${tr(K('Signature','التوقيع'))}: ______________ &nbsp; ${tr(K('Date','التاريخ'))}: __________</p></div>`;
 $('#asP').hidden=false;document.body.style.overflow='hidden'}
function asWire(){$('#asBtn').addEventListener('click',()=>setTimeout(asOpen,0));
 const onClick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='close')return closePk('#asP');const a=b.dataset.as;
  if(a==='start')return asStart();if(a==='abandon'){if(confirm(tr(K('Abandon this assessment? Its results will not be kept.','إلغاء هذا التقييم؟ لن تُحفظ نتائجه.')))){AS={on:false};asSave();renderAsBar();closePk('#asP');newRun()}return}
  if(a==='view')return asRecord(asHist()[+b.dataset.i]);if(a==='print'){document.body.classList.add('pasr');setTimeout(()=>{print();document.body.classList.remove('pasr')},50);return}
  if(a==='next'){AS.i++;asSave();return asLoad()}if(a==='finish')return asFinish()};
 $('#asP').addEventListener('click',onClick);$('#asBar').addEventListener('click',onClick);
 try{const v=localStorage.getItem('march-vary');if(v)$('#vary').value=v}catch(e){}$('#vary').addEventListener('change',e=>{try{localStorage.setItem('march-vary',e.target.value)}catch(x){}});
 if(AS.on){renderAsBar();if(!S||S.k!==AS.list[AS.i])asLoad()}}
