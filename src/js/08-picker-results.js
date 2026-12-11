// ---------- case picker and trainee results ----------
const CASEMETA={ied:['H1'],arm:['H2'],groin:['H7'],chest:['R1','R2'],rollover:['A1','T1'],blast:['H7','R2','T1'],bilat:['H3'],triple:['H4'],tqfail:['H5'],nearamp:['H11'],burnbleed:['B3'],tbishock:['T4'],
 facegsw:['A2'],airburn:['A3'],neckwound:['A4'],vomit:['A5'],faceprotect:['A6'],blunttension:['R3'],ndcfail:['R4'],arrest:['R5'],exitwound:['R6'],blastlung:['R7'],flail:['R8'],
 severetbi:['T2'],headpen:['T3'],botheyes:['E2'],fall:['S1'],femur:['C6'],opentib:['C7'],crush:['C8'],axilla:['H8'],neckbleed:['H9'],scalp:['H10'],longtq:['H12'],smallburn:['B2'],circburn:['B4'],
 wetcold:['X1'],heat:['X2'],immersion:['X3'],chem:['X4'],dogbite:['X5'],painfight:['X6'],abdgsw:['C2'],noblood:['C4'],flightshock:['C5'],handover:['P2'],altitude:['P3'],ambush:['P4'],overnight:['P5'],
 twocas:['M1'],masscal:['M2'],child:['M3'],detainee:['M4'],selfaid:['M5'],pelvis:['C1'],evis:['C3'],eye:['E1'],burn:['B1'],pcc:['P1','H6']};
const LIBLV={H1:'B',H2:'B',H3:'I',H4:'A',H5:'I',H6:'I',H7:'I',H8:'I',H9:'A',H10:'B',H11:'B',H12:'A',A1:'B',A2:'A',A3:'A',A4:'A',A5:'I',A6:'B',R1:'B',R2:'I',R3:'I',R4:'A',R5:'A',R6:'I',R7:'A',R8:'I',
 C1:'I',C2:'I',C3:'I',C4:'A',C5:'A',C6:'B',C7:'B',C8:'A',T1:'I',T2:'A',T3:'A',T4:'A',E1:'B',E2:'I',S1:'I',B1:'I',B2:'B',B3:'A',B4:'A',X1:'I',X2:'I',X3:'A',X4:'A',X5:'B',X6:'B',P1:'I',P2:'B',P3:'I',P4:'A',P5:'A',M1:'I',M2:'A',M3:'A',M4:'I',M5:'I'};
const TRINAME={Immediate:K('Immediate','فوري'),Delayed:K('Delayed','مؤجل'),Minimal:K('Minimal','بسيط'),Expectant:K('Expectant','ميؤوس')};
const LVNAME={B:K('Basic','أساسي'),I:K('Intermediate','متوسط'),A:K('Advanced','متقدم')};
const CGROUPS=[['U',K('Your cases','حالاتك')],['H',K('Massive hemorrhage','النزيف الشديد')],['A',K('Airway','مجرى الهواء')],['R',K('Respiration','التنفس')],['C',K('Circulation','الدورة الدموية')],['TES',K('Head, eye and spine','الرأس والعين والعمود الفقري')],['BX',K('Burns and environment','الحروق والبيئة')],['PM',K('Evacuation and multiple casualties','الإخلاء والإصابات المتعددة')]];
const codeOf=k=>(CASEMETA[k]||['Z0'])[0];
const codeNum=c=>c.charCodeAt(0)*100+parseInt(c.slice(1));
let RES=[];try{RES=JSON.parse(localStorage.getItem('march-results')||'[]')}catch(e){}
const saveRes=()=>{try{localStorage.setItem('march-results',JSON.stringify(RES.slice(-3000)))}catch(e){}};
const who=()=>{try{return localStorage.getItem('march-trainee')||''}catch(e){return ''}};
function recordResult(r){if(!S||!r)return;const e={id:S.id,t:Date.now(),app:APP_VERSION,cv:GL.reviewed,who:who(),k:S.k,code:codeOf(S.k),score:r.total,dead:!!(S.ph&&S.ph.dead),lang:LANG,input:($('#inmode')||{}).value||'',tier:S.tierAt||'',sim:Math.round(S.t-S.sc.t0),seed:S.seed||null,assess:!!(AS&&AS.on)};
 let re=null;try{re=runEntry(r);Object.assign(e,{ph:re.ph,errs:re.errs,tqT:re.tqT,txaT:re.txaT,cause:re.cause})}catch(err){}
 const i=RES.findIndex(x=>x.id===S.id);if(i>=0)RES[i]=e;else RES.push(e);saveRes();try{if(!S.lesson&&re)clQueue(re)}catch(err){}try{AAR[S.id]=snapRun(r);saveAAR()}catch(err){}}
