// ---------- phone self-test ----------
const PC={};
const PCI=[
 ['https',K('Secure page and installed app','صفحة آمنة وتطبيق مثبت')],
 ['mic',K('Microphone and speech recognition','الميكروفون والتعرف على الكلام')],
 ['tts',K('Spoken prompts (English and Arabic voices)','التوجيهات المنطوقة (أصوات إنجليزية وعربية)')],
 ['gl',K('3D casualty (WebGL)','المصاب ثلاثي الأبعاد (WebGL)')],
 ['store',K('Saving progress and results','حفظ التقدم والنتائج')],
 ['offline',K('Works offline','يعمل دون اتصال')],
 ['wake',K('Screen stays on','بقاء الشاشة مضاءة')],
 ['relay',K('Instructor link relay','وسيط رابط المدرب')]];
const pcSet=(k,s,d)=>{if(k==='mic'&&PC._ml){PC['mic_'+PC._ml]={s,d};const r=['en','ar'].map(l=>PC['mic_'+l]).filter(Boolean),rank={bad:3,warn:2,run:1,ok:0};if(s!=='run'&&r.length){const worst=r.reduce((a,x)=>rank[x.s]>rank[a.s]?x:a,r[0]);PC.mic={s:r.length<2&&worst.s==='ok'?'warn':worst.s,d:[['en','English'],['ar','Arabic']].map(([l,n])=>PC['mic_'+l]?`${n}: ${tr0(PC['mic_'+l].d,0)}`:`${n}: not tested yet`).join(' · ')};return renderPchk()}}PC[k]={s,d};renderPchk()};
function renderPchk(){const el=$('#pchk');if(!el)return;const ic={ok:'✓',warn:'!',bad:'✗',run:'…'},col={ok:'var(--ok)',warn:'var(--amb)',bad:'var(--red)',run:'var(--mut)'};
 const n=PCI.filter(([k])=>PC[k]&&PC[k].s==='ok').length;
 el.innerHTML=`<div class="top"><h2>${tr(K('Phone check','فحص الهاتف'))} <button class="btn" data-x="close">${tr(K('Close','إغلاق'))}</button></h2>
 <div style="flex:1 1 100%;display:flex;gap:8px;flex-wrap:wrap"><button class="btn go" data-x="run">${tr(K('Run all checks','شغّل كل الفحوص'))}</button><button class="btn" data-x="copy">${tr(K('Copy report','انسخ التقرير'))}</button></div>
 <div style="flex:1 1 100%;font-size:14px;color:var(--mut)">${tr([`${n} of ${PCI.length} passed.`,`نجح ${n} من ${PCI.length}.`])}</div></div>
 <ul style="list-style:none;padding:0;margin:12px 0">${PCI.map(([k,l])=>{const r=PC[k];return `<li style="border:1px solid var(--line);border-radius:12px;background:var(--pan);padding:10px 12px;margin-bottom:8px;display:flex;gap:10px;align-items:flex-start"><b style="font:700 20px var(--cond);color:${r?col[r.s]:'var(--mut)'};min-width:1.2em">${r?ic[r.s]:'–'}</b><div style="flex:1"><b>${tr(l)}</b><div style="font-size:14px;color:var(--mut)">${r?esc(tr(r.d)):''}</div>
  ${k==='mic'?`<div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn" data-x="micEn">${tr(K('Test: say “tourniquet”','اختبار: قل “tourniquet”'))}</button><button class="btn" data-x="micAr">${tr(K('Test: say “نزيف”','اختبار: قل “نزيف”'))}</button></div>`:''}
  ${k==='tts'?`<div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn" data-x="ttsEn">${tr(K('Play English','تشغيل الإنجليزية'))}</button><button class="btn" data-x="ttsAr">${tr(K('Play Arabic','تشغيل العربية'))}</button></div>`:''}</div></li>`}).join('')}</ul>
 <p style="font-size:13px;color:var(--mut)">${tr(K('Run this on each phone before a training session, with the volume up and in the room you will train in.','شغّل هذا الفحص على كل هاتف قبل جلسة التدريب، مع رفع الصوت وفي الغرفة التي ستتدرب فيها.'))}</p>`}
