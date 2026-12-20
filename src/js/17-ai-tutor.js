// ---------- Tutorial: AI tutor (needs a connection; server holds the API key) ----------
const TUTOR_DEFAULT='https://march-tutor.netlify.app/api/tutor';
const AI={msgs:[],busy:false,err:''};
try{AI.msgs=JSON.parse(sessionStorage.getItem('march-ai')||'[]')}catch(e){}
const aiURL=()=>{try{return localStorage.getItem('march-tutor-url')||TUTOR_DEFAULT}catch(e){return TUTOR_DEFAULT}};
const aiCode=()=>{try{return localStorage.getItem('march-tutor-code')||''}catch(e){return ''}};
const AIQ=[K('When can a tourniquet be converted?','متى يمكن تحويل العاصبة؟'),K('What are the signs of tension pneumothorax?','ما علامات الاسترواح الصدري الضاغط؟'),K('Why does hypothermia matter in a bleeding casualty?','لماذا تهم البرودة لدى المصاب النازف؟'),K('What can a Combat Lifesaver do that Tier 1 cannot?','ماذا يستطيع المنقذ القتالي أن يفعل ولا يستطيعه المستوى 1؟')];
function aiHTML(){const off=!navigator.onLine;
 return `<p class="sgn">${tr(K('Ask anything about TCCC. Answers come from Claude, an AI model, guided by the CoTCCC guidelines. For training only: they can be wrong, and are not for real casualties. Follow your medic, your curriculum and local protocol.','اسأل أي شيء عن الرعاية التكتيكية. الإجابات من Claude، وهو نموذج ذكاء اصطناعي، مسترشداً بإرشادات CoTCCC. للتدريب فقط: قد تكون خاطئة، وليست لمصابين حقيقيين. اتبع المسعف ومنهجك وبروتوكولك المحلي.'))}</p>
 ${off?`<p class="lfb bad"><b>${tr(K('No connection.','لا يوجد اتصال.'))}</b> ${tr(K('The tutor needs the internet; the lesson works offline.','المعلّم يحتاج الإنترنت؛ أما الدرس فيعمل دون اتصال.'))}</p>`:''}
 <div class="chat" id="aiChat">${AI.msgs.length?AI.msgs.map(m=>`<div class="msg ${m.role==='user'?'u':'a'}" dir="auto">${esc(m.content)}</div>`).join(''):`<div class="msg a">${tr(K('Hello. I am your TCCC tutor. Ask me about MARCH-PAWS, the three phases, the tiers, or anything from a case you just ran.','مرحباً. أنا معلّمك في الرعاية التكتيكية. اسألني عن MARCH-PAWS، أو المراحل الثلاث، أو المستويات، أو أي شيء من حالة تدربت عليها للتو.'))}</div>`}${AI.busy?`<div class="msg a thinking" role="status">${tr(K('Thinking','يفكّر'))}<span class="dots"><i>.</i><i>.</i><i>.</i></span> <small>${tr(K('(up to 45 s)','(حتى 45 ثانية)'))}</small></div>`:''}</div>
 ${AI.msgs.length?'':`<div class="chips">${AIQ.map((q,i)=>`<button class="btn" data-aiq="${i}">${esc(tr(q))}</button>`).join('')}</div>`}
 ${AI.err?`<p class="lfb bad">${esc(AI.err)}</p>`:''}
 <div id="aiCodeBox" ${AI.needCode?'':'hidden'}><p>${tr(K('Enter the class code from your instructor.','أدخل رمز الصف من مدربك.'))}</p><div class="ask"><input id="aiCodeIn" class="pin" style="width:12ch" autocomplete="off"><button class="btn" data-ai="code">${tr(K('Save','احفظ'))}</button></div></div>
 <div class="ask"><textarea id="aiIn" dir="auto" maxlength="800" placeholder="${tr(K('Type your question…','اكتب سؤالك…'))}"></textarea><button class="btn go" data-ai="send" ${AI.busy||off?'disabled':''}>${tr(K('Send','أرسل'))}</button></div>
 ${AI.msgs.length?`<button class="btn" data-ai="clear" style="margin-top:8px">${tr(K('New conversation','محادثة جديدة'))}</button>`:''}`}
