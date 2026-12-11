// ---------- spaced repetition: what to train next ----------
const DAY=864e5,IVL=[3,7,14,30,60];
function caseHist(w){const by={};for(const x of RES){if(w&&x.who!==w)continue;if(!SCN[x.k])continue;(by[x.k]=by[x.k]||[]).push(x)}for(const k in by)by[k].sort((a,b)=>a.t-b.t);return by}
function reviewInfo(xs){const last=xs[xs.length-1];let streak=0;for(let i=xs.length-1;i>=0&&xs[i].score>=85;i--)streak++;const ivl=last.score<85?1:IVL[Math.min(streak-1,IVL.length-1)];return {last,streak,ivl,dueAt:last.t+ivl*DAY,due:Date.now()>=last.t+ivl*DAY,best:Math.max(...xs.map(x=>x.score))}}
// Weakest MARCH step from recent runs (phase scores), the cases that exercise each step, and the repeated mistake.
const PHCASE={M:f=>(f.limbs&&f.limbs.length)||f.junc||f.dressBleed,A:f=>f.obstructs||f.vomit||f.airway==='unresponsive',R:f=>f.chest||f.ptx||f.exit,C:f=>f.shock||f.internal||f.binder,H:f=>f.tbi||f.eye||f.spine,P:f=>f.fracture||f.evis||f.burn,E:f=>f.chest||f.shock||f.tbi};
function recentRuns(w,n){return RES.filter(x=>(!w||x.who===w)&&SCN[x.k]&&!x.assess).slice(-(n||10))}
function phaseFocus(w){const rs=recentRuns(w,10).filter(x=>x.ph);if(rs.length<3)return null;let best=null;
 for(const [p] of PH){const v=rs.map(x=>x.ph[p]).filter(v=>typeof v==='number');if(v.length<3)continue;const m=v.reduce((a,b)=>a+b,0)/v.length;if(m<.8&&(!best||m<best.m))best={p,m,n:v.length}}return best}
function repeatErr(w){const c={};for(const x of recentRuns(w,10))for(const e of new Set(x.errs||[]))if(!['JUNC_DONE','SEAL_CHECK','TQ_REASSESS_WARN','TQ_FAIL','ARREST','TQ_6H','FREE_NUDGE'].includes(e))c[e]=(c[e]||0)+1;
 const top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(!top||top[1]<2)return null;const lab=SHORT[top[0]]||(RULES[top[0]]&&RULES[top[0]].say);return lab?{id:top[0],n:top[1],lab}:null}
