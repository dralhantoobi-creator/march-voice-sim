// ---------- Instructor dashboard ----------
const DB={src:'srv',data:null,err:'',who:null,tab:'ov',f:{r:'all',k:'',tier:''},sort:'att',at:null,timer:0,me:null,view:'classes',classes:null,cls:null,legacy:null,arm:'',msg:null,tok:null,ins:null,aud:null,leg:null,form:0};
function dbKey(){try{return localStorage.getItem('march-inst-key')||''}catch(e){return ''}}
async function man(op,x){const r=await fetch(MAN_URL(),{method:'POST',headers:{'Content-Type':'application/json','X-Instructor-Key':dbKey()},body:JSON.stringify(Object.assign({op},x||{}))});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||'err'),{st:r.status});return j}
const dbErrT=e=>tr(e&&e.st===401?K('Key not recognised. Check it, or ask the course administrator for a new one.','المفتاح غير معروف. تحقّق منه أو اطلب مفتاحاً جديداً من مسؤول الدورة.'):e&&e.st===503?K('The class server is not set up yet (add INSTRUCTOR_KEY on Netlify).','خادم الصف غير مُعدّ بعد (أضف INSTRUCTOR_KEY في Netlify).'):e&&e.st===403?K('This is not one of your classes.','هذا ليس من صفوفك.'):e&&e.st===404?K('That class no longer exists.','هذا الصف لم يعد موجوداً.'):e&&e.st?K('The class server refused the request.','رفض خادم الصف الطلب.'):K('No connection to the class server.','لا اتصال بخادم الصف.'));
async function dbSignIn(k){if(k!=null){try{localStorage.setItem('march-inst-key',k)}catch(e){}}DB.err='';DB.loading=1;renderDash();
 try{DB.me=await man('me');DB.view='classes';DB.loading=0;return dbClasses()}catch(e){DB.me=null;DB.err=dbErrT(e);DB.loading=0;renderDash()}}
function dbSignOut(){try{localStorage.removeItem('march-inst-key')}catch(e){}Object.assign(DB,{me:null,data:null,classes:null,cls:null,legacy:null,ins:null,aud:null,leg:null,tok:null,msg:null,err:'',who:null});renderDash()}
async function dbClasses(){DB.err='';try{DB.classes=(await man('classes')).classes}catch(e){DB.err=dbErrT(e)}renderDash()}
async function dbLoad(quiet){DB.err='';if(!quiet){DB.data=null;DB.who=null}
 if(DB.src==='dev'){DB.data=RES.map(x=>({type:'run',...x,name:(SCN[x.k]?SCN[x.k].name[0]:x.k)})).concat(asHist().map((a,i)=>({type:'assess',id:'a'+i,t:a.end,who:a.name,pass:a.pass,set:a.set,tier:a.tier,res:a.res})));DB.at=Date.now();return renderDash()}
 if(!DB.cls&&!DB.legacy)return renderDash();
 if(!quiet){DB.loading=1;renderDash()}
 try{const r=await fetch(RES_URL()+(DB.legacy?'?cohort='+encodeURIComponent(DB.legacy):'?class='+encodeURIComponent(DB.cls.id)),{headers:{'X-Instructor-Key':dbKey()}});const j=await r.json().catch(()=>({}));
  if(r.ok){DB.data=j.entries||[];DB.at=Date.now()}else DB.err=dbErrT({st:r.status})}
 catch(e){if(!quiet||!DB.data)DB.err=dbErrT(null)}DB.loading=0;renderDash()}
const med=a=>{const b=a.filter(x=>x!=null).sort((x,y)=>x-y);return b.length?b[Math.floor(b.length/2)]:null};
const mean=a=>{const b=a.filter(x=>x!=null);return b.length?Math.round(b.reduce((s,x)=>s+x,0)/b.length):null};
const DBIGN=['JUNC_DONE','SEAL_CHECK'];const dbD=t=>t?new Date(t).toLocaleDateString(LANG==='ar'?'ar-AE':'en-GB',{day:'numeric',month:'short'}):'';
function dbFilter(d){const f=DB.f,now=Date.now(),day=864e5,t0=new Date();t0.setHours(0,0,0,0);
 return d.filter(x=>(f.r==='all'||(f.r==='today'?x.t>=+t0:x.t>=now-(+f.r)*day))&&(!f.k||x.type==='assess'||x.k===f.k)&&(!f.tier||x.tier===f.tier))}
const phCol=v=>v==null?'var(--line)':v>=85?'var(--ok)':v>=60?'var(--amb)':'var(--red)';
function dbStats(d){const runs=d.filter(x=>x.type!=='assess'&&x.score!=null),as=d.filter(x=>x.type==='assess'),people=[...new Set(d.map(x=>x.who||'—'))];
 const label=id=>tr(SHORT[id]||(RULES[id]&&RULES[id].say)||K(id,id)).replace(/[.。]\s*$/,'');
 const trs=people.map(p=>{const rs=runs.filter(x=>(x.who||'—')===p).sort((a,b)=>a.t-b.t),la=as.filter(x=>(x.who||'—')===p).sort((a,b)=>b.t-a.t)[0],m=mean(rs.map(x=>x.score)),f=rs.slice(0,3),l=rs.slice(-3),
   tr0=rs.length>=4?mean(l.map(x=>x.score))-mean(f.map(x=>x.score)):null,ph={};for(const [k] of PH)ph[k]=mean(rs.map(x=>x.ph&&x.ph[k]!=null?x.ph[k]*100:null));
   const ec={};for(const x of rs)for(const e of new Set(x.errs||[]))if(!DBIGN.includes(e))ec[e]=(ec[e]||0)+1;const top=Object.entries(ec).sort((a,b)=>b[1]-a[1])[0];
   const rc={};for(const x of l)for(const e of new Set(x.errs||[]))if(!DBIGN.includes(e))rc[e]=(rc[e]||0)+1;const rep=Object.entries(rc).sort((a,b)=>b[1]-a[1])[0];
   const why=[];if(la&&!la.pass)why.push(tr(K('Failed the last assessment','رسب في آخر تقييم')));
   if(l.some(x=>x.dead))why.push(tr(K('Casualty died in a recent run','توفي المصاب في تمرين حديث')));
   if(rep&&rep[1]>=2)why.push(`${label(rep[0])} — ${tr(K(`${rep[1]} of last ${l.length} runs`,`${rep[1]} من آخر ${l.length} تمارين`))}`);
   if(m!=null&&m<70&&rs.length>=2)why.push(tr(K(`Mean score ${m}`,`متوسط الدرجة ${m}`)));
   if(tr0!=null&&tr0<=-8)why.push(tr(K(`Scores falling (${tr0})`,`الدرجات تتراجع (${tr0})`)));
   return {p,rs,n:rs.length,cases:new Set(rs.map(x=>x.k)).size,m,tr0,last:rs.length?rs[rs.length-1].t:(la?la.t:null),la,ph,top:top?label(top[0]):'',why}});
 const phM=PH.map(([k])=>[k,mean(runs.map(x=>x.ph&&x.ph[k]!=null?x.ph[k]*100:null))]);
 const errC={};for(const x of runs)for(const e of new Set(x.errs||[]))if(!DBIGN.includes(e))errC[e]=(errC[e]||0)+1;
 return {runs,as,people,trs,phM,label,topE:Object.entries(errC).sort((a,b)=>b[1]-a[1]).slice(0,8)}}