function aiRender(){if($('#tutP').hidden||$('#tutP').dataset.tab!=='ai')return;const keep=$('#aiIn')?$('#aiIn').value:'';renderTut();if($('#aiIn'))$('#aiIn').value=keep;const c=$('#aiChat');if(c)c.scrollTop=c.scrollHeight}
async function aiSend(text){text=(text||'').trim();if(!text||AI.busy)return;AI.err='';AI.msgs.push({role:'user',content:text.slice(0,800)});AI.busy=true;if($('#aiIn'))$('#aiIn').value='';aiRender();
 const ctrl=new AbortController(),to=setTimeout(()=>ctrl.abort(),45000);
 try{const r=await fetch(aiURL(),{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({messages:AI.msgs.slice(-12),lang:LANG,code:aiCode(),join:(CL.get()||{}).join||undefined,tier:tier()})});
  const j=await r.json().catch(()=>({}));
  if(r.status===401){AI.needCode=true;AI.msgs.pop();AI.err=tr(aiCode()?K('That code was not accepted. Check it matches TUTOR_CODE on Netlify, or ask your instructor.','لم يُقبل هذا الرمز. تأكد أنه يطابق TUTOR_CODE في Netlify، أو اسأل مدربك.'):K('This tutor needs a class code.','يحتاج هذا المعلّم رمز الصف.'))}
  else if(r.status===429){AI.msgs.pop();AI.err=tr(K('Too many questions in a short time. Wait a minute and try again.','أسئلة كثيرة في وقت قصير. انتظر دقيقة ثم حاول مجدداً.'))}
  else if(!r.ok||!j.text){AI.msgs.pop();const st=r.status,why=j.error||'';
   AI.err=tr(st===503&&why==='not configured'?K('The tutor server is not set up yet: ANTHROPIC_API_KEY is missing on Netlify.','خادم المعلّم غير مُعدّ بعد: مفتاح ANTHROPIC_API_KEY غير موجود في Netlify.'):
    st===404?K('The tutor server was not found. Check that the latest Netlify deploy is published (base directory tutor-server).','لم يُعثر على خادم المعلّم. تحقق من نشر آخر نسخة في Netlify (المجلد الأساسي tutor-server).'):
    st===403?K('The tutor server refused this app address.','رفض خادم المعلّم عنوان هذا التطبيق.'):
    st===502?K('The tutor server could not reach Claude. Check ANTHROPIC_API_KEY and the Anthropic account credit.','لم يتمكن خادم المعلّم من الوصول إلى Claude. تحقق من ANTHROPIC_API_KEY ورصيد حساب Anthropic.'):
    K('The tutor could not answer just now. Try again.','لم يستطع المعلّم الإجابة الآن. حاول مجدداً.'))+(st?` (${st}${why?' '+why:''})`:'')}
  else AI.msgs.push({role:'assistant',content:j.text})}
 catch(e){AI.msgs.pop();AI.err=tr(!navigator.onLine?K('No connection.','لا يوجد اتصال.'):e&&e.name==='AbortError'?K('No answer after 45 seconds. The tutor server may be starting up or overloaded; try again.','لا إجابة بعد 45 ثانية. قد يكون خادم المعلّم قيد التشغيل أو مشغولاً؛ حاول مجدداً.'):K('The tutor server could not be reached. Check that the Netlify site is published, and your connection.','تعذّر الوصول إلى خادم المعلّم. تحقق من نشر موقع Netlify ومن اتصالك.'))}
 clearTimeout(to);AI.busy=false;try{sessionStorage.setItem('march-ai',JSON.stringify(AI.msgs.slice(-30)))}catch(e){}aiRender();if(AI.err&&!AI.needCode&&$('#aiIn'))$('#aiIn').value=text}
function aiWire(){const body=$('#tutBody');if(body.dataset.ai)return;body.dataset.ai=1;
 body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.aiq!=null)return aiSend(tr(AIQ[+b.dataset.aiq]));const a=b.dataset.ai;
  if(a==='send')return aiSend($('#aiIn').value);if(a==='clear'){AI.msgs=[];AI.err='';try{sessionStorage.removeItem('march-ai')}catch(x){}return aiRender()}
  if(a==='code'){try{localStorage.setItem('march-tutor-code',$('#aiCodeIn').value.trim())}catch(x){}AI.needCode=false;AI.err='';const last=null;aiRender()}});
 body.addEventListener('keydown',e=>{if(e.target.id==='aiIn'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();aiSend(e.target.value)}})}
window.addEventListener('online',()=>aiRender());window.addEventListener('offline',()=>aiRender());

function debriefMsg(){const r=S.score;if(!r)return null;const ar=LANG==='ar',L=x=>x?(ar?x[1]:x[0]):'',lost=r.it.filter(x=>x.got<x.max).sort((a,b)=>(b.max-b.got)-(a.max-a.got)).slice(0,8),
 errs=[...new Set(S.errs.filter(x=>!['JUNC_DONE','SEAL_CHECK'].includes(x.id)).map(x=>x.id))].slice(0,8);
 let m=ar?`راجع تمريني. الحالة: ${L(S.sc.name)}. المستوى: ${L(tierName(S.tierAt||tier()))}. الدرجة ${r.total}/100.`:`Debrief my run. Case: ${L(S.sc.name)}. Tier: ${L(tierName(S.tierAt||tier()))}. Score ${r.total}/100.`;
 if(r.dead)m+=ar?` توفي المصاب: ${L(CAUSE[r.dead.cause])}`:` The casualty died: ${L(CAUSE[r.dead.cause])}`;
 if(lost.length){m+=ar?'\nالنقاط المفقودة:':'\nPoints lost:';for(const x of lost)m+=`\n- ${L(x.label)} (${x.got}/${x.max})${x.note?': '+L(x.note):''}`}
 if(errs.length){m+=ar?'\nالأخطاء المسجلة:':'\nErrors flagged:';for(const id of errs)m+=`\n- ${L(SHORT[id]||(RULES[id]&&RULES[id].say)||[id,id])}`}
 m+=ar?(lost.length||errs.length?'\nلكل نقطة، اشرح باختصار ما تتوقعه إرشادات TCCC ولماذا، واختم بالأمر الأهم الذي أصلحه أولاً.':'\nحصلت على الدرجة الكاملة. ما الذي أراجعه لأتقن هذه الحالة أكثر، وما الذي يجعلها أصعب؟'):(lost.length||errs.length?'\nFor each point, explain briefly what TCCC expects and why, then end with the one thing I should fix first.':'\nI scored full marks. What should I review to master this case, and what would make it harder?');
 return m.slice(0,1450)}
function askWhy(){const m=debriefMsg();if(!m)return;AI.msgs=[];try{sessionStorage.removeItem('march-ai')}catch(e){}$('#tutP').dataset.tab='ai';renderTut();$('#tutP').hidden=false;document.body.style.overflow='hidden';AI.err='';aiSend(m)}