const best=(k,w)=>{const xs=RES.filter(x=>x.k===k&&(!w||x.who===w)).map(x=>x.score);return xs.length?Math.max(...xs):null};
const scoreCol=v=>v>=85?'var(--ok)':v>=60?'var(--amb)':'var(--red)';
const PK={q:'',lv:'',todo:0};
function renderPicker(){const el=$('#picker'),w=who(),q=PK.q.trim().toLowerCase();
 const keys=Object.keys(SCN).filter(k=>{const c=CASEMETA[k]||[],s=SCN[k];if(PK.lv&&LIBLV[c[0]]!==PK.lv)return false;if(PK.todo&&best(k,w)!=null)return false;
  if(!q)return true;return (s.name[0]+' '+s.name[1]+' '+c.join(' ')+' '+s.brief[0]+' '+s.brief[1]).toLowerCase().includes(q)});
 const done=Object.keys(SCN).filter(k=>best(k,w)!=null).length;
 let out=`<div class="top"><h2>${tr(K('Choose a case','اختر حالة'))} <button class="btn" data-x="close">${tr(K('Close','إغلاق'))}</button></h2>
 <input id="pkWho" placeholder="${esc(tr(K('Trainee name','اسم المتدرب')))}" value="${esc(w)}" autocomplete="name" style="flex:1 1 160px">
 <input type="search" id="pkQ" placeholder="${esc(tr(K('Search cases, e.g. tension, H3, burn','ابحث، مثلاً: استرواح، H3، حرق')))}" value="${esc(PK.q)}">
 <div class="chips">${[['',K('All levels','كل المستويات')],['B',LVNAME.B],['I',LVNAME.I],['A',LVNAME.A]].map(([v,l])=>`<button class="chip" data-lv="${v}" aria-pressed="${PK.lv===v}">${tr(l)}</button>`).join('')}
 <button class="chip" data-todo="1" aria-pressed="${!!PK.todo}">${tr(K('Not yet done','لم تُنجز بعد'))}</button></div>
 <div style="flex:1 1 100%;font-size:14px;color:var(--mut)">${tr([`${done} of ${Object.keys(SCN).length} cases completed${w?' by '+esc(w):''}.`,`أُنجزت ${done} من ${Object.keys(SCN).length} حالة${w?' بواسطة '+esc(w):''}.`])}</div></div>`;
 if(!q&&!PK.lv&&!PK.todo)out+=suggestHTML(w);const dueS=suggest(w).dueSet;
 for(const [g,gn] of CGROUPS){const ks=keys.filter(k=>g.includes(codeOf(k)[0])).sort((a,b)=>codeNum(codeOf(a))-codeNum(codeOf(b)));if(!ks.length)continue;
  out+=`<h3>${tr(gn)}</h3><div class="cards">`+ks.map(k=>{const s=SCN[k],c=CASEMETA[k]||[],b=best(k,w),ph=/^cuf|^m1_/.test(s.start)?K('Starts under fire','يبدأ تحت النيران'):K('Starts in field care','يبدأ في الرعاية الميدانية');
   return `<button class="cc${S&&S.k===k?' on':''}" data-k="${k}"><b>${esc(tr(s.name))}</b><span class="meta">${c.map(x=>`<span class="code">${x}</span>`).join('')}<span>${tr(LVNAME[LIBLV[c[0]]]||K('',''))}</span><span>· ${tr(ph)}</span>${dueS.has(k)?`<span style="color:var(--amb);font-weight:700">${tr(K('review due','مراجعة مستحقة'))}</span>`:''}${b!=null?`<span class="best" style="background:${scoreCol(b)}">${b}</span>`:''}</span></button>`}).join('')+`</div>`}
 if(!keys.length)out+=`<p style="margin-top:20px">${tr(K('No cases match.','لا توجد حالات مطابقة.'))}</p>`;
 el.innerHTML=out}
