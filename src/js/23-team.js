// ---------- team mode: lead medic + second medic on two phones ----------
const TEAMSECS=['C','H','P'],MIRROR=['tqs','seal','decomp','ndc','npa','cric','binder','access','mon','hypo','blood','splint','eyeS','press','jctl','o2','dressed','suct','txa','cool','secondDone','buddy','crushDone','phase','marks','first','evacReq','headDr','smr','pdress','circ'];
const TEAM={role:null,code:null,es:null,partner:null,st:null,last:0,timer:null,name:''};
const tTopic=d=>`march-team-${TEAM.code}-${d}`;
const isMine=n=>{const s=N[n]&&N[n].sec;return TEAMSECS.includes(s)};
const teamWait=()=>TEAM.role==='host'&&TEAM.partner&&S&&N[S.node]&&isMine(S.node)&&!S.pend&&!/^(end|dead)$/.test(S.node);
const partnerTurn=()=>TEAM.role==='partner'&&TEAM.st&&isMine(TEAM.st.node)&&!TEAM.st.dead&&!TEAM.st.done;
function teamState(){const v=phys(),m={};for(const k of MIRROR)if(S[k]!==undefined)m[k]=S[k];
 const lp=(S.loops||[]).slice(-1)[0];
 return {type:'st',k:S.k,id:S.id,node:S.node,t:S.t,dead:!!(S.ph&&S.ph.dead),done:!!S.done,run:!!S.run,phys:v,w:wounds().slice(0,9),m,score:S.score?S.score.total:null,loop:lp?{k:lp.k,ack:!!lp.ack}:null,alert:S.alert&&Date.now()-S.alert.at<6000?S.alert.msg:null}}
function teamPub(force){if(TEAM.role!=='host'||!TEAM.partner||!S)return;const now=Date.now();if(!force&&now-TEAM.last<600){clearTimeout(TEAM.pt);TEAM.pt=setTimeout(()=>teamPub(1),650);return}TEAM.last=now;relayPub(tTopic('h'),teamState())}
function teamAck(){const lp=(S.loops||[]).filter(l=>!l.ack).slice(-1)[0];if(!lp)return false;lp.ack=Date.now();log('MEDIC',K('Lead: “Copy.”','القائد: “تم.”'));beep(990,.07);teamPub(1);return true}
function teamFromPartner(m){if(m.type==='hi'){const first=!TEAM.partner;TEAM.partner=m.name||'Medic 2';if(first&&S)log('SYS',[`${TEAM.partner} joined as second medic.`,`انضم ${TEAM.partner} مسعفاً ثانياً.`]);renderTeamP();if(S){render();teamPub(1)}return}
 if(m.type==='ans'){if(!S||S.node!==m.node||S.pend)return teamPub(1);const n=N[S.node],o=(n.o||[]).find(o=>o.k[0]===m.k);if(!o)return teamPub(1);
  if(!S.run)start(true);log('MEDIC',[`${TEAM.partner||'Medic 2'}: “${o.k[0]}”`,`${TEAM.partner||'المسعف 2'}: “${o.k[1]}”`]);(S.loops=S.loops||[]).push({k:o.k,at:Date.now(),t:S.t,ack:null,rem:0});
  speak([`${TEAM.partner||'Medic 2'}: ${o.k[0]}. Say copy.`,`${TEAM.partner||'المسعف 2'}: ${o.k[1]}. قل: تم.`],1);TEAM.fromPartner=1;try{commit(o)}finally{TEAM.fromPartner=0}teamPub(1)}}
function teamFromHost(m){if(m.type!=='st')return;const prev=TEAM.st;TEAM.st=m;
 if(!S||S.k!==m.k||TEAM.hid!==m.id){TEAM.hid=m.id;const s=$('#scn');if(s.value!==m.k){s.value=m.k}newRun();S.run=false}
 S.run=false;S.node=m.node;S.t=m.t;for(const k in m.m)S[k]=m.m[k];if(m.dead&&S.ph)S.ph.dead=S.ph.dead||{cause:'bleed'};S.done=m.done;
 render();renderLive();
 if(partnerTurn()&&(!prev||prev.node!==m.node)){speak(PS(N[m.node]),1);beep(880,.08)}
 renderTeamBar()}
