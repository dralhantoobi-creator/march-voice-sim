// ---------- Class: send results to the instructor dashboard ----------
const RES_URL=()=>aiURL().replace(/\/api\/tutor$/,'/api/results'),MAN_URL=()=>aiURL().replace(/\/api\/tutor$/,'/api/manage');
const CONSENT='c1';
const rndTok=()=>{const a=new Uint8Array(18);crypto.getRandomValues(a);return btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const dLong=t=>t?new Date(t).toLocaleDateString(LANG==='ar'?'ar-AE':'en-GB',{day:'numeric',month:'short',year:'numeric'}):'—';
const tName=n=>n==='Administrator'?tr(K('Administrator','المسؤول')):n;
const joinFmt=c=>{c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return c.length===8?c.slice(0,4)+'-'+c.slice(4):c};
const CL={get:()=>{try{return JSON.parse(localStorage.getItem('march-class')||'null')}catch(e){return null}},set:v=>{try{v?localStorage.setItem('march-class',JSON.stringify(v)):localStorage.removeItem('march-class')}catch(e){}},
 out:()=>{try{return JSON.parse(localStorage.getItem('march-outbox')||'[]')}catch(e){return []}},setOut:v=>{try{localStorage.setItem('march-outbox',JSON.stringify(v.slice(-500)))}catch(e){}},st:'',busy:false,pend:null,msg:null,arm:0};
const devId=()=>{try{let d=localStorage.getItem('march-dev');if(!d){d=Math.random().toString(36).slice(2,10);localStorage.setItem('march-dev',d)}return d}catch(e){return 'nodev'}};
function runEntry(r){const ph={};for(const [k,m] of PH)ph[k]=m?Math.round(r.ph[k]/m*1000)/1000:null;const t0=S.sc.t0;
 return {type:'run',id:String(S.id),dev:devId(),t:Date.now(),app:APP_VERSION,cv:GL.reviewed,who:who(),k:S.k,name:S.sc.name[0],score:r.total,dead:!!(S.ph&&S.ph.dead),cause:S.ph&&S.ph.dead?S.ph.dead.cause:'',tier:S.tierAt||tier(),lang:LANG,input:($('#inmode')||{}).value||'',sim:Math.round(S.t-t0),seed:S.seed||null,assess:!!(AS&&AS.on),guide:S.free||'guided',nudges:S.nudges||0,
  ph,errs:[...new Set(S.errs.map(e=>e.id))].slice(0,20),tqT:S.first&&S.first.allTq!=null?Math.round(S.first.allTq-t0):(S.first&&S.first.tq!=null?Math.round(S.first.tq-t0):null),txaT:S.txa!=null?Math.round(S.txa-t0):null}}
function clQueue(e){if(!CL.get())return;const o=CL.out().filter(x=>!(x.id===e.id&&x.type===e.type));o.push(e);CL.setOut(o);clFlush()}
async function clFlush(){const c=CL.get(),o=CL.out();if(!c||!o.length||CL.busy||!navigator.onLine)return;CL.busy=true;
 const part=o.slice(0,50),body=c.join?{join:c.join,consent:c.consent,del:c.del,entries:part}:{code:c.code,cohort:c.cohort,entries:part};
 try{const r=await fetch(RES_URL(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(r.ok){const sent=new Set(part.map(x=>x.type+x.id));CL.setOut(CL.out().filter(x=>!sent.has(x.type+x.id)));CL.st='ok';CL.last=Date.now()}
  else CL.st=r.status===401?'code':r.status===404?'gone':r.status===403?'mine':r.status===503?'server':'err'}catch(e){CL.st='net'}
 CL.busy=false;if(!$('#clsP').hidden)renderCls();if(CL.st==='ok'&&CL.out().length)setTimeout(clFlush,500)}
setInterval(()=>{if(CL.out().length)clFlush()},60000);window.addEventListener('online',()=>clFlush());
function consentHTML(i){const num=i.ids==='number';
 return `<div class="consent"><p><b>${tr(K('Before you join','قبل الانضمام إلى'))} ${esc(i.name)}</b>${i.teacher?` · ${tr(K('instructor','المدرب'))}: ${esc(tName(i.teacher))}`:''}</p><ul>
 <li><b>${tr(K('What is sent:','ما يُرسل:'))}</b> ${tr(num?K('your trainee number (no names),','رقم المتدرب (دون اسم)،'):K('your name as you type it,','اسمك كما تكتبه،'))} ${tr(K('and for each scored run or assessment the case, tier, score, MARCH phase scores, errors, key timings, language, input mode and variation seed. No voice recordings, location or contacts.','ولكل تمرين أو تقييم مُصحَّح: الحالة، والمستوى، والدرجة، ودرجات مراحل MARCH، والأخطاء، والأوقات الرئيسية، واللغة، وطريقة الإدخال، وبذرة التنويع. لا تسجيلات صوتية ولا موقع ولا جهات اتصال.'))}</li>
 <li><b>${tr(K('Who sees it:','من يراها:'))}</b> ${tr(K('the instructor of this class and the course administrator.','مدرب هذا الصف ومسؤول الدورة.'))}</li>
 <li><b>${tr(K('How long:','المدة:'))}</b> ${tr(K('until','حتى'))} ${dLong(i.until)}${tr(K(', then it is deleted automatically.','، ثم تُحذف تلقائياً.'))}</li>
 <li><b>${tr(K('Your choice:','اختيارك:'))}</b> ${tr(K('joining is voluntary and does not affect your training on this phone. You can delete your results from this screen at any time.','الانضمام اختياري ولا يؤثر في تدريبك على هذا الهاتف. يمكنك حذف نتائجك من هذه الشاشة في أي وقت.'))}</li></ul>
 <label>${tr(num?K('Trainee number','رقم المتدرب'):K('Your name','اسمك'))} <input id="clWho" value="${esc(i.w!=null?i.w:num?'':who())}" ${num?'autocomplete="off" maxlength="20" placeholder="e.g. 1042"':'autocomplete="name" maxlength="60"'}></label>
 <div class="ckrow"><input type="checkbox" id="clOk"${i.ok?' checked':''}><label for="clOk">${tr(K('I agree to send my results to this class.','أوافق على إرسال نتائجي إلى هذا الصف.'))}</label></div></div>`}
function renderCls(){const c=CL.get(),n=CL.out().length,ST={ok:K('Sent.','أُرسلت.'),code:K('The class code was refused.','رُفض رمز الصف.'),gone:K('This class has closed. Leave it to stop sending.','أُغلق هذا الصف. غادره لإيقاف الإرسال.'),mine:K('The class refused this phone. Leave and join again.','رفض الصف هذا الهاتف. غادر ثم انضم مجدداً.'),server:K('The class server is not set up yet; results wait on this phone.','خادم الصف غير مُعدّ بعد؛ تنتظر النتائج على هذا الهاتف.'),err:K('The server could not save them; will retry.','تعذّر الحفظ على الخادم؛ ستُعاد المحاولة.'),net:K('No connection; will send later.','لا اتصال؛ ستُرسل لاحقاً.')};
 const msg=CL.msg?`<p class="lfb ${CL.msg[0]}"><b>${esc(tr(CL.msg[1]))}</b></p>`:'';let body;
 if(c)body=`<p class="lfb ok"><b>${tr(K('Joined','منضم'))}:</b> ${esc(c.join?c.name:c.cohort)} · ${esc(who()||'—')}</p>
 ${c.join?`<p class="note">${c.teacher?`${tr(K('Instructor','المدرب'))}: ${esc(tName(c.teacher))} · `:''}${tr(K('Results deleted on','تُحذف النتائج في'))} ${dLong(c.until)}</p>`:`<p class="note">${tr(K('Joined with the old shared class code.','انضممت برمز الصف المشترك القديم.'))}</p>`}
 ${msg}<p class="note">${n?`${n} ${tr(K('result(s) waiting to send.','نتيجة بانتظار الإرسال.'))} `:''}${CL.st?tr(ST[CL.st]):''}</p>
 <div class="ctl">${n?`<button class="btn go" data-cl="sync">${tr(K('Send now','أرسل الآن'))}</button>`:''}${c.join?`<button class="btn" data-cl="forget">${tr(CL.arm?K('Tap again to delete','اضغط مرة أخرى للحذف'):K('Delete my results','احذف نتائجي'))}</button>`:''}<button class="btn" data-cl="leave">${tr(K('Leave class','غادر الصف'))}</button></div>
 <p class="note">${tr(K('Leaving stops sending. Results already sent stay with the class until its deletion date; delete them first if you want them gone now.','المغادرة توقف الإرسال. تبقى النتائج المرسلة لدى الصف حتى تاريخ حذفه؛ احذفها أولاً إن أردت إزالتها الآن.'))}</p>`;
 else if(CL.pend)body=msg+consentHTML(CL.pend.info)+`<div class="ctl"><button class="btn" data-cl="back">${tr(K('Back','رجوع'))}</button><button class="btn go" data-cl="join">${tr(K('Join','انضم'))}</button></div>`;
 else body=`<p>${tr(K('Join your instructor\'s class to send your scored runs and assessments to the class dashboard. You will see exactly what is sent, and agree to it, before anything leaves this phone.','انضم إلى صف مدربك لإرسال تمارينك المقيّمة وتقييماتك إلى لوحة الصف. سترى بالضبط ما يُرسل وتوافق عليه قبل أن يغادر أي شيء هذا الهاتف.'))}</p>${msg}
 <div class="ctl" style="flex-direction:column;align-items:stretch"><label>${tr(K('Class code (from your instructor)','رمز الصف (من مدربك)'))} <input id="clJoin" placeholder="ABCD-EFGH" maxlength="9" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.08em"></label><button class="btn go" data-cl="check">${tr(K('Next','التالي'))}</button></div>`;
 $('#clsBody').innerHTML=`<div class="top"><h2 id="clsH">${tr(K('Class','الصف'))} <button class="btn" data-x="close">${tr(K('Close','إغلاق'))}</button></h2></div>${body}`;
 $('#clsP').hidden=false;document.body.style.overflow='hidden'}
async function clCheck(){const j=joinFmt($('#clJoin').value);if(!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(j)){CL.msg=['bad',K('Enter the 8-character class code, for example ABCD-EFGH.','أدخل رمز الصف المكوّن من 8 خانات، مثل ABCD-EFGH.')];return renderCls()}
 CL.msg=['ok',K('Checking…','جارٍ التحقق…')];renderCls();
 try{const r=await fetch(RES_URL()+'?join='+encodeURIComponent(j));const i=await r.json().catch(()=>({}));
  if(r.ok){CL.pend={join:j,info:i};CL.msg=null}else CL.msg=['bad',r.status===404?K('No open class has that code. Check it with your instructor.','لا يوجد صف مفتوح بهذا الرمز. تحقّق منه مع مدربك.'):K('The class server could not be reached.','تعذّر الوصول إلى خادم الصف.')]}
 catch(e){CL.msg=['bad',K('No connection. Try again when you have signal.','لا اتصال. حاول مجدداً عند توفر الشبكة.')]}renderCls()}
function clJoin(){const i=CL.pend.info,w=$('#clWho').value.trim(),num=i.ids==='number';i.w=w;i.ok=$('#clOk').checked;
 if(num?!/^[A-Za-z0-9-]{1,20}$/.test(w):!w){CL.msg=['bad',num?K('Enter your trainee number (letters, numbers or -).','أدخل رقمك التدريبي (حروف إنجليزية أو أرقام أو -).'):K('Enter your name.','أدخل اسمك.')];return renderCls()}
 if(!$('#clOk').checked){CL.msg=['bad',K('Tick the box to agree, or go back.','ضع علامة للموافقة، أو ارجع.')];return renderCls()}
 try{localStorage.setItem('march-trainee',num?w.toUpperCase():w)}catch(x){}
 CL.set({join:CL.pend.join,name:i.name,teacher:i.teacher||'',until:i.until,ids:i.ids,consent:CONSENT,consentAt:Date.now(),del:rndTok()});CL.pend=null;CL.msg=null;CL.st='';CL.setOut([]);renderCls()}
async function clForget(){const c=CL.get();if(!c||!c.join)return;if(!CL.arm){CL.arm=1;renderCls();setTimeout(()=>{if(CL.arm){CL.arm=0;if(!$('#clsP').hidden)renderCls()}},4000);return}CL.arm=0;
 try{const r=await fetch(RES_URL(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'forget',join:c.join,dev:devId(),del:c.del})});const j=await r.json().catch(()=>({}));
  if(r.ok){CL.setOut([]);CL.msg=['ok',K(`Deleted ${j.deleted||0} result(s) from the class.`,`حُذفت ${j.deleted||0} نتيجة من الصف.`)]}
  else CL.msg=['bad',r.status===403?K('Nothing from this phone is stored in the class.','لا شيء من هذا الهاتف محفوظ في الصف.'):r.status===404?K('This class has already closed; its results are deleted.','أُغلق هذا الصف وحُذفت نتائجه.'):K('Could not delete now. Try again.','تعذّر الحذف الآن. حاول مجدداً.')]}
 catch(e){CL.msg=['bad',K('No connection. Try again when you have signal.','لا اتصال. حاول مجدداً عند توفر الشبكة.')]}renderCls()}
