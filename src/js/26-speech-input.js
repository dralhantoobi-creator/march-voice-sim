/* --- phone app: real speech input --- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,listening=false,speaking=false,quietUntil=0,wl=null,spkT=0,lastErr='',conv=false,ignoreUntil=0,sess=0,repT=0,reps=0,repNode='',lastSay=0,actx=null;
const seen=new Map();
const IOSDEV=(/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
let lastSpoken='',spokeAt=0,gotStart=false,wdT=0;
const AR_LANGS=['ar-SA','ar-AE','ar-EG','ar'];
const arIdx=()=>{let i=0;try{i=+localStorage.getItem('march-arlang')||0}catch(e){}return Math.min(i,AR_LANGS.length-1)};
const inMode=()=>$('#inmode').value;
const inFrame=(()=>{try{return window.self!==window.top}catch(e){return true}})();
async function wake(){try{if('wakeLock' in navigator&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S&&S.run)wake()});
function beep(f=880,d=.12,v=.15){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime;o.frequency.value=f;o.connect(g);g.connect(actx.destination);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.start(t);o.stop(t+d+.02)}catch(e){}}
const nrm=s=>String(s).normalize('NFKD').replace(/[ً-ٰٟـ̀-ͯ]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ة/g,'ه').replace(/[ىی]/g,'ي').replace(/ک/g,'ك').replace(/ۀ/g,'ه').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
/* synonyms, keyed by the English keyword: [English variants, Arabic variants incl. Gulf usage] */
const ALT={
 On:[['tourniquet on','applied','on'],['مركبه','ركبت','تم التركيب','ركبتها']],
 None:[['none','nothing','clear','nun','no bleeding','no wound','no signs','no blood'],['لا يوجد','لايوجد','ما في','مافي','ما فيه','لا شيء','ما شي','غير متوفر','ما في دم']],
 Bleeding:[['bleeding','bleed','still bleeding'],['نزيف','ينزف','فيه نزيف']],
 Stopped:[['stopped','stop','stopped bleeding'],['توقف','وقف','وقف النزيف']],
 Cover:[['cover','in cover','covered','clear now'],['ساتر','بالساتر','وصلنا']],
 Limb:[['limb','arm','leg','extremity'],['طرف','ذراع','ساق','رجل']],
 Junctional:[['junctional','junction','groin','armpit','neck'],['وصلي','اربيه','الاربيه','ابط','الرقبه']],
 Check:[['check','reassess','check tourniquet'],['فحص','افحص','تشييك']],
 Controlled:[['controlled','control','under control'],['مسيطر','تحت السيطره','مسيطر عليه']],
 'Over uniform':[['over uniform','over clothes','over the uniform'],['فوق الزي','فوق الملابس']],
 'Not needed':[['not needed','remove it','remove'],['غير لازمه','ما تحتاج','شيلها']],
 Repositioned:[['repositioned','moved'],['نقلت','تم النقل']],
 Tightened:[['tightened','tighter','tight'],['شدت','شديت','شديتها']],
 Second:[['second','second tourniquet'],['ثانيه','عاصبه ثانيه']],
 Convert:[['convert','conversion'],['تحويل','حول']],Keep:[['keep','leave it','keep it'],['ابقاء','خلها','ابقها']],
 Converted:[['converted'],['حولت','تم التحويل']],Rebleed:[['rebleed','bleeding again'],['عاد النزيف','رجع النزيف']],
 Packed:[['packed','pack','packed it'],['حشي','تم الحشو','حشيته']],Released:[['released','release','pressure off'],['رفع الضغط','شلت الضغط']],
 Talking:[['talking','speaking','talks'],['يتكلم','يتحدث','يرد','يسولف']],
 Unresponsive:[['unresponsive','unconscious','not responding','no response'],['لا يستجيب','فاقد الوعي','ما يرد','مغمى عليه']],
 Breathing:[['breathing','he is breathing'],['يتنفس']],Obstructed:[['obstructed','blocked','not breathing'],['مسدود','لا يتنفس','ما يتنفس']],
 Done:[['done','finished'],['تم','خلصت']],Secured:[['secured','airway secured'],['مؤمن','تم التامين']],
 Wound:[['wound','open wound','sucking wound'],['جرح','فيه جرح']],
 Sealed:[['sealed','seal on','seal'],['لصقت','تم اللصق','لصقتها']],'Non-vented':[['non vented','not vented','no valve'],['بلا صمام','بدون صمام']],
 Signs:[['signs','tension','yes signs'],['علامات','فيه علامات','استرواح']],
 Improved:[['improved','better'],['تحسن','احسن','افضل']],'No change':[['no change','same','worse'],['لا تغيير','نفس الشي','اسوا']],
 Removed:[['removed','seal off'],['ازيلت','شلتها']],Skip:[['skip','not given','skip it'],['تخطي','تخطى','ما اعطيت','مباشره']],
 Decompressed:[['decompressed','decompress','needle done','needle in'],['خفف','تم التخفيف','دخلت الابره']],
 Shock:[['shock','in shock'],['صدمه','فيه صدمه']],'No shock':[['no shock','not in shock'],['لا صدمه','ما فيه صدمه','ما في صدمه']],
 Access:[['access','line in','iv in','io in'],['خط','تم الخط','ركبت الخط']],
 Indicated:[['indicated','yes indicated'],['مستطب']],'Not indicated':[['not indicated','no txa'],['غير مستطب','ما يحتاج','لا يحتاج']],
 Given:[['given','gave','given txa'],['اعطي','اعطيت','اعطاء','تم الاعطاء']],
 'Unit started':[['unit started','blood started','blood running','started'],['بدات الوحده','بدا الدم','الدم شغال']],
 Wrapped:[['wrapped','wrap','covered him'],['غطي','غطيته','تغطى']],
 'Head injury':[['head injury','yes head'],['اصابه راس','فيه اصابه راس']],'No head injury':[['no head injury','no head'],['لا اصابه راس','ما فيه اصابه','ما في اصابه']],
 Noted:[['noted','copy'],['علم','تمام']],
 'Monitor on':[['monitor on','monitor','monitoring'],['المراقبه','مراقبه','الشاشه']],Mild:[['mild','minor','can fight'],['خفيف','بسيط']],Severe:[['severe','bad','cannot fight'],['شديد','قوي']],
 'Ketamine given':[['ketamine given','ketamine'],['اعطي الكيتامين','كيتامين']],Oral:[['oral','by mouth','cefadroxil','pills'],['بالفم','فموي','حبوب']],IV:[['iv','i v','intravenous','ceftriaxone','injection'],['وريدي','بالوريد','ابره','سيفترياكسون']],
 Covered:[['covered','cover it'],['غطيت','غطيتها']],'Pushed back':[['pushed back','push back','put back'],['اعيدت','رجعتها']],'Start fluids':[['start fluids','fluids'],['ابدا السوائل','سوائل']],
 'Plasma':[['plasma','red cells','packed cells'],['بلازما','كريات حمراء']],'Rebleed':[['rebleed','bleeding again','loose tourniquet'],['نزيف مجدد','ينزف مجددا','عاصبة مرتخية']],'Returning fire':[['returning fire','return fire','fire'],['ارد النيران','رد النيران','نيران']],'Treat':[['treat','treating','keep treating'],['علاج','اعالج']],'Alpha':[['alpha','alfa','amputation'],['الفا','ألفا']],'Bravo':[['bravo','chest'],['برافو']],'Directed':[['directed','told him','briefed'],['وجه','وجهته','وجّه']],'Immediate':[['immediate','red','urgent'],['فوري','احمر']],'Delayed':[['delayed','yellow'],['مؤجل','اصفر']],'Minimal':[['minimal','green','walking'],['بسيط','اخضر']],'Expectant':[['expectant','black','unsurvivable'],['ميؤوس','اسود','منتظر']],'Understood':[['understood','roger','copy'],['مفهوم','تمام']],'Card done':[['card done','card complete','card'],['البطاقة جاهزة','بطاقة','البطاقه']],'No card':[['no card'],['لا بطاقة','بدون بطاقة']],'Treat now':[['treat now'],['عالج الان']],'Five':[['five','5'],['خمسة','خمسه','5']],'Four':[['four','4'],['اربعة','اربعه','4']],'One':[['one','1'],['واحد','1']],
 'Dressing':[['dressing','pressure dressing','bandage'],['ضماد','ضماد ضاغط','رباط']],'Masked':[['masked','mask','mask on'],['قنع','قناع','القناع']],'Decontaminated':[['decontaminated','decon','decontamination','clean'],['ازيل التلوث','تطهير','ازالة التلوث']],'Cooling':[['cooling','cool','cool him','ice'],['تبريد','برده','ثلج']],'Elevated':[['elevated','elevate','raised'],['رفعت','ارفع','مرفوعة']],
 'Herniation':[['herniation','blown pupil','hypertonic','saline','pupil'],['انفتاق','حدقة','محلول ملحي','مفرط التوتر']],'Restrict':[['restrict','restriction','collar','spinal'],['تقييد','قيد','طوق']],'Traction':[['traction','traction splint'],['جبيرة شد','شد']],'Fluids running':[['fluids running','fluids','fluid','running'],['السوائل جارية','سوائل','السوائل']],'Release now':[['release now','release','lift it'],['حرره الان','حرره','ارفع']],'Packed':[['packed','pack'],['حشي','حشو']],
 'Compromised':[['compromised','threatened','airway problem','problem'],['مهدد','مهدّد','خطر','مشكلة']],'Clear':[['clear','open','fine'],['سالك','مفتوح']],'Vomit':[['vomit','vomiting','sick'],['قيء','ترجيع','استفراغ']],'Cleared':[['cleared','clean','suctioned'],['نظف','نظفت','تنظف']],'Flail':[['flail','flail chest','paradoxical'],['سائب','صدر سائب']],'Second wound':[['second wound','exit wound','exit','back wound'],['جرح ثاني','جرح ثان','مخرج']],
 'Two fifty':[['two fifty','250','two hundred fifty'],['مئتان وخمسون','ميتين وخمسين','250']],'One twenty five':[['one twenty five','125','one hundred twenty five'],['مئه وخمسه وعشرون','125']],'Five hundred':[['five hundred','500'],['خمسمئه','خمسمية','500']],
 'Three hundred':[['three hundred','300'],['ثلاثمئه','ثلاثمية','300']],'One fifty':[['one fifty','150','one hundred fifty'],['مئه وخمسون','ميه وخمسين','150']],'Six hundred':[['six hundred','600'],['ستمئه','ستمية','600']],
 Dressed:[['dressed','dressing done'],['ضمدت','ضمدتها']],Splinted:[['splinted','splint'],['جبيره','جبرت']],Sent:[['sent','send','request sent'],['ارسل','ارسلت']],
 Reassessed:[['reassessed','all good','stable'],['اعيد التقييم','اعدت التقييم','مستقر']],Tension:[['tension','pneumothorax'],['استرواح']],'Oxygen on':[['oxygen on','oxygen'],['الاكسجين','اكسجين']],
 Continue:[['continue','go on'],['متابعه','كمل']],'Handed over':[['handed over','handover','hand over'],['سلم','سلمته']],Binder:[['binder','pelvic binder'],['حزام','حزام الحوض']],
 Shielded:[['shielded','shield','eye shield'],['واقي']],Patched:[['patched','patch'],['رقعه']],Restart:[['restart','start again'],['اعاده البدء','من جديد']],Card:[['card','read card'],['البطاقه','بطاقه']],Reassess:[['reassess','start again'],['اعاده','اعاده التقييم']],Debrief:[['debrief','score'],['مراجعه','النتيجه']]
};
const GLOBAL={affirm:[['affirm','affirmative','confirm','yes','a firm','correct','yeah'],['مؤكد','تاكيد','تمام','اكيد','نعم','ايوه','ايه','صح']],negative:[['negative','cancel','no','wrong'],['سلبي','الغاء','لا','غلط','كنسل']],again:[['say again','repeat','again'],['اعد','كرر','عيد']],quiet:[['quiet','silence'],['صمت','اسكت']]};
const NUMS=[['one','1','first','won','واحد','الاول'],['two','2','second','اثنين','اثنان','ثنين','الثاني'],['three','3','third','ثلاثه','الثالث'],['four','4','fourth','اربعه','الرابع']];
const MIC={
 no:['Speech recognition is not available in this browser. On iPhone use Safari; on Android use Chrome. You can still use taps.','التعرف على الكلام غير متاح في هذا المتصفح. على آيفون استخدم سفاري، وعلى أندرويد استخدم كروم. يمكنك الاستمرار باللمس.'],
 frame:['The microphone is blocked inside the Claude preview. Open the app from its own https link to talk to it.','الميكروفون محظور داخل معاينة Claude. افتح التطبيق من رابطه الخاص https لتتحدث إليه.'],
 insecure:['The microphone only works when the app is opened from an https:// link, not from a downloaded file.','لا يعمل الميكروفون إلا عند فتح التطبيق من رابط https://، وليس من ملف محمَّل.'],
 'not-allowed':['Microphone permission is blocked. Allow the microphone (and Speech Recognition on iPhone) for this site in the browser or phone settings, then tap the mic bar.','إذن الميكروفون محظور. اسمح بالميكروفون (والتعرف على الكلام في آيفون) لهذا الموقع من إعدادات المتصفح أو الهاتف، ثم اضغط شريط الميكروفون.'],
 'service-not-allowed':['Speech recognition was refused. On iPhone turn on dictation (Settings → General → Keyboard → Enable Dictation); if you opened the app from the home screen, try the same link in Safari.','رُفض التعرف على الكلام. في آيفون فعّل الإملاء (الإعدادات ← عام ← لوحة المفاتيح ← تمكين الإملاء)؛ وإن فتحت التطبيق من الشاشة الرئيسية فجرّب الرابط نفسه في سفاري.'],
 'audio-capture':['No microphone available, or another app is using it.','لا يوجد ميكروفون متاح، أو يستخدمه تطبيق آخر.'],
 network:['Voice recognition needs an internet connection on this phone. Use taps while offline.','يحتاج التعرف الصوتي إلى اتصال بالإنترنت في هذا الهاتف. استخدم اللمس دون اتصال.'],
 'language-not-supported':['This phone’s speech service does not support this language. Add it to the phone’s dictation languages, or switch language.','خدمة الكلام في هذا الهاتف لا تدعم هذه اللغة. أضفها إلى لغات الإملاء في الهاتف، أو بدّل اللغة.'],
 start:['Could not start the microphone. Tap the mic bar again.','تعذر تشغيل الميكروفون. اضغط شريط الميكروفون مجدداً.'],
 resume:['The phone stopped listening. Tap the mic bar to carry on.','توقف الهاتف عن الاستماع. اضغط شريط الميكروفون للمتابعة.'],
 noans:['No answer heard. Say the keyword or its number, or tap a button.','لم تُسمع إجابة. قل الكلمة المفتاحية أو رقمها، أو اضغط زراً.']};