function renderTeamBar(){const el=$('#teamBar');if(!el)return;if(!TEAM.role||!TEAM.es){el.hidden=true;return}el.hidden=false;
 if(TEAM.role==='host'){const lp=(S&&S.loops||[]).filter(l=>!l.ack).slice(-1)[0];el.innerHTML=`<b>${tr(K('Team','الفريق'))}</b> · ${TEAM.partner?esc(TEAM.partner)+' '+tr(K('connected','متصل')):tr(K('waiting for the second medic…','بانتظار المسعف الثاني…'))}${lp?` · <span style="color:var(--amb);font-weight:700">${tr(K('Say “copy”','قل “تم”'))}</span> <button class="btn" data-tm="copy">${tr(K('Copy','تم'))}</button>`:''}`;return}
 const s=TEAM.st;el.innerHTML=!s?tr(K('Joined. Waiting for the lead medic to start a case…','انضممت. بانتظار القائد لبدء حالة…')):s.dead?tr(K('The casualty has died.','توفي المصاب.')):s.done?tr([`Handed over. Team score ${s.score??'–'}.`,`سُلّم المصاب. درجة الفريق ${s.score??'–'}.`]):partnerTurn()?`<b style="color:var(--ok)">${tr(K('Your task','مهمتك'))}</b>${s.loop&&!s.loop.ack?' · '+tr(K('waiting for the lead’s “copy”','بانتظار “تم” من القائد')):''}`:`${tr(K('Lead medic is working','القائد يعمل'))}${s.loop&&s.loop.ack?' · '+tr(K('lead: “copy”','القائد: “تم”')):''}`}
function teamHost(){TEAM.role='host';TEAM.code=TEAM.code||newCode();TEAM.es=relaySub(tTopic('p'),teamFromPartner);TEAM.timer=setInterval(()=>{if(!S)return;
  for(const l of (S.loops||[])){if(!l.ack&&!l.rem&&Date.now()-l.at>10000){l.rem=1;speak(K('Lead: acknowledge your second medic. Say copy.','القائد: أكّد لمسعفك الثاني. قل: تم.'),1)}}
  renderTeamBar();if(Date.now()-TEAM.last>8000)teamPub(1)},1000);renderTeamP();renderTeamBar()}