function nextDue(w){const by=caseHist(w);let n=null;for(const k in by){const r=reviewInfo(by[k]);if(r.dueAt>Date.now()&&(!n||r.dueAt<n.at))n={k,at:r.dueAt}}return n}
function icsReminder(w){const n=nextDue(w);if(!n)return;const d=new Date(n.at);d.setHours(18,0,0,0);const z=x=>String(x).padStart(2,'0'),f=t=>t.getUTCFullYear()+z(t.getUTCMonth()+1)+z(t.getUTCDate())+'T'+z(t.getUTCHours())+z(t.getUTCMinutes())+'00Z',e=new Date(d.getTime()+20*6e4);
 const title=tr(K('MARCH practice: ','تدريب MARCH: '))+tr(SCN[n.k].name),body=tr(K('Open the MARCH simulator and review this case. https://dralhantoobi-creator.github.io/march-voice-sim/','افتح محاكي MARCH وراجع هذه الحالة. https://dralhantoobi-creator.github.io/march-voice-sim/'));
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MARCH simulator//EN','BEGIN:VEVENT','UID:march-'+n.at+'@march-voice-sim','DTSTAMP:'+f(new Date()),'DTSTART:'+f(d),'DTEND:'+f(e),'SUMMARY:'+title.replace(/[,;]/g,' '),'DESCRIPTION:'+body.replace(/[,;]/g,' '),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+title.replace(/[,;]/g,' '),'TRIGGER:-PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='march-practice.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
function planHTML(w){const re=repeatErr(w),pf=phaseFocus(w),nd=nextDue(w);if(!re&&!pf&&!nd)return '';
 return `<div class="plan">${pf?`<p><b>${tr(K('Focus','التركيز'))}:</b> ${tr(COACH[pf.p]||K('',''))}</p>`:''}${re?`<p><b>${tr(K('Repeated mistake','خطأ متكرر'))}:</b> ${esc(tr(re.lab))} (${re.n} ${tr(K('times in your last 10 runs','مرات في آخر 10 محاولات'))})</p>`:''}
 ${nd?`<p><b>${tr(K('Next review','المراجعة التالية'))}:</b> ${esc(tr(SCN[nd.k].name))}, ${new Date(nd.at).toLocaleDateString(LANG==='ar'?'ar-AE':'en-GB',{weekday:'short',day:'numeric',month:'short'})} <button class="lnk" data-ics="${esc(w||'')}">${tr(K('Add a reminder to my calendar','أضف تذكيراً إلى تقويمي'))}</button></p>`:''}</div>`}
function suggest(w){const by=caseHist(w),now=Date.now(),lv=k=>LIBLV[codeOf(k)]||'I',grp=k=>(CGROUPS.find(([g])=>g!=='U'&&g.includes(codeOf(k)[0]))||[])[0];
 const lib=Object.keys(SCN).filter(k=>!k.startsWith('u_'));const done=Object.keys(by);
 const good=l=>new Set(done.filter(k=>lv(k)===l&&reviewInfo(by[k]).best>=85)).size;
 const unlocked=new Set(['B']);if(good('B')>=3||done.some(k=>lv(k)==='I'))unlocked.add('I');if(good('I')>=3||done.some(k=>lv(k)==='A'))unlocked.add('A');
 const out=[],add=(k,kind,why)=>{if(k&&!out.some(o=>o.k===k)&&out.length<3)out.push({k,kind,why})};
 const due=done.map(k=>({k,...reviewInfo(by[k])})).filter(x=>x.due).sort((a,b)=>(a.last.score-b.last.score)||(a.dueAt-b.dueAt));
 const pf=phaseFocus(w);if(pf){const cand=lib.filter(k=>PHCASE[pf.p](SCN[k].f||{})&&unlocked.has(lv(k))).sort((a,b)=>(by[a]?reviewInfo(by[a]).best:-1)-(by[b]?reviewInfo(by[b]).best:-1)||'BIA'.indexOf(lv(a))-'BIA'.indexOf(lv(b)));
  const pick=cand.find(k=>!by[k])||cand[0];if(pick)out.push({k:pick,kind:'phase',why:[`Your weakest step: ${pf.p} (${SECNAME[pf.p][0]}), ${Math.round(pf.m*100)}% over your last ${pf.n} runs`,`أضعف خطوة لديك: ${pf.p} (${SECNAME[pf.p][1]})، ${Math.round(pf.m*100)}% في آخر ${pf.n} محاولات`]})}
 for(const d of due.slice(0,2))add(d.k,'due',d.last.score<85?[`Last score ${d.last.score} — try it again`,`آخر درجة ${d.last.score} — أعد المحاولة`]:[`Scored ${d.last.score}; review now to keep it (every ${d.ivl} days)`,`الدرجة ${d.last.score}؛ راجعها الآن للحفاظ عليها (كل ${d.ivl} أيام)`]);
 const gs=CGROUPS.filter(([g])=>g!=='U').map(([g,gn])=>{const ks=done.filter(k=>grp(k)===g);const m=ks.length?ks.reduce((a,k)=>a+by[k][by[k].length-1].score,0)/ks.length:null;return {g,gn,m,n:ks.length}});
 const weak=gs.filter(x=>x.m!=null&&x.m<85).sort((a,b)=>a.m-b.m)[0];
 const fresh=g=>lib.filter(k=>grp(k)===g&&!by[k]&&unlocked.has(lv(k))).sort((a,b)=>'BIA'.indexOf(lv(a))-'BIA'.indexOf(lv(b))||codeNum(codeOf(a))-codeNum(codeOf(b)))[0];
 if(weak)add(fresh(weak.g)||due.find(d=>grp(d.k)===weak.g)&&due.find(d=>grp(d.k)===weak.g).k,'weak',[`Your weakest area: ${weak.gn[0]} (mean ${Math.round(weak.m)})`,`أضعف مجال لديك: ${weak.gn[1]} (المتوسط ${Math.round(weak.m)})`]);
 const top=unlocked.has('A')?'A':unlocked.has('I')?'I':'B';
 const untried=gs.slice().sort((a,b)=>a.n-b.n);
 for(const x of untried){if(out.length>=3)break;const k=lib.filter(k=>grp(k)===x.g&&!by[k]&&lv(k)===top).sort((a,b)=>codeNum(codeOf(a))-codeNum(codeOf(b)))[0]||fresh(x.g);
  if(k)add(k,'new',x.n?[`Next ${LVNAME[lv(k)][0].toLowerCase()} case in ${x.gn[0]}`,`الحالة التالية (${LVNAME[lv(k)][1]}) في ${x.gn[1]}`]:[`Not tried yet: ${x.gn[0]}`,`لم تُجرَّب بعد: ${x.gn[1]}`])}
 const nextLv=!unlocked.has('I')?['I',3-good('B')]:!unlocked.has('A')?['A',3-good('I')]:null;
 return {list:out,dueSet:new Set(due.map(d=>d.k)),unlocked:[...unlocked],next:nextLv}}
function suggestHTML(w,compact){const s=suggest(w);if(!s.list.length)return '';
 const kindLbl={due:K('Review due','مراجعة مستحقة'),weak:K('Weak area','مجال ضعيف'),new:K('New','جديدة'),phase:K('Weakest step','أضعف خطوة')};
 return `<h3>${tr(K('Suggested next','المقترح التالي'))}${w?' — '+esc(w):''}</h3><div class="cards">${s.list.map(x=>{const sc=SCN[x.k];return `<button class="cc" data-k="${x.k}" data-sg="1" style="border-color:${x.kind==='due'?'var(--amb)':x.kind==='weak'||x.kind==='phase'?'var(--red)':'var(--line)'}"><b>${esc(tr(sc.name))}</b><span class="meta"><span class="code">${codeOf(x.k)}</span><span>${tr(kindLbl[x.kind])}</span></span><span style="font-size:13.5px">${esc(tr(x.why))}</span></button>`}).join('')}</div>${planHTML(w)}
 ${s.next&&!compact?`<p class="note">${tr(s.next[0]==='I'?[`Intermediate cases unlock after ${Math.max(0,s.next[1])} more basic case${s.next[1]===1?'':'s'} scored 85 or more.`,`تُفتح الحالات المتوسطة بعد ${Math.max(0,s.next[1])} حالة أساسية أخرى بدرجة 85 أو أكثر.`]:[`Advanced cases unlock after ${Math.max(0,s.next[1])} more intermediate case${s.next[1]===1?'':'s'} scored 85 or more.`,`تُفتح الحالات المتقدمة بعد ${Math.max(0,s.next[1])} حالة متوسطة أخرى بدرجة 85 أو أكثر.`])} ${tr(K('All cases stay open to choose.','تبقى كل الحالات متاحة للاختيار.'))}</p>`:''}`}