// small inline SVG charts
function sparkSVG(v,w=78,h=26){if(v.length<2)return '';const x=i=>2+i*(w-4)/(v.length-1),y=s=>h-2-(s/100)*(h-4);
 return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><line x1="0" x2="${w}" y1="${y(80)}" y2="${y(80)}" class="g80"/><polyline points="${v.map((s,i)=>x(i)+','+y(s)).join(' ')}"/><circle cx="${x(v.length-1)}" cy="${y(v[v.length-1])}" r="2.6" style="fill:${scoreCol(v[v.length-1])}"/></svg>`}
function trendSVG(runs){const by={};for(const x of runs){if(!x.t)continue;const d=new Date(x.t);d.setHours(0,0,0,0);(by[+d]=by[+d]||[]).push(x.score)}
 const ds=Object.keys(by).map(Number).sort((a,b)=>a-b);if(ds.length<2)return `<p class="note">${tr(K('The trend appears after runs on two or more days.','يظهر الاتجاه بعد تمارين في يومين أو أكثر.'))}</p>`;
 const W=340,H=120,L=26,B=18,pts=ds.map((d,i)=>[L+i*(W-L-8)/(ds.length-1),H-B-(mean(by[d])/100)*(H-B-8),mean(by[d]),by[d].length]),y=s=>H-B-(s/100)*(H-B-8);
 const fd=d=>new Date(d).toLocaleDateString(LANG==='ar'?'ar-AE':undefined,{day:'numeric',month:'short'});
 return `<svg class="trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tr(K('Class mean score by day','متوسط درجة الصف حسب اليوم'))}">${[0,50,80,100].map(s=>`<line x1="${L}" x2="${W-4}" y1="${y(s)}" y2="${y(s)}" class="${s===80?'g80':'gl'}"/><text x="${L-5}" y="${y(s)+3.5}" text-anchor="end">${s}</text>`).join('')}
 <polyline points="${pts.map(p=>p[0]+','+p[1]).join(' ')}"/>${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.4" style="fill:${scoreCol(p[2])}"><title>${p[2]} · ${p[3]}</title></circle>`).join('')}
 <text x="${L}" y="${H-3}">${fd(ds[0])}</text><text x="${W-4}" y="${H-3}" text-anchor="end">${fd(ds[ds.length-1])}</text></svg>`}
function donutSVG(a,b){const r=15.9,c=2*Math.PI*r,f=b?a/b:0;return `<svg class="donut" viewBox="0 0 40 40" width="54" height="54" aria-hidden="true"><circle cx="20" cy="20" r="${r}" class="dbg"/><circle cx="20" cy="20" r="${r}" class="dfg" stroke-dasharray="${(f*c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 20 20)" style="stroke:${f>=.8?'var(--ok)':f>=.5?'var(--amb)':'var(--red)'}"/></svg>`}
function heatHTML(trs,max){const rows=trs.filter(t=>t.n).slice(0,max||99);if(!rows.length)return '';
 return `<div class="heat" role="table" style="grid-template-columns:minmax(70px,1.6fr) repeat(${PH.length},minmax(22px,1fr))"><span></span>${PH.map(([k])=>`<b title="${esc(tr(SECNAME[k]))}">${k}</b>`).join('')}
 ${rows.map(t=>`<button class="lnk hn" data-db="who" data-w="${esc(t.p)}">${esc(t.p)}</button>${PH.map(([k])=>`<i style="background:${phCol(t.ph[k])}" title="${esc(tr(SECNAME[k]))}: ${t.ph[k]??'—'}%">${t.ph[k]!=null&&t.ph[k]<60?t.ph[k]:''}</i>`).join('')}`).join('')}</div>
 <p class="note heatk"><i style="background:var(--ok)"></i>≥85% <i style="background:var(--amb)"></i>60–84% <i style="background:var(--red)"></i>&lt;60% <i style="background:var(--line)"></i>${tr(K('not reached','لم يُبلغ'))}</p>`}
function chipsHTML(ph){return `<span class="chips">${PH.map(([k])=>`<i style="background:${phCol(ph[k])}" title="${esc(tr(SECNAME[k]))}: ${ph[k]??'—'}%">${k}</i>`).join('')}</span>`}
function dashHTML(){const all=DB.data||[],d=dbFilter(all);
 if(!all.length)return `<p class="note">${tr(K('No results yet. Trainees appear here after they join the class and finish a case.','لا نتائج بعد. يظهر المتدربون هنا بعد انضمامهم للصف وإنهاء حالة.'))}</p>`;
 const S0=dbStats(d),{runs,as,trs,phM,label,topE}=S0,caseN=x=>SCN[x.k]?tr(SCN[x.k].name):(x.name||x.k);
 // filters
 const ks=[...new Set(all.filter(x=>x.k).map(x=>x.k))],tiers=[...new Set(all.map(x=>x.tier).filter(Boolean))];
 const sel=(id,v,opts)=>`<select data-dbf="${id}" aria-label="${id}">${opts.map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 const filt=`<div class="dbf">${sel('r',DB.f.r,[['all',tr(K('All time','كل الأوقات'))],['today',tr(K('Today','اليوم'))],['7',tr(K('Last 7 days','آخر ٧ أيام'))],['30',tr(K('Last 30 days','آخر ٣٠ يوماً'))]])}
  ${sel('k',DB.f.k,[['',tr(K('All cases','كل الحالات'))]].concat(ks.map(k=>[k,SCN[k]?tr(SCN[k].name):k])))}
  ${tiers.length>1||DB.f.tier?sel('tier',DB.f.tier,[['',tr(K('All tiers','كل المستويات'))]].concat(tiers.map(c=>[c,TIERS[c]?tr(TIERS[c].s):c]))):''}</div>`;
 const tabs=[['ov',K('Overview','نظرة عامة')],['tr',K('Trainees','المتدربون')],['sk',K('Skills','المهارات')],['cs',K('Cases','الحالات')]];
 const tabH=`<div class="dbtabs" role="tablist">${tabs.map(([k,n])=>`<button role="tab" data-db="tab" data-v="${k}" aria-selected="${DB.tab===k}">${tr(n)}${k==='ov'&&trs.some(t=>t.why.length)?` <span class="dot"></span>`:''}</button>`).join('')}</div>`;
 if(DB.who!=null){const t=trs.find(x=>x.p===DB.who);const rs=t?t.rs.slice().reverse():[];
  return filt+`<button class="btn" data-db="back">← ${tr(K('Back','رجوع'))}</button><div class="tdet"><h3>${esc(DB.who)}</h3>${t?`<div class="tdrow"><b class="big" style="color:${t.m!=null?scoreCol(t.m):'inherit'}">${t.m??'—'}</b><span class="note">${tr(K('mean','المتوسط'))} · ${t.n} ${tr(K('runs','تمارين'))}${t.la?` · ${tr(K('assessment','تقييم'))} ${t.la.pass?'✓':'✗'}`:''}</span>${sparkSVG(t.rs.slice(-12).map(x=>x.score),140,34)}</div>${chipsHTML(t.ph)}${t.why.length?`<ul class="why">${t.why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}`:''}</div>
  <table class="dbt"><tr><th>${tr(K('Date','التاريخ'))}</th><th>${tr(K('Case','الحالة'))}</th><th>${tr(K('Score','الدرجة'))}</th><th>${tr(K('Errors','الأخطاء'))}</th></tr>${rs.map(x=>`<tr><td>${dbD(x.t)}</td><td>${esc(caseN(x))}${x.assess?' · '+tr(K('assessment','تقييم')):''}${x.guide&&x.guide!=='guided'?' · '+tr(x.guide==='free'?K('unguided','بدون توجيه'):K('nudged','بتلميح')):''}${x.dead?' · ✝':''}</td><td><b style="color:${scoreCol(x.score)}">${x.score}</b></td><td class="note">${(x.errs||[]).filter(e=>!DBIGN.includes(e)).slice(0,4).map(e=>esc(label(e))).join('; ')}</td></tr>`).join('')}</table>`}
 if(!d.length)return filt+tabH+`<p class="note">${tr(K('No results match these filters.','لا نتائج تطابق هذه المرشحات.'))}</p>`;
 const pass=as.filter(x=>x.pass).length,att=trs.filter(t=>t.why.length).sort((a,b)=>b.why.length-a.why.length||(a.m??999)-(b.m??999)),weak=phM.filter(([k,v])=>v!=null).sort((a,b)=>a[1]-b[1])[0];
 let body='';
 if(DB.tab==='ov'){const tq=med(runs.map(x=>x.tqT)),dead=runs.length?Math.round(runs.filter(x=>x.dead).length/runs.length*100):0;
  body=`<section class="att${att.length||(weak&&weak[1]<80)?'':' ok'}"><h4>${att.length||(weak&&weak[1]<80)?tr(K('Needs attention','يحتاج إلى اهتمام')):tr(K('Nothing needs attention','لا شيء يحتاج إلى اهتمام'))}${att.length?` (${att.length})`:''}</h4>
   ${att.slice(0,5).map(t=>`<button class="attr" data-db="who" data-w="${esc(t.p)}"><b>${esc(t.p)}</b><span>${t.why.slice(0,2).map(esc).join(' · ')}</span><em>›</em></button>`).join('')}
   ${att.length>5?`<button class="lnk" data-db="tab" data-v="tr">${tr(K(`+${att.length-5} more`,`+${att.length-5} آخرين`))}</button>`:''}
   ${weak&&weak[1]<80?`<p class="weak">${tr(K('Class weakest step','أضعف خطوة للصف'))}: <b>${weak[0]} — ${esc(tr(SECNAME[weak[0]]))}</b> (${weak[1]}%)</p>`:''}</section>
  <div class="dbk"><div><b>${S0.people.length}</b><span>${tr(K('trainees','متدرب'))}</span></div><div><b style="color:${mean(runs.map(x=>x.score))!=null?scoreCol(mean(runs.map(x=>x.score))):'inherit'}">${mean(runs.map(x=>x.score))??'—'}</b><span>${tr(K('mean score','متوسط الدرجة'))} · ${runs.length} ${tr(K('runs','تمارين'))}</span></div>
   <div class="dn">${as.length?donutSVG(pass,as.length):''}<div><b>${as.length?pass+'/'+as.length:'—'}</b><span>${tr(K('assessments passed','تقييمات ناجحة'))}</span></div></div>
   <div><b style="color:${dead>10?'var(--red)':dead?'var(--amb)':'var(--ok)'}">${dead}%</b><span>${tr(K('casualty deaths','وفيات المصابين'))}</span></div><div><b>${tq!=null?fmt(tq):'—'}</b><span>${tr(K('median time to tourniquet','وسيط زمن العاصبة'))}</span></div></div>
  <h4>${tr(K('Class score over time','درجة الصف عبر الوقت'))}</h4>${trendSVG(runs)}
  <h4>${tr(K('Skills by trainee','المهارات حسب المتدرب'))}</h4>${heatHTML(att.concat(trs.filter(t=>!t.why.length)),8)}${trs.filter(t=>t.n).length>8?`<button class="lnk" data-db="tab" data-v="sk">${tr(K('See all trainees','عرض كل المتدربين'))} ›</button>`:''}`}
 else if(DB.tab==='tr'){const so={att:(a,b)=>b.why.length-a.why.length||(a.m??999)-(b.m??999),m:(a,b)=>(a.m??999)-(b.m??999),name:(a,b)=>a.p.localeCompare(b.p),recent:(a,b)=>(b.last||0)-(a.last||0)}[DB.sort];
  body=`<div class="dbsort">${tr(K('Sort','ترتيب'))} <select data-dbs="1">${[['att',K('Needs attention first','الأحوج للاهتمام أولاً')],['m',K('Lowest mean first','الأدنى متوسطاً أولاً')],['recent',K('Most recent','الأحدث')],['name',K('Name','الاسم')]].map(([k,n])=>`<option value="${k}"${k===DB.sort?' selected':''}>${tr(n)}</option>`).join('')}</select></div>
  <div class="tcards">${trs.slice().sort(so).map(t=>`<button class="tcard" data-db="who" data-w="${esc(t.p)}"><span class="tl" style="background:${t.m!=null?scoreCol(t.m):'var(--line)'}"></span><span class="tn"><b>${esc(t.p)}</b><small>${t.n} ${tr(K('runs','تمارين'))}${t.last?' · '+dbD(t.last):''}</small>${t.la?`<em class="asb ${t.la.pass?'p':'f'}">${t.la.pass?tr(K('Passed','ناجح')):tr(K('Failed','راسب'))}</em>`:''}</span>
   <span class="tm"><b style="color:${t.m!=null?scoreCol(t.m):'inherit'}">${t.m??'—'}</b>${t.tr0==null?'':`<small>${t.tr0>2?'↑'+t.tr0:t.tr0<-2?'↓'+Math.abs(t.tr0):'→'}</small>`}</span>${sparkSVG(t.rs.slice(-10).map(x=>x.score))}
   ${chipsHTML(t.ph)}${t.why.length?`<span class="tw">⚠ ${esc(t.why[0])}</span>`:t.top?`<span class="tw mut">${tr(K('Most common error','الخطأ الأكثر تكراراً'))}: ${esc(t.top)}</span>`:''}</button>`).join('')}</div>`}
 else if(DB.tab==='sk'){body=`<h4>${tr(K('Class mean by MARCH step','متوسط الصف حسب خطوة MARCH'))}</h4><div class="rows">${phM.map(([k,v])=>`<div><span><b>${k}</b> ${esc(tr(SECNAME[k]))}</span><div class="bar"><i style="width:${v||0}%;background:${phCol(v)}"></i></div><b class="n">${v??'—'}</b></div>`).join('')}</div>
  <h4>${tr(K('Skills by trainee','المهارات حسب المتدرب'))}</h4>${heatHTML(trs.slice().sort((a,b)=>(a.m??999)-(b.m??999)))}
  <h4>${tr(K('Most common errors','الأخطاء الأكثر شيوعاً'))}</h4>${topE.length?`<div class="rows">${topE.map(([e,c])=>{const p=Math.round(c/runs.length*100);return `<div><span>${esc(label(e))}</span><div class="bar"><i style="width:${p}%;background:var(--red)"></i></div><b class="n">${p}%</b></div>`}).join('')}</div>`:`<p class="note">${tr(K('No errors recorded.','لا أخطاء مسجلة.'))}</p>`}`}
 else{const by={};for(const x of runs)(by[x.k]=by[x.k]||[]).push(x);
  body=`<div class="tcards">${Object.entries(by).sort((a,b)=>mean(a[1].map(x=>x.score))-mean(b[1].map(x=>x.score))).map(([k,xs])=>{const m=mean(xs.map(x=>x.score)),dd=xs.filter(x=>x.dead).length,ec={};for(const x of xs)for(const e of new Set(x.errs||[]))if(!DBIGN.includes(e))ec[e]=(ec[e]||0)+1;const te=Object.entries(ec).sort((a,b)=>b[1]-a[1])[0];
   return `<div class="tcard cs"><span class="tl" style="background:${scoreCol(m)}"></span><span class="tn"><b>${esc(caseN(xs[0]))}</b><small>${xs.length} ${tr(K('runs','تمارين'))} · ${new Set(xs.map(x=>x.who)).size} ${tr(K('trainees','متدربين'))}${dd?` · ✝ ${dd}`:''}</small></span><span class="tm"><b style="color:${scoreCol(m)}">${m}</b></span>${te?`<span class="tw mut">${tr(K('Most common error','الخطأ الأكثر تكراراً'))}: ${esc(label(te[0]))} (${te[1]}/${xs.length})</span>`:''}</div>`}).join('')}</div>`}
 return filt+tabH+body+`<div class="ctl dbfoot"><button class="btn" data-db="csv">${tr(K('Export CSV','تصدير CSV'))}</button></div>`}
function dbArm(k){if(DB.arm===k){DB.arm='';return true}DB.arm=k;renderDash();clearTimeout(DB.armT);DB.armT=setTimeout(()=>{if(DB.arm===k){DB.arm='';if(!$('#dashP').hidden)renderDash()}},4000);return false}
const KEEP=[[90,K('3 months','3 أشهر')],[180,K('6 months','6 أشهر')],[365,K('12 months','12 شهراً')]];
function dbClassesHTML(){const L=DB.classes;const adm=DB.me&&DB.me.role==='admin';
 const form=DB.form?`<div class="ccard"><div class="ctl" style="flex-direction:column;align-items:stretch"><label>${tr(K('Class name','اسم الصف'))} <input id="ncName" maxlength="60" placeholder="${tr(K('e.g. CLS course, December','مثلاً دورة المنقذ القتالي، ديسمبر'))}"></label>
  <label>${tr(K('Trainees are listed by','يُعرَّف المتدربون بـ'))} <select id="ncIds"><option value="name">${tr(K('Name','الاسم'))}</option><option value="number">${tr(K('Trainee number (no names)','رقم المتدرب (دون أسماء)'))}</option></select></label>
  <label>${tr(K('Delete results after','احذف النتائج بعد'))} <select id="ncDays">${KEEP.map(([d,n])=>`<option value="${d}"${d===180?' selected':''}>${tr(n)}</option>`).join('')}</select></label>
  <div class="ctl"><button class="btn" data-db="ncx">${tr(K('Cancel','إلغاء'))}</button><button class="btn go" data-db="nc">${tr(K('Create class','أنشئ الصف'))}</button></div></div></div>`:`<div class="ctl"><button class="btn go" data-db="ncf">+ ${tr(K('New class','صف جديد'))}</button></div>`;
 if(!L)return form+`<p class="note">${tr(K('Loading…','جارٍ التحميل…'))}</p>`;
 return form+(L.length?'':`<p class="note">${tr(K('No classes yet. Create one, then give trainees its code.','لا صفوف بعد. أنشئ صفاً ثم أعطِ المتدربين رمزه.'))}</p>`)+L.map(c=>`<div class="ccard"><div class="cch"><b>${esc(c.name)}</b><span class="jc" dir="ltr">${esc(c.join)}</span></div>
  <p class="note">${c.n||0} ${tr(K('result(s)','نتيجة'))} · ${tr(c.ids==='number'?K('trainee numbers','أرقام المتدربين'):K('names','أسماء'))} · ${tr(K('deleted on','تُحذف في'))} ${dLong(c.until)}${adm?` · ${tr(K('instructor','المدرب'))}: ${esc(tName(c.ownerName||c.owner))}`:''}</p>
  <div class="ctl"><button class="btn go" data-db="open" data-id="${c.id}">${tr(K('Open','افتح'))}</button><button class="btn" data-db="code" data-id="${c.id}">${tr(DB.arm==='code'+c.id?K('Tap again: old code stops working','اضغط مجدداً: يتوقف الرمز القديم'):K('New code','رمز جديد'))}</button>
  <select data-dbk="${c.id}" aria-label="${tr(K('Keep results','الاحتفاظ بالنتائج'))}"><option value="">${tr(K('Keep for…','الاحتفاظ لمدة…'))}</option>${KEEP.map(([d,n])=>`<option value="${d}">${tr(n)} ${tr(K('from today','من اليوم'))}</option>`).join('')}</select>
  <button class="btn" data-db="delc" data-id="${c.id}">${tr(DB.arm==='delc'+c.id?K('Tap again to delete class and results','اضغط مجدداً لحذف الصف ونتائجه'):K('Delete class','احذف الصف'))}</button></div></div>`).join('')}
function dbInsHTML(){const t=DB.tok;
 return `${t?`<div class="ccard tok"><p><b>${tr(K('Personal key for','المفتاح الشخصي لـ'))} ${esc(t.name)}</b></p><input readonly id="tokV" value="${esc(t.token)}" dir="ltr"><div class="ctl"><button class="btn go" data-db="copy">${tr(K('Copy','نسخ'))}</button><button class="btn" data-db="tokx">${tr(K('Done','تم'))}</button></div>
 <p class="note">${tr(K('Copy it now and give it to them privately (in person or a secure message). It is not stored and will not be shown again; if it is lost, revoke it and add them again.','انسخه الآن وسلّمه لهم بشكل خاص (شخصياً أو برسالة آمنة). لا يُحفظ ولن يظهر مرة أخرى؛ إن فُقد فألغِه وأضفهم من جديد.'))}</p></div>`:''}
 <div class="ctl"><label style="flex:1">${tr(K('Instructor name','اسم المدرب'))} <input id="niName" maxlength="60"></label><button class="btn go" data-db="ni">${tr(K('Add instructor','أضف مدرباً'))}</button></div>
 ${!DB.ins?`<p class="note">${tr(K('Loading…','جارٍ التحميل…'))}</p>`:DB.ins.length?DB.ins.map(x=>`<div class="ccard"><div class="cch"><b>${esc(x.name)}</b><span class="note">${x.revoked?tr(K('revoked','مُلغى')):tr(K('active','نشط'))}</span></div><p class="note">${tr(K('added','أُضيف'))} ${dLong(x.created)} · ${x.classes} ${tr(K('class(es)','صف'))}</p>
 ${x.revoked?'':`<div class="ctl"><button class="btn" data-db="rev" data-id="${x.id}">${tr(DB.arm==='rev'+x.id?K('Tap again: key stops working','اضغط مجدداً: يتوقف المفتاح'):K('Revoke key','ألغِ المفتاح'))}</button></div>`}</div>`).join(''):`<p class="note">${tr(K('No instructors yet.','لا مدربين بعد.'))}</p>`}`}
const AUDA={'created class':'أنشأ صفاً','replaced join code':'غيّر رمز الانضمام','changed deletion date':'غيّر تاريخ الحذف','deleted a trainee\'s results':'حذف نتائج متدرب','deleted class':'حذف صفاً','added instructor':'أضاف مدرباً','revoked instructor':'ألغى مفتاح مدرب','transferred class':'نقل صفاً','viewed class results':'اطّلع على نتائج صف','viewed legacy class':'اطّلع على صف قديم','deleted legacy class':'حذف صفاً قديماً','trainee deleted own results':'حذف المتدرب نتائجه','class expired and deleted':'انتهى الصف وحُذف','daily clean-up':'التنظيف اليومي','daily backup':'النسخ الاحتياطي اليومي','made a backup':'أنشأ نسخة احتياطية','downloaded a backup':'نزّل نسخة احتياطية','restored class from backup':'استعاد صفاً من نسخة احتياطية'},AUDW={'system':'النظام','admin':'المسؤول','trainee device':'جهاز متدرب'};
function dbAudHTML(){const a=DB.aud,m=a?a.month:new Date().toISOString().slice(0,7);
 return `<div class="ctl"><label>${tr(K('Month','الشهر'))} <input type="month" id="audM" value="${m}"></label></div>${!a?`<p class="note">${tr(K('Loading…','جارٍ التحميل…'))}</p>`:a.rows.length?`<div class="audl">${a.rows.map(r=>`<div><span dir="ltr">${new Date(r.t).toLocaleString(LANG==='ar'?'ar-AE':'en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span><b>${esc(LANG==='ar'&&AUDW[r.actor]||r.actor)}</b><span>${esc(LANG==='ar'&&AUDA[r.action]||r.action)}${r.name?` · ${esc(r.name)}`:''}${r.n!=null?` · ${r.n}`:''}</span></div>`).join('')}</div>`:`<p class="note">${tr(K('Nothing recorded this month.','لا شيء مسجّل هذا الشهر.'))}</p>`}
 <p class="note">${tr(K('Every class view, deletion, code change and key change is recorded. Entries are kept for 24 months.','تُسجَّل كل مشاهدة وحذف وتغيير رمز ومفتاح. تُحفظ السجلات 24 شهراً.'))}</p>`}
function dbBakHTML(){const L=DB.bak;
 return `<p class="note">${tr(K('The server keeps a backup of every class each day for 7 days. Restore a class deleted by mistake, or download a backup to keep it under your own control.','يحتفظ الخادم بنسخة احتياطية لكل الصفوف يومياً لمدة 7 أيام. استعد صفاً حُذف خطأً، أو نزّل نسخة لتحتفظ بها بنفسك.'))}</p>
 <div class="ctl"><button class="btn go" data-db="bnow">${tr(K('Back up now','انسخ الآن'))}</button></div>
 ${!L?`<p class="note">${tr(K('Loading…','جارٍ التحميل…'))}</p>`:L.length?L.map(x=>`<div class="ccard"><div class="cch"><b dir="ltr">${esc(x.key.slice(5))}</b><span class="note">${x.classes} ${tr(K('class(es)','صف'))} · ${x.results} ${tr(K('result(s)','نتيجة'))}</span></div>
 <div class="ctl"><button class="btn" data-db="bdl" data-id="${esc(x.key)}">${tr(K('Download (JSON)','تنزيل (JSON)'))}</button></div>
 ${x.restorable.map(c=>`<div class="ctl"><span style="flex:1">${tr(K('Deleted since:','حُذف منذ ذلك:'))} <b>${esc(c.name)}</b> (${c.n})</span><button class="btn" data-db="brs" data-id="${esc(x.key)}" data-c="${esc(c.id)}">${tr(K('Restore','استعد'))}</button></div>`).join('')}</div>`).join(''):`<p class="note">${tr(K('No backups yet.','لا نسخ احتياطية بعد.'))}</p>`}
 <p class="note">${tr(K('A downloaded backup holds trainee results: store it securely and delete it when no longer needed.','النسخة المنزّلة تحتوي نتائج المتدربين: احفظها بأمان واحذفها عند انتهاء الحاجة إليها.'))}</p>`}
function dbLegHTML(){const L=DB.leg;return `<p class="note">${tr(K('Classes from the old shared class code. Results older than 12 months are deleted automatically.','صفوف من رمز الصف المشترك القديم. تُحذف النتائج الأقدم من 12 شهراً تلقائياً.'))}</p>${!L?`<p class="note">${tr(K('Loading…','جارٍ التحميل…'))}</p>`:L.length?L.map(c=>`<div class="ccard"><div class="cch"><b>${esc(c)}</b></div><div class="ctl"><button class="btn go" data-db="openl" data-id="${esc(c)}">${tr(K('Open','افتح'))}</button><button class="btn" data-db="dell" data-id="${esc(c)}">${tr(DB.arm==='dell'+c?K('Tap again to delete','اضغط مجدداً للحذف'):K('Delete','احذف'))}</button></div></div>`).join(''):`<p class="note">${tr(K('None.','لا يوجد.'))}</p>`}`}
function dbSrvHTML(){
 if(!DB.me)return `<div class="ctl" style="flex-direction:column;align-items:stretch"><label>${tr(K('Your instructor key','مفتاحك كمدرب'))} <input id="dbKey" type="password" value="${esc(dbKey())}" autocomplete="off"></label><button class="btn go" data-db="in">${tr(K('Sign in','تسجيل الدخول'))}</button></div>
  <p class="note">${tr(K('Use the personal key the course administrator gave you. The administrator signs in with the admin key. The key is kept on this device: sign out on a shared device.','استخدم المفتاح الشخصي الذي أعطاك إياه مسؤول الدورة. يدخل المسؤول بمفتاح الإدارة. يُحفظ المفتاح على هذا الجهاز: سجّل الخروج إن كان الجهاز مشتركاً.'))}</p>${DB.loading?`<p class="note">${tr(K('Signing in…','جارٍ الدخول…'))}</p>`:DB.err?`<p class="lfb bad">${esc(DB.err)}</p>`:''}`;
 const adm=DB.me.role==='admin',inCls=DB.view==='class';
 const weak=adm&&DB.me.weakKey?`<p class="lfb bad"><b>${tr(K('The admin key is short. Replace INSTRUCTOR_KEY on Netlify with a random key of at least 20 characters.','مفتاح الإدارة قصير. استبدل INSTRUCTOR_KEY في Netlify بمفتاح عشوائي لا يقل عن 20 خانة.'))}</b></p>`:'';
 const bar=weak+`<div class="dbconn"><span>${tr(K('Signed in','مسجّل'))}: <b>${esc(adm?tr(K('Administrator','المسؤول')):DB.me.name)}</b></span><button class="lnk" data-db="out">${tr(K('Sign out','خروج'))}</button></div>`;
 const views=adm&&!inCls?`<div class="seg">${[['classes',K('Classes','الصفوف')],['inst',K('Instructors','المدربون')],['audit',K('Audit log','سجل التدقيق')],['legacy',K('Older classes','صفوف قديمة')],['backup',K('Backups','النسخ الاحتياطية')]].map(([v,n])=>`<button data-db="view" data-v="${v}" aria-pressed="${DB.view===v}">${tr(n)}</button>`).join('')}</div>`:'';
 const msg=DB.msg?`<p class="lfb ${DB.msg[0]}"><b>${esc(tr(DB.msg[1]))}</b></p>`:'';
 if(inCls){const c=DB.cls;return bar+`<div class="dbconn"><span>${tr(K('Class','الصف'))}: <b>${esc(c?c.name:DB.legacy)}</b>${c?` · <span dir="ltr">${esc(c.join||'')}</span> · ${tr(K('deleted on','تُحذف في'))} ${dLong(c.until)}`:''}${DB.at?` · ${new Date(DB.at).toLocaleTimeString(LANG==='ar'?'ar-AE':'en-GB',{hour:'2-digit',minute:'2-digit'})}`:''}</span><button class="lnk" data-db="load">↻ ${tr(K('Refresh','تحديث'))}</button><button class="lnk" data-db="all">← ${tr(K('All classes','كل الصفوف'))}</button></div>`+msg+
  (DB.loading?`<p class="note">${tr(K('Loading…','جارٍ التحميل…'))}</p>`:DB.err?`<p class="lfb bad">${esc(DB.err)}</p>`:DB.data?dashHTML()+(DB.who&&DB.cls?`<div class="ctl"><button class="btn" data-db="delw">${tr(DB.arm==='delw'?K('Tap again to delete all of this trainee\'s results','اضغط مجدداً لحذف كل نتائج هذا المتدرب'):K('Delete this trainee\'s results','احذف نتائج هذا المتدرب'))}</button></div>`:''):'')}
 return bar+views+msg+(DB.err?`<p class="lfb bad">${esc(DB.err)}</p>`:'')+(DB.view==='inst'?dbInsHTML():DB.view==='backup'?dbBakHTML():DB.view==='audit'?dbAudHTML():DB.view==='legacy'?dbLegHTML():dbClassesHTML())}
function renderDash(){
 const st=$('#dashP')?$('#dashP').scrollTop:0;
 $('#dashBody').innerHTML=`<div class="top"><h2 id="dashH">${tr(K('Class dashboard','لوحة الصف'))} <button class="btn" data-x="close">${tr(K('Close','إغلاق'))}</button></h2>
 <div class="seg"><button data-db="src" data-v="srv" aria-pressed="${DB.src==='srv'}">${tr(K('Class server','خادم الصف'))}</button><button data-db="src" data-v="dev" aria-pressed="${DB.src==='dev'}">${tr(K('This device','هذا الجهاز'))}</button></div></div>
 ${DB.src==='srv'?dbSrvHTML():DB.loading?`<p class="note">${tr(K('Loading…','جارٍ التحميل…'))}</p>`:DB.data?dashHTML():''}`;
 $('#dashP').hidden=false;document.body.style.overflow='hidden';$('#dashP').scrollTop=st;
 clearInterval(DB.timer);if(DB.src==='srv'&&DB.view==='class'&&DB.data&&!DB.err)DB.timer=setInterval(()=>{if($('#dashP').hidden||document.hidden)return;if(!DB.loading)dbLoad(true)},60000)}
function dashOpen(){DB.data=null;DB.err='';DB.who=null;DB.msg=null;DB.arm='';if(DB.src==='dev')return dbLoad();if(DB.me){if(DB.view==='class')return dbLoad();return dbView(DB.view)}renderDash();if(dbKey())dbSignIn()}
async function dbView(v){DB.view=v;DB.err='';DB.who=null;if(v==='classes'){DB.classes=DB.classes||null;renderDash();return dbClasses()}
 if(v==='inst'){renderDash();try{DB.ins=(await man('instructors')).instructors}catch(e){DB.err=dbErrT(e)}return renderDash()}
 if(v==='audit'){DB.aud=null;renderDash();return dbAudit()}
 if(v==='backup'){DB.bak=null;renderDash();try{DB.bak=(await man('backups')).backups}catch(e){DB.err=dbErrT(e)}return renderDash()}
 if(v==='legacy'){DB.leg=null;renderDash();try{DB.leg=(await man('legacy')).cohorts}catch(e){DB.err=dbErrT(e)}return renderDash()}}
async function dbAudit(m){try{DB.aud=await man('audit',m?{month:m}:{})}catch(e){DB.err=dbErrT(e)}renderDash()}
async function dbAct(a,b){const id=b&&b.dataset.id;DB.msg=null;
 try{
  if(a==='nc'){const name=$('#ncName').value.trim();if(!name){DB.msg=['bad',K('Enter a class name.','أدخل اسم الصف.')];return renderDash()}const r=await man('createClass',{name,ids:$('#ncIds').value,days:+$('#ncDays').value});DB.form=0;DB.msg=['ok',K(`Class created. Give trainees this code: ${r.class.join}`,`أُنشئ الصف. أعطِ المتدربين هذا الرمز: ${r.class.join}`)];return dbClasses()}
  if(a==='code'){if(!dbArm('code'+id))return;await man('newCode',{id});DB.msg=['ok',K('New code made. Trainees who already joined must join again with it.','أُنشئ رمز جديد. على المتدربين المنضمين الانضمام مجدداً به.')];return dbClasses()}
  if(a==='delc'){if(!dbArm('delc'+id))return;const r=await man('deleteClass',{id});DB.msg=['ok',K(`Class deleted with ${r.deleted} result(s).`,`حُذف الصف مع ${r.deleted} نتيجة.`)];return dbClasses()}
  if(a==='keep'){const r=await man('extend',{id,days:+b.value});DB.msg=['ok',K(`Results now deleted on ${dLong(r.class.until)}.`,`ستُحذف النتائج الآن في ${dLong(r.class.until)}.`)];return dbClasses()}
  if(a==='open'){DB.cls=(DB.classes||[]).find(c=>c.id===id)||null;DB.legacy=null;DB.view='class';DB.who=null;return dbLoad()}
  if(a==='openl'){DB.legacy=id;DB.cls=null;DB.view='class';DB.who=null;return dbLoad()}
  if(a==='dell'){if(!dbArm('dell'+id))return;const r=await man('deleteLegacy',{cohort:id});DB.msg=['ok',K(`Deleted ${r.deleted} result(s).`,`حُذفت ${r.deleted} نتيجة.`)];return dbView('legacy')}
  if(a==='delw'){if(!dbArm('delw'))return;const r=await man('deleteTrainee',{id:DB.cls.id,who:DB.who==='—'?'':DB.who});DB.msg=['ok',K(`Deleted ${r.deleted} result(s) for ${DB.who}.`,`حُذفت ${r.deleted} نتيجة لـ ${DB.who}.`)];DB.who=null;return dbLoad()}
  if(a==='ni'){const name=$('#niName').value.trim();if(!name){DB.msg=['bad',K('Enter the instructor\'s name.','أدخل اسم المدرب.')];return renderDash()}DB.tok=await man('addInstructor',{name});return dbView('inst')}
  if(a==='bnow'){await man('backupNow');DB.msg=['ok',K('Backup made.','تم النسخ الاحتياطي.')];return dbView('backup')}
  if(a==='bdl'){const j=await man('download',{key:id});const u=URL.createObjectURL(new Blob([JSON.stringify(j)],{type:'application/json'}));const l=document.createElement('a');l.href=u;l.download='march-backup-'+id.slice(5)+'.json';document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(u);l.remove()},1000);return}
  if(a==='brs'){const r=await man('restoreClass',{key:id,id:b.dataset.c});DB.msg=['ok',K(`Restored ${r.class.name} with ${r.class.n} result(s). Class code: ${r.class.join}`,`استُعيد ${r.class.name} مع ${r.class.n} نتيجة. رمز الصف: ${r.class.join}`)];DB.view='classes';return dbClasses()}
  if(a==='rev'){if(!dbArm('rev'+id))return;await man('revoke',{iid:id});DB.msg=['ok',K('Key revoked. Their classes stay, and you can still open them.','أُلغي المفتاح. تبقى صفوفه ويمكنك فتحها.')];return dbView('inst')}
 }catch(e){DB.err=dbErrT(e);renderDash()}}
function dashCSV(){const d=DB.data||[],cols=['type','who','t','k','name','score','dead','cause','tier','lang','input','sim','seed','assess','tqT','txaT','errs','pass','app','cv'];
 const q=v=>{v=Array.isArray(v)?v.join(' '):v==null?'':String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 const csv=[cols.join(',')].concat(d.map(x=>cols.map(c=>q(c==='t'&&x.t?new Date(x.t).toISOString():x[c])).join(','))).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=`march-class-${new Date().toISOString().slice(0,10)}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),500)}
function clsWire(){$('#clsBtn').addEventListener('click',()=>{CL.pend=null;CL.msg=null;CL.arm=0;setTimeout(renderCls,0)});$('#dashBtn').addEventListener('click',()=>setTimeout(dashOpen,0));
 $('#clsP').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='close')return closePk('#clsP');const a=b.dataset.cl;
  if(a==='check')return clCheck();if(a==='back'){CL.pend=null;CL.msg=null;return renderCls()}if(a==='join')return clJoin();if(a==='forget')return clForget();
  if(a==='leave'){CL.set(null);CL.setOut([]);CL.msg=null;CL.st='';return renderCls()}if(a==='sync')return clFlush()});
 $('#clsP').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='clJoin'){e.preventDefault();clCheck()}});
 $('#dashP').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='close')return closePk('#dashP');const a=b.dataset.db;
  if(a==='src'){DB.src=b.dataset.v;DB.data=null;DB.err='';DB.who=null;if(DB.src==='dev')return dbLoad();return dashOpen()}
  if(a==='in')return dbSignIn($('#dbKey').value.trim());if(a==='out')return dbSignOut();
  if(a==='view'){DB.msg=null;DB.tok=null;return dbView(b.dataset.v)}if(a==='all'){DB.data=null;DB.cls=null;DB.legacy=null;DB.msg=null;return dbView('classes')}
  if(a==='ncf'){DB.form=1;DB.msg=null;renderDash();const i=$('#ncName');if(i)i.focus();return}if(a==='ncx'){DB.form=0;return renderDash()}
  if(a==='copy'){const i=$('#tokV');i.select();try{navigator.clipboard.writeText(i.value)}catch(x){try{document.execCommand('copy')}catch(y){}}b.textContent=tr(K('Copied','نُسخ'));return}if(a==='tokx'){DB.tok=null;return renderDash()}
  if(['nc','code','delc','open','openl','dell','delw','ni','rev','bnow','bdl','brs'].includes(a))return dbAct(a,b);
  if(a==='load')return dbLoad(!!DB.data);
  if(a==='who'){DB.who=b.dataset.w;DB.arm='';renderDash();$('#dashP').scrollTop=0;return}if(a==='back'){DB.who=null;DB.arm='';return renderDash()}if(a==='tab'){DB.tab=b.dataset.v;DB.who=null;renderDash();$('#dashP').scrollTop=0;return}if(a==='csv')return dashCSV()});
 $('#dashP').addEventListener('change',e=>{const t=e.target;if(t.dataset.dbk&&t.value)return dbAct('keep',{dataset:{id:t.dataset.dbk},value:t.value});if(t.id==='audM'&&t.value)return dbAudit(t.value);const f=t.dataset.dbf;if(f){DB.f[f]=t.value;return renderDash()}if(t.dataset.dbs){DB.sort=t.value;renderDash()}});
 $('#dashP').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='dbKey'){e.preventDefault();dbSignIn(e.target.value.trim())}});
 clFlush()}