function teamJoin(code,name){TEAM.role='partner';TEAM.code=code.toUpperCase();TEAM.name=name;TEAM.es=relaySub(tTopic('h'),teamFromHost);const hi=()=>relayPub(tTopic('p'),{type:'hi',name});TEAM.es.onopen=hi;setTimeout(hi,1500);TEAM.timer=setInterval(()=>{if(!TEAM.st)hi()},6000);renderTeamP();renderTeamBar()}
function teamLeave(){if(TEAM.es)TEAM.es.close();clearInterval(TEAM.timer);Object.assign(TEAM,{role:null,code:null,es:null,partner:null,st:null});renderTeamP();renderTeamBar();if(S)render()}
const teamURL=()=>`${location.origin}${location.pathname}?team=${TEAM.code}${new URLSearchParams(location.search).get('relay')?'&relay='+encodeURIComponent(RELAY()):''}`;
function renderTeamP(){const el=$('#teamP');if(!el)return;
 el.innerHTML=`<div class="top"><h2>${tr(K('Team mode','وضع الفريق'))} <button class="btn" data-tm="close">${tr(K('Close','إغلاق'))}</button></h2></div>
 <p>${tr(K('Two medics, one casualty, two phones. The lead medic’s phone runs the case and handles care under fire, bleeding, airway, breathing and evacuation. The second medic’s phone takes the circulation, hypothermia and head, and PAWS steps (access, TXA, blood, warming, pain, antibiotics, splints). Every report from the second medic must be acknowledged by the lead with “copy” within 10 seconds.','مسعفان ومصاب واحد وهاتفان. يدير هاتف القائد الحالة ويتولى الرعاية تحت النيران والنزيف ومجرى الهواء والتنفس والإخلاء. ويتولى هاتف المسعف الثاني خطوات الدورة الدموية والحرارة والرأس وPAWS (الخط الوريدي، TXA، الدم، التدفئة، الألم، المضادات، الجبائر). ويجب أن يؤكد القائد كل بلاغ من المسعف الثاني بقول “تم” خلال 10 ثوانٍ.'))}</p>
 ${TEAM.role==='host'?`<p>${tr(K('Team code','رمز الفريق'))}</p><div class="icode">${TEAM.code}</div><p><span class="dot ${TEAM.partner?'on':''}"></span>${TEAM.partner?esc(TEAM.partner)+' '+tr(K('connected. Choose a case and press Run.','متصل. اختر حالة واضغط تشغيل.')):tr(K('Waiting for the second medic to join…','بانتظار انضمام المسعف الثاني…'))}</p>
  <p style="word-break:break-all;font-size:14px">${esc(teamURL())}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn go" data-tm="share">${tr(K('Send link to second medic','أرسل الرابط للمسعف الثاني'))}</button><button class="btn" data-tm="leave">${tr(K('End team','إنهاء الفريق'))}</button></div>`
 :TEAM.role==='partner'?`<p><span class="dot ${TEAM.st?'on':''}"></span>${TEAM.st?tr(K('Connected to the lead medic.','متصل بالقائد.')):tr([`Joining team ${TEAM.code}…`,`جارٍ الانضمام إلى الفريق ${TEAM.code}…`])}</p><button class="btn" data-tm="leave">${tr(K('Leave team','مغادرة الفريق'))}</button>`
 :`<h3>${tr(K('Lead medic','القائد'))}</h3><button class="btn go" data-tm="host">${tr(K('Create a team','أنشئ فريقاً'))}</button>
  <h3>${tr(K('Second medic','المسعف الثاني'))}</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="tmName" placeholder="${esc(tr(K('Your name','اسمك')))}" value="${esc(who())}" style="flex:1 1 140px;min-height:44px;padding:0 10px;border:1px solid var(--line);border-radius:10px;background:var(--pan);color:var(--ink);font:16px var(--body)"><input id="tmCode" placeholder="${esc(tr(K('Team code','رمز الفريق')))}" maxlength="8" autocapitalize="characters" style="width:11ch;min-height:44px;padding:0 10px;border:1px solid var(--line);border-radius:10px;background:var(--pan);color:var(--ink);font:700 18px var(--cond)"><button class="btn" data-tm="join">${tr(K('Join','انضمام'))}</button></div>`}
 <p class="note">${tr(K('Both phones need internet. Messages pass through the same relay as the instructor link.','يحتاج الهاتفان إلى الإنترنت. تمر الرسائل عبر الوسيط نفسه المستخدم في رابط المدرب.'))}</p>`}
function teamPads(){if(!S||!TEAM.role||!TEAM.es)return;const pads=$('#pads');if(!pads)return;
 if(teamWait())pads.innerHTML=`<div class="coach" style="grid-column:1/-1">${tr([`${TEAM.partner||'Medic 2'}'s task. Wait for the report, then say “copy”.`,`مهمة ${TEAM.partner||'المسعف 2'}. انتظر البلاغ ثم قل “تم”.`])} <button class="btn" data-tm="take">${tr(K('Take over','تولَّ المهمة'))}</button></div>`;
 else if(TEAM.role==='partner'&&!partnerTurn())pads.innerHTML=`<div class="coach" style="grid-column:1/-1">${tr(K('The lead medic is on this step. Watch the casualty and get ready.','القائد يتولى هذه الخطوة. راقب المصاب واستعد.'))}</div>`;renderTeamBar()}
function teamWire(){
 $('#teamBtn').addEventListener('click',()=>{renderTeamP();$('#teamP').hidden=false;document.body.style.overflow='hidden'});
 document.addEventListener('click',async e=>{const b=e.target.closest('[data-tm]');if(!b)return;const x=b.dataset.tm;
  if(x==='take'){TEAM.partner=null;renderTeamBar();return render()}if(x==='close')return closePk('#teamP');if(x==='host')return teamHost();if(x==='leave')return teamLeave();if(x==='copy'){teamAck();return renderTeamBar()}
  if(x==='join'){const c=($('#tmCode').value||'').trim(),n=($('#tmName').value||'').trim()||'Medic 2';if(c.length>=6){closePk('#teamP');teamJoin(c,n)}}
  if(x==='share'){const u=teamURL();try{if(navigator.share){await navigator.share({title:'MARCH simulator — team',text:`Team code ${TEAM.code}`,url:u});return}}catch(err){return}try{await navigator.clipboard.writeText(u);b.textContent=tr(K('Link copied','نُسخ الرابط'))}catch(err){}}});
 const q=new URLSearchParams(location.search).get('team');if(q){TEAM.code=q.toUpperCase();renderTeamP();$('#teamP').hidden=false;setTimeout(()=>{const c=$('#tmCode');if(c)c.value=TEAM.code},0)}}

function pickerWire(){
 $('#pickBtn').addEventListener('click',openPicker);$('#resBtn').addEventListener('click',openResults);
 $('#picker').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.x==='close')return closePk('#picker');
  if(b.dataset.lv!=null){PK.lv=b.dataset.lv;return renderPicker()}
  if(b.dataset.todo){PK.todo=PK.todo?0:1;return renderPicker()}
  if(b.dataset.k){const s=$('#scn');s.value=b.dataset.k;s.dispatchEvent(new Event('change'));closePk('#picker');showCase()}});
 $('#picker').addEventListener('input',e=>{if(e.target.id==='pkQ'){PK.q=e.target.value;const pos=e.target.selectionStart;renderPicker();const i=$('#pkQ');i.focus();try{i.setSelectionRange(pos,pos)}catch(err){}}
  if(e.target.id==='pkWho'){try{localStorage.setItem('march-trainee',e.target.value.trim())}catch(err){}}});
 $('#picker').addEventListener('change',e=>{if(e.target.id==='pkWho')renderPicker()});
 $('#results').addEventListener('click',e=>{const c=e.target.closest('[data-sg]');if(c){closePk('#results');const s=$('#scn');s.value=c.dataset.k;s.dispatchEvent(new Event('change'));showCase()}});
 $('#results').addEventListener('change',e=>{if(e.target.id==='rvWho'){RV.who=e.target.value;RV.clr=0;renderResults()}});
 $('#results').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.x==='close')return closePk('#results');
  if(b.dataset.x==='csv'){const blob=new Blob(['﻿'+resultsCSV()],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`march-results-${new Date().toISOString().slice(0,10)}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
  if(b.dataset.x==='clr'){if(RV.clr){RES=[];saveRes();RV.clr=0}else{RV.clr=1;setTimeout(()=>{if(RV.clr){RV.clr=0;if(!$('#results').hidden)renderResults()}},4000)}renderResults()}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#picker').hidden)closePk('#picker');if(!$('#results').hidden)closePk('#results')}});
}

let HIST=[];try{HIST=JSON.parse(localStorage.getItem('march-hist')||'[]')}catch(e){}
N.free={sec:'FREE',hold:1,sp:K('Treat the casualty. Use the kit, the action list, or say what you do.','عالج المصاب. استخدم الحقيبة أو قائمة الإجراءات أو قل ما تفعله.'),p:K('Unguided: treat the casualty in the order you judge right. Use the kit on the casualty, Actions, or say what you do.','بدون توجيه: عالج المصاب بالترتيب الذي تراه صحيحاً. استخدم الحقيبة على المصاب أو الإجراءات أو قل ما تفعله.'),get o(){return S&&S.free?freeOpts():[]}};