const FATAL=['not-allowed','service-not-allowed','audio-capture','network','language-not-supported'];
function micBlock(){if(inFrame)return 'frame';if(!window.isSecureContext)return 'insecure';if(!SR)return 'no';return ''}
function micMsg(code){$('#heard').textContent=tr(MIC[code]||MIC.start)}
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function phrases(o){const b=[o.k[0],o.k[1]],a=ALT[o.k[0]];if(a)b.push(...a[0],...a[1]);if(o.alt)b.push(...o.alt);return [...new Set(b.map(nrm))].filter(Boolean)}
function cands(){
 const g=k=>({id:k,ps:[...GLOBAL[k][0],...GLOBAL[k][1]].map(nrm)});
 if(S.pend)return [g('affirm'),g('negative'),g('again'),{id:'affirm',whole:1,ps:NUMS[0].map(nrm)},{id:'negative',whole:1,ps:NUMS[1].map(nrm)}];
 const n=N[S.node];
 return n.o.map(o=>({id:'o',o,ps:phrases(o)})).concat(S.free&&S.node==='free'?[]:n.o.slice(0,4).map((o,i)=>({id:'o',o,whole:1,ps:NUMS[i].map(nrm)})),[g('again'),g('quiet')]);
}
function matchText(raw,cs,fuzzy){
 const t=nrm(raw);if(!t)return null;const words=t.split(' '),tt=' '+t+' ';let best=null;
 for(const c of cs)for(const p of c.ps){
  if(!p)continue;
  if(c.whole){if(t===p&&(!best||best.kind!=='exact'))best={c,kind:'exact',score:1,len:p.length};continue}
  const ar=/[؀-ۿ]/.test(p);
  const exact=ar&&p.length>2?t.includes(p):tt.includes(' '+p+' ');
  if(exact){if(!best||best.kind!=='exact'||p.length>best.len)best={c,kind:'exact',score:1,len:p.length};continue}
  if(!fuzzy||(best&&best.kind==='exact')||p.length<4)continue;
  const pw=p.split(' ').length;
  for(let i=0;i+pw<=words.length;i++){const w=words.slice(i,i+pw).join(' '),s=1-lev(w,p)/Math.max(w.length,p.length);if(s>=.72&&(!best||s>best.score))best={c,kind:'fuzzy',score:s,len:p.length}}
 }
 return best;
}
function handleHeard(raw,m){
 if(S)S.heard={raw,at:Date.now()};
 if(TEAM.role==='host'&&/\b(copy|roger|copied)\b|تم|مفهوم/i.test(raw)&&teamAck()){renderTeamBar();return}
 if(TEAM.role==='partner'&&!partnerTurn()){$('#heard').textContent=tr(K('Not your task — the lead medic is working.','ليست مهمتك — القائد يعمل.'));return}
 if(!S.run&&TEAM.role!=='partner')start(true);
 clearTimeout(repT);reps=0;
 $('#heard').textContent=tr(UI.heard)+' "'+raw+'"'+(m?'':' — '+tr(UI.notMatched));
 if(!m){if(Date.now()-lastSay>6000){lastSay=Date.now();S.asr.again++;log('MEDIC','"'+raw+'"');log('VA',K('Say again.','أعِد.'));beep(330,.16);speak(K('Say again.','أعِد.'),1)}else armReprompt();return}
 log('MEDIC','"'+raw+'"');
 const id=m.c.id;
 if(id==='affirm'){beep(990,.07);return answer(true)}
 if(id==='negative'){beep(440,.1);return answer(false)}
 if(id==='again'){const n=N[S.node];speak(S.pend?J(S.pend.t,K('Affirm or negative?','مؤكد أم سلبي؟')):PS(n),1);return}
 if(id==='quiet'){quietUntil=Date.now()+120000;log('VA',UI.quiet);return}
 const o=m.c.o;
 if(m.kind==='fuzzy'||o.crit){beep(660,.08);return askConfirm(o,false)}
 beep(990,.07);commit(o);
}
window.onHeard=alts=>{const a=alts.map(x=>x.t);if(STR.radio){const t=a.join(' ').toLowerCase();if(/wait|out\b|انتظر|انتهى/.test(t)){radioAnswer('wait');return}if(/five|minutes|خمس|دقائق/.test(t)){radioAnswer('five');return}}let m=null,raw=a[0];for(const t of a){m=matchText(t,cands(),true);if(m){raw=t;break}}handleHeard(raw,m)};
function armReprompt(){
 clearTimeout(repT);
 if(inMode()!=='hands'||!conv||!S.run)return;
 const n=N[S.node];if(n.hold||S.node==='end')return;
 if(repNode!==S.node+(S.pend?'*':'')){repNode=S.node+(S.pend?'*':'');reps=0}
 repT=setTimeout(()=>{if(speaking)return armReprompt();if(reps>=2){micMsg('noans');return}reps++;speak(S.pend?J(S.pend.t,K('Affirm or negative?','مؤكد أم سلبي؟')):PS(n),0)},(n.sec==='CUF'?30:15)*1000);
}
function startRec(){
 const b=micBlock();if(b){micMsg(b);micUI();return}
 if(listening||inMode()==='tap')return;
 lastErr='';const my=++sess;
 try{
  rec=new SR();rec.lang=LANG==='ar'?AR_LANGS[arIdx()]:'en-US';rec.interimResults=true;rec.maxAlternatives=5;rec.continuous=inMode()==='hands'&&!IOSDEV;
  gotStart=false;rec.onstart=()=>{gotStart=true;clearTimeout(wdT);listening=true;micUI()};
  rec.onresult=e=>{
   const now=Date.now();
   for(let i=e.resultIndex;i<e.results.length;i++){
    const key=my+':'+i,r=e.results[i];
    const full=[...r].map(a=>a.transcript||'');if(!full[0])continue;
    const pv=seen.get(key);const off=pv&&full[0].length>=pv.len&&full[0].startsWith(pv.txt)?pv.len:0;
    const mark=()=>seen.set(key,{len:full[0].length,txt:full[0]});
    if(speaking||now<ignoreUntil){mark();continue}
    const alts=full.map(a=>a.length>off?a.slice(off):'').map(a=>a.trim()).filter(Boolean);if(!alts.length)continue;
    {const q=nrm(alts[0]);if(q.split(' ').length>1&&now-spokeAt<3000&&(lastSpoken+' '+casEcho).includes(q)){if(r.isFinal)mark();continue}}
    $('#heard').textContent=tr(UI.heard)+' "'+alts[0]+(r.isFinal?'"':'…"');
    let m=null,raw=alts[0];
    for(const t of alts){const x=matchText(t,cands(),r.isFinal);if(x&&(x.kind==='exact'||r.isFinal)){m=x;raw=t;break}}
    if(m){mark();handleHeard(raw,m);continue}
    if(r.isFinal){mark();handleHeard(alts[0],null)}
   }
  };
  rec.onerror=e=>{lastErr=e.error;if(e.error==='no-speech'||e.error==='aborted')return;if(e.error==='language-not-supported'&&LANG==='ar'&&arIdx()<AR_LANGS.length-1){try{localStorage.setItem('march-arlang',arIdx()+1)}catch(err){}lastErr='retry';return}micMsg(e.error);if(FATAL.includes(e.error))conv=false};
  rec.onend=()=>{if(my!==sess)return;listening=false;micUI();if(inMode()==='hands'&&conv&&!gotStart){needTap();return}if(IOSDEV&&inMode()==='hands'&&conv&&!speaking&&!FATAL.includes(lastErr)){setTimeout(()=>{if(conv&&!listening&&!speaking)startRec()},150);return}if(((inMode()==='hands'&&conv)||lastErr==='retry')&&!FATAL.includes(lastErr))setTimeout(()=>{if(conv&&!listening){try{startRec()}catch(err){}}},250)};
  rec.start();listening=true;clearTimeout(wdT);wdT=setTimeout(()=>{if(my===sess&&!gotStart){listening=false;needTap()}},2500);
 }catch(e){listening=false;if(inMode()==='hands'&&conv){micMsg('resume')}else micMsg('start')}
 micUI();
}
function needTap(){micMsg('resume');$('#mic').classList.add('on');beep(520,.12);beep(520,.12);micUI()}
function stopRec(){clearTimeout(wdT);sess++;try{if(rec)rec.abort()}catch(e){}listening=false}
function micUI(){
 const m=inMode(),b=$('#mic');
 $('#micTip').textContent=m==='tap'?'':tr(K('Tip: wait for the beep, then say one keyword or the option number. Hold the phone about a hand-width from your mouth.','نصيحة: انتظر النغمة، ثم قل كلمة مفتاحية واحدة أو رقم الخيار. أمسك الهاتف على بعد كفّ من فمك.'));
 if(m==='tap'){b.hidden=true;return}
 b.hidden=false;const blk=micBlock();b.classList.toggle('on',!blk&&(m==='hands'?conv:listening));
 let t;
 if(blk)t=K('Microphone unavailable here — see the note below','الميكروفون غير متاح هنا — انظر الملاحظة أدناه');
 else if(m==='hands')t=!conv?K('Tap to start the conversation','اضغط لبدء المحادثة'):speaking?K('Speaking… then your turn','يتحدث… ثم دورك'):listening?K('Listening — just say your answer (tap to stop)','يستمع — قل إجابتك فقط (اضغط للإيقاف)'):K('Reconnecting the microphone…','إعادة توصيل الميكروفون…');
 else t=listening?UI.micOn:speaking?K('Tap to interrupt and talk','اضغط للمقاطعة والتحدث'):UI.micTap;
 $('#micTxt').textContent=tr(t);
 if(blk&&!$('#heard').textContent)micMsg(blk);
}
$('#mic').addEventListener('click',()=>{
 const blk=micBlock();if(blk){micMsg(blk);return}
 beep(1,.01,.001);
 if(inMode()==='hands'){
  if(conv&&listening&&gotStart){conv=false;stopRec();clearTimeout(repT);micUI();return}
  if(conv&&!speaking){$('#heard').textContent='';stopRec();startRec();return}
  conv=true;$('#heard').textContent='';startRec();
  if(!S.run)start();else{const n=N[S.node];speak(S.pend?J(S.pend.t,K('Affirm or negative?','مؤكد أم سلبي؟')):PS(n),1)}
  return;
 }
 if(listening){stopRec();micUI();return}
 if(!S.run)start(true);
 if(speaking){try{speechSynthesis.cancel()}catch(e){}clearTimeout(spkT);speaking=false}
 startRec();
});
$('#inmode').addEventListener('change',()=>{conv=false;stopRec();clearTimeout(repT);$('#heard').textContent='';try{localStorage.setItem('march-in2',inMode())}catch(e){}if(inMode()!=='tap'){const b=micBlock();if(b)micMsg(b)}micUI();render()});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&inMode()!=='tap'&&!e.target.matches('input,select,textarea,button')){e.preventDefault();$('#mic').click()}});
try{const v=localStorage.getItem('march-in2');$('#inmode').value=v||(micBlock()?'tap':'hands')}catch(e){$('#inmode').value=micBlock()?'tap':'hands'}
window.marchHear=(t,c)=>onHeard([{t,c:c==null?.95:c}]);