document.addEventListener('click',e=>{const p=e.target.closest('.sub');if(p)p.classList.toggle('open')});
const ACT_UI={q:'',area:'',open:null};
function renderActs(){const q=ACT_UI.q.trim().toLowerCase(),lv=tierLv();
 const rank=a=>{if(!q)return 0;const t=tr(a.k).toLowerCase()+' '+a.k[0].toLowerCase();return t.startsWith(q)?0:new RegExp('(^|[\\s(/])'+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(t)?1:2};
 const xs=FA.filter(a=>faOK(a)&&(!ACT_UI.area||a.a===ACT_UI.area)&&(!q||tr(a.k).toLowerCase().includes(q)||a.k[0].toLowerCase().includes(q))).sort((a,b)=>rank(a)-rank(b)||tr(a.k).localeCompare(tr(b.k),LANG==='ar'?'ar':'en'));
 const tg=a=>a.tgt==='limb'?LIMBS4.map(l=>`<button class="btn" data-fa="${a.id}" data-arg="${l}">${tr(LIMBNM[l])}</button>`).join(''):a.tgt==='side'?['L','R'].map(x=>`<button class="btn" data-fa="${a.id}" data-arg="${x}">${tr(x==='L'?K('Left chest','الصدر الأيسر'):K('Right chest','الصدر الأيمن'))}</button>`).join(''):a.tgt==='sealsite'?['L','R','back'].map(x=>`<button class="btn" data-fa="${a.id}" data-arg="${x}">${tr(x==='L'?K('Left chest','الصدر الأيسر'):x==='R'?K('Right chest','الصدر الأيمن'):K('Back','الظهر'))}</button>`).join(''):'';
 $('#actBody').innerHTML=`<div class="top"><h2 id="actH">${tr(K('Actions','الإجراءات'))} <button class="btn" data-x="close">${tr(K('Close','إغلاق'))}</button></h2></div>
 <input id="actQ" type="search" placeholder="${tr(K('Search actions','ابحث في الإجراءات'))}" value="${esc(ACT_UI.q)}" autocomplete="off">
 <div class="achips"><button data-area="" aria-pressed="${!ACT_UI.area}">${tr(K('All','الكل'))}</button>${FAREA.map(([k,n])=>`<button data-area="${k}" aria-pressed="${ACT_UI.area===k}">${tr(n)}</button>`).join('')}</div>
 <ul class="alist">${xs.map(a=>`<li><button class="arow" data-fa="${a.id}"${a.tgt?` data-open="1" aria-expanded="${ACT_UI.open===a.id}"`:''}><span>${esc(tr(a.k))}</span>${a.tgt?'<em>›</em>':''}</button>${a.tgt&&ACT_UI.open===a.id?`<div class="atg">${tg(a)}</div>`:''}</li>`).join('')||`<li class="note">${tr(K('No matching action.','لا إجراء مطابق.'))}</li>`}</ul>`;
 $('#actP').hidden=false;document.body.style.overflow='hidden'}
function freeWire(){$('#actBtn').addEventListener('click',()=>{ACT_UI.open=null;renderActs();setTimeout(()=>{const i=$('#actQ');if(i&&matchMedia('(pointer:fine)').matches)i.focus()},50)});
 $('#mistBtn').addEventListener('click',()=>freeRun('mist'));
 $('#actP').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='close')return closePk('#actP');
  if(b.dataset.area!=null){ACT_UI.area=b.dataset.area;return renderActs()}
  if(b.dataset.open&&!b.dataset.arg){ACT_UI.open=ACT_UI.open===b.dataset.fa?null:b.dataset.fa;return renderActs()}
  if(b.dataset.fa){closePk('#actP');const a=FAI[b.dataset.fa];freeRun(b.dataset.fa,b.dataset.arg,a&&a.id==='tq'?(S.phase==='CUF'?'high':'above'):undefined)}});
 $('#actP').addEventListener('input',e=>{if(e.target.id==='actQ'){ACT_UI.q=e.target.value;const pos=e.target.selectionStart;renderActs();const i=$('#actQ');i.focus();try{i.setSelectionRange(pos,pos)}catch(_){}}});
 const g=$('#guide');try{const v=localStorage.getItem('march-guide');if(v&&[...g.options].some(o=>o.value===v))g.value=v}catch(e){}
 g.addEventListener('change',()=>{try{localStorage.setItem('march-guide',g.value)}catch(e){}if(!S||!S.run)newRun()});
 document.addEventListener('click',e=>{if(e.target.closest('#lgEn,#lgAr')&&!$('#actP').hidden)setTimeout(renderActs,40)})}