function openPicker(){renderPicker();$('#picker').hidden=false;document.body.style.overflow='hidden'}
function closePk(id){$(id).hidden=true;if(![...document.querySelectorAll('.pk')].some(e=>!e.hidden))document.body.style.overflow=''}
const csvCell=v=>{const s=String(v??'');return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function resultsCSV(){const head=['date','trainee','case_code','case','score','outcome','language','input','tier','sim_seconds','app_version','content_reviewed'];
 return [head.join(',')].concat(RES.map(x=>[new Date(x.t).toISOString(),x.who,x.code,(SCN[x.k]||{name:[x.k]}).name[0],x.score,x.dead?'died':'handed over',x.lang,x.input,x.tier,x.sim,x.app||'',x.cv||''].map(csvCell).join(','))).join('\n')}
const RV={who:null,clr:0};
function renderResults(){const el=$('#results'),people=[...new Set(RES.map(x=>x.who||''))];if(RV.who==null)RV.who=who();
 const rows=RES.filter(x=>RV.who==='*'||x.who===RV.who),n=rows.length,mean=n?Math.round(rows.reduce((a,x)=>a+x.score,0)/n):0,cases=new Set(rows.map(x=>x.k)).size,died=rows.filter(x=>x.dead).length;
 const weak={};for(const x of rows){const g=CGROUPS.find(([g])=>g.includes(x.code[0]));if(!g)continue;(weak[g[0]]=weak[g[0]]||[]).push(x.score)}
 const nm=x=>x||tr(K('(no name)','(بلا اسم)'));
 el.innerHTML=`<div class="top"><h2>${tr(K('Results','النتائج'))} <button class="btn" data-x="close">${tr(K('Close','إغلاق'))}</button></h2>
 <label>${tr(K('Trainee','المتدرب'))} <select id="rvWho"><option value="*"${RV.who==='*'?' selected':''}>${tr(K('Everyone','الجميع'))}</option>${people.map(p=>`<option value="${esc(p)}"${RV.who===p?' selected':''}>${esc(nm(p))}</option>`).join('')}</select></label>
 <button class="btn" data-x="csv">${tr(K('Export CSV','تصدير CSV'))}</button><button class="btn" data-x="clr">${tr(RV.clr?K('Tap again to delete all','اضغط مرة أخرى لحذف الكل'):K('Clear all','مسح الكل'))}</button></div>
 <div class="sum"><div>${tr(K('Runs scored','محاولات مقيّمة'))}<b>${n}</b></div><div>${tr(K('Mean score','متوسط الدرجة'))}<b>${n?mean:'–'}</b></div><div>${tr(K('Cases done','الحالات المنجزة'))}<b>${cases}/${Object.keys(SCN).length}</b></div><div>${tr(K('Casualty died','وفاة المصاب'))}<b>${died}</b></div></div>
 ${RV.who!=='*'?`<div id="rvSug">${suggestHTML(RV.who,1)}</div>`:''}${Object.keys(weak).length?`<h3>${tr(K('By category','حسب الفئة'))}</h3><table><tr><th>${tr(K('Category','الفئة'))}</th><th>${tr(K('Runs','المحاولات'))}</th><th>${tr(K('Mean','المتوسط'))}</th></tr>${CGROUPS.filter(([g])=>weak[g]).map(([g,gn])=>{const a=weak[g],m=Math.round(a.reduce((s,v)=>s+v,0)/a.length);return `<tr><td>${tr(gn)}</td><td>${a.length}</td><td style="color:${scoreCol(m)};font-weight:700">${m}</td></tr>`}).join('')}</table>`:''}
 <h3>${tr(K('Recent runs','آخر المحاولات'))}</h3>${n?`<div class="scroll"><table><tr><th>${tr(K('When','الوقت'))}</th>${RV.who==='*'?`<th>${tr(K('Trainee','المتدرب'))}</th>`:''}<th>${tr(K('Case','الحالة'))}</th><th>${tr(K('Score','الدرجة'))}</th></tr>${rows.slice(-60).reverse().map(x=>`<tr><td>${new Date(x.t).toLocaleString(LANG==='ar'?'ar-AE':'en-GB',{dateStyle:'short',timeStyle:'short'})}</td>${RV.who==='*'?`<td>${esc(nm(x.who))}</td>`:''}<td><span class="code" style="font:700 12px var(--cond)">${x.code}</span> ${esc(tr((SCN[x.k]||{name:[x.k,x.k]}).name))}</td><td style="color:${scoreCol(x.score)};font-weight:700">${x.score}${x.dead?' ✝':''}${AAR[x.id]?` <button class="btn" data-aar="${x.id}" style="min-height:32px;font-size:13px">${tr(K('Report','التقرير'))}</button>`:''}</td></tr>`).join('')}</table></div>`:`<p>${tr(K('No scored runs yet. Finish a case with training mode on.','لا توجد محاولات مقيّمة بعد. أنهِ حالة مع تفعيل وضع التدريب.'))}</p>`}`}
function openResults(){RV.clr=0;renderResults();$('#results').hidden=false;document.body.style.overflow='hidden'}