function pcMic(lang){PC._ml=lang;const SRc=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SRc)return pcSet('mic','bad',K('This browser has no speech recognition. On iPhone use Safari; on Android use Chrome. Tap mode still works.','لا يدعم هذا المتصفح التعرف على الكلام. على iPhone استخدم Safari، وعلى Android استخدم Chrome. وضع اللمس يعمل.'));
 const b=micBlock&&micBlock();if(b)return pcSet('mic','bad',MIC[b]);
 conv=false;try{stopRec()}catch(e){}try{speechSynthesis.cancel()}catch(e){}
 let r,got='';try{r=new SRc();r.lang=lang==='ar'?AR_LANGS[arIdx()]:'en-US';r.interimResults=true;r.continuous=false}catch(e){return pcSet('mic','bad',[`Could not start: ${e.message}`,`تعذّر البدء: ${e.message}`])}
 pcSet('mic','run',lang==='ar'?K('Listening in Arabic… say “نزيف”.','يستمع بالعربية… قل “نزيف”.'):K('Listening in English… say “tourniquet”.','يستمع بالإنجليزية… قل “tourniquet”.'));
 r.onresult=e=>{got=[...e.results].map(x=>x[0].transcript).join(' ')};
 r.onerror=e=>pcSet('mic','bad',e.error==='not-allowed'||e.error==='service-not-allowed'?K('Microphone permission was refused. Allow it in the phone settings for this browser or app, then try again.','رُفض إذن الميكروفون. اسمح به في إعدادات الهاتف لهذا المتصفح أو التطبيق ثم أعد المحاولة.'):e.error==='language-not-supported'?K('This phone cannot recognise that language. Add it under the phone’s keyboard or dictation languages.','لا يستطيع هذا الهاتف التعرف على هذه اللغة. أضفها ضمن لغات لوحة المفاتيح أو الإملاء في الهاتف.'):[`Error: ${e.error}`,`خطأ: ${e.error}`]);
 r.onend=()=>{if(PC.mic&&PC.mic.s!=='run')return;const want=lang==='ar'?/نزيف|نزف/:/tourniquet|tour?n/i;pcSet('mic',got?(want.test(got)?'ok':'warn'):'bad',got?[`Heard: “${got}”${want.test(got)?'':' — recognised speech, but not the test word. Speak closer and clearly.'}`,`سُمع: “${got}”${want.test(got)?'':' — تعرّف على الكلام لكن ليس كلمة الاختبار. تكلم بوضوح وأقرب.'}`]:K('Nothing was heard. Check the microphone is not covered and the room is not too loud.','لم يُسمع شيء. تأكد أن الميكروفون غير مغطى وأن الغرفة ليست صاخبة جداً.'))};
 try{r.start()}catch(e){pcSet('mic','bad',[`Could not start: ${e.message}`,`تعذّر البدء: ${e.message}`])}setTimeout(()=>{try{r.stop()}catch(e){}},7000)}
function pcTTS(play){const ss=window.speechSynthesis;if(!ss)return pcSet('tts','bad',K('No speech output in this browser. Prompts will be on screen only.','لا يوجد نطق في هذا المتصفح. ستظهر التوجيهات على الشاشة فقط.'));
 const vs=ss.getVoices(),en=vs.filter(v=>/^en/i.test(v.lang)).length,ar=vs.filter(v=>/^ar/i.test(v.lang)).length;
 if(play){try{ss.cancel();const u=new SpeechSynthesisUtterance(play==='ar'?'ضع عاصبة عالية ومشدودة.':'Tourniquet, high and tight.');u.lang=play==='ar'?'ar-SA':'en-US';const v=vs.find(x=>new RegExp('^'+play,'i').test(x.lang));if(v)u.voice=v;ss.speak(u)}catch(e){}}
 pcSet('tts',en&&ar?'ok':en||ar?'warn':vs.length?'warn':'run',vs.length?[`${en} English and ${ar} Arabic voices.${ar?'':' No Arabic voice: add one in the phone’s speech or accessibility settings (iPhone: Settings › Accessibility › Spoken Content › Voices › Arabic).'}`,`${en} أصوات إنجليزية و${ar} أصوات عربية.${ar?'':' لا يوجد صوت عربي: أضفه من إعدادات النطق أو تسهيلات الاستخدام في الهاتف.'}`]:K('Loading voices… tap Run again in a moment.','جارٍ تحميل الأصوات… اضغط تشغيل مجدداً بعد لحظة.'))}
function pcRelay(){const c='pc'+newCode(),t0=performance.now();let done=0;pcSet('relay','run',K('Sending a test message…','إرسال رسالة اختبار…'));
 let es;try{es=relaySub(`march-sim-${c}-x`,m=>{if(m.ping&&!done){done=1;es.close();pcSet('relay','ok',[`Round trip ${Math.round(performance.now()-t0)} ms through ${RELAY()}.`,`ذهاب وإياب ${Math.round(performance.now()-t0)} ملث عبر ${RELAY()}.`])}})}catch(e){return pcSet('relay','bad',K('Could not connect to the relay.','تعذّر الاتصال بالوسيط.'))}
 es.onopen=()=>relayPub(`march-sim-${c}-x`,{ping:1});setTimeout(()=>{if(!done){try{es.close()}catch(e){}pcSet('relay','bad',[`No reply from ${RELAY()} within 8 s. The instructor link needs internet; some military or hospital networks block it.`,`لا رد من ${RELAY()} خلال 8 ثوانٍ. يحتاج رابط المدرب إلى الإنترنت؛ وقد تحجبه بعض الشبكات العسكرية أو شبكات المستشفيات.`])}},8000)}