function tutWire(){$('#tutBtn').addEventListener('click',()=>{renderTut();$('#tutP').hidden=false;document.body.style.overflow='hidden'});
 $('#tutP').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='close')return closePk('#tutP');if(b.dataset.tab){$('#tutP').dataset.tab=b.dataset.tab;return renderTut()}if(b.dataset.ch!=null)startLesson(+b.dataset.ch)});
 $('#lesPanel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.l,ch=LES[LS.ch];
  if(a==='exit')return endLesson();
  if(a==='play'){LS.playing=!LS.playing;if(LS.playing)lesSay();else lesStop();return renderLesson()}
  if(a==='prev'){LS.playing=true;return lesGo(Math.max(0,LS.st-1),true)}
  if(a==='next'){LS.playing=true;if(LS.st<ch.steps.length-1)return lesGo(LS.st+1,true);return lesQuiz(0)}
  if(a==='cc'){LS.cc=!LS.cc;return renderLesson()}
  if(a==='ans'){LS.qa=+b.dataset.i;if(LS.q===ch.q.length-1)tutMark(ch.id);return renderLesson()}
  if(a==='nq')return lesQuiz(LS.q+1);
  if(a==='nch'){LS.ch++;LS.playing=true;LS.q=-1;lesStage(0);return lesSay()}
  if(a==='prac')return endLesson(ch.practice)})}

function stressWire(){
 const sel=$('#stress'),nt=$('#night');if(sel){sel.value=STR.lvl;sel.addEventListener('change',()=>{STR.lvl=sel.value;try{localStorage.setItem('march-stress',STR.lvl)}catch(e){}if(STR.lvl!=='off'){const ac=stressAC();if(ac&&ac.state!=='running')ac.resume()}})}
 if(nt){nt.checked=!!STR.night;nt.addEventListener('change',()=>{STR.night=nt.checked?1:0;try{localStorage.setItem('march-night',STR.night?'1':'0')}catch(e){}applyNight()})}applyNight();
 const unlock=()=>{if(STR.lvl!=='off'){const ac=stressAC();if(ac&&ac.state!=='running')ac.resume()}};document.addEventListener('touchend',unlock,{passive:true});document.addEventListener('click',unlock);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-rd]');if(b)radioAnswer(b.dataset.rd);{const c=e.target.closest('[data-ics]');if(c)icsReminder(c.dataset.ics)}});
 setInterval(stressTick,250)}