async function runPchk(){
 const sa=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 pcSet('https',window.isSecureContext?(sa?'ok':'warn'):'bad',!window.isSecureContext?K('Not a secure (https) page: the microphone will not work. Open the GitHub Pages link.','الصفحة غير آمنة (https): لن يعمل الميكروفون. افتح رابط GitHub Pages.'):sa?K('Running as an installed app.','يعمل كتطبيق مثبت.'):K('Secure, but running in the browser. Add it to the home screen for full-screen use and fewer microphone prompts.','آمن، لكنه يعمل في المتصفح. أضفه إلى الشاشة الرئيسية للاستخدام بملء الشاشة وطلبات ميكروفون أقل.'));
 const SRc=window.SpeechRecognition||window.webkitSpeechRecognition;if(!PC.mic){PC._ml=null;pcSet('mic',SRc?'warn':'bad',SRc?K('Recognition is available but not yet tested: tap “Test: say tourniquet”, allow the microphone, and say the word. Then do the Arabic test.','التعرف متاح لكنه لم يُختبر بعد: اضغط “اختبار: قل tourniquet”، واسمح بالميكروفون، وقل الكلمة. ثم أجرِ الاختبار العربي.'):K('This browser has no speech recognition. On iPhone use Safari; on Android use Chrome. Tap mode still works.','لا يدعم هذا المتصفح التعرف على الكلام. على iPhone استخدم Safari، وعلى Android استخدم Chrome. وضع اللمس يعمل.'))}
 pcTTS(0);setTimeout(()=>pcTTS(0),1200);
 let gl=null;try{gl=document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl')}catch(e){}pcSet('gl',gl?'ok':'bad',gl?K('3D graphics available.','الرسوم ثلاثية الأبعاد متاحة.'):K('No WebGL: turn off "3D casualty" and use the text view.','لا يوجد WebGL: أوقف "المصاب ثلاثي الأبعاد" واستخدم العرض النصي.'));
 let st=0;try{localStorage.setItem('march-pc','1');st=localStorage.getItem('march-pc')==='1';localStorage.removeItem('march-pc')}catch(e){}
 let pers=false;try{pers=navigator.storage&&navigator.storage.persist?await navigator.storage.persist():false}catch(e){}
 pcSet('store',st?(pers?'ok':'warn'):'bad',st?[`Saving works. ${RES.length} results stored.${pers?'':' The browser may clear them if the phone runs short of space — export the CSV after each session.'}`,`الحفظ يعمل. ${RES.length} نتيجة محفوظة.${pers?'':' قد يمسحها المتصفح إذا امتلأت ذاكرة الهاتف — صدّر CSV بعد كل جلسة.'}`]:K('Cannot save (private browsing?). Progress and results will be lost.','لا يمكن الحفظ (تصفح خاص؟). سيضيع التقدم والنتائج.'));
 let off=false;try{off=!!(navigator.serviceWorker&&navigator.serviceWorker.controller)&&(await caches.keys()).some(k=>/^march-/.test(k))}catch(e){}
 pcSet('offline',off?'ok':'warn',off?K('Cached: the simulator works without signal (the instructor link does not).','محفوظ: يعمل المحاكي دون إشارة (ما عدا رابط المدرب).'):K('Not cached yet. Open the app once with internet, then reload.','غير محفوظ بعد. افتح التطبيق مرة مع الإنترنت ثم أعد التحميل.'));
 pcSet('wake','wakeLock' in navigator?'ok':'warn','wakeLock' in navigator?K('Supported.','مدعوم.'):K('Not supported: set auto-lock to "never" during training.','غير مدعوم: اضبط القفل التلقائي على "أبداً" أثناء التدريب.'));
 pcRelay()}
function pchkWire(){$('#pchkBtn').addEventListener('click',()=>{renderPchk();$('#pchk').hidden=false;document.body.style.overflow='hidden';runPchk()});
 $('#pchk').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset.x;
  if(x==='close')return closePk('#pchk');if(x==='run')return runPchk();if(x==='micEn')return pcMic('en');if(x==='micAr')return pcMic('ar');if(x==='ttsEn')return pcTTS('en');if(x==='ttsAr')return pcTTS('ar');
  if(x==='copy'){const t=PCI.map(([k,l])=>`${PC[k]?PC[k].s.toUpperCase():'-'}  ${l[0]}: ${PC[k]?tr0(PC[k].d,0):''}`).join('\n')+'\n'+navigator.userAgent;try{navigator.clipboard.writeText(t);b.textContent=tr(K('Copied','نُسخ'))}catch(err){}}})}
const tr0=(x,i)=>Array.isArray(x)?x[i]:x;


