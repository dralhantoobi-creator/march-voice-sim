/* --- natural speech output --- */
const VPREF={ar:['ar-ae','ar-sa','ar-001','ar-kw','ar-qa','ar-bh','ar-om','ar-eg','ar'],en:['en-us','en-gb','en-au','en-in','en']};
function voicesFor(l){try{return speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().replace('_','-').startsWith(l))}catch(e){return []}}
const NOVELTY=/\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|junior|kathy|organ|pipe organ|princess|ralph|superstar|trinoids|whisper|wobble|zarvox|fred|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley)\b/;
function hq(v){return /premium|enhanced|neural|natural|wavenet|studio|siri/.test((v.name+' '+v.voiceURI).toLowerCase())}
function vScore(v,l){const n=(v.name+' '+v.voiceURI).toLowerCase(),lg=v.lang.toLowerCase().replace('_','-');let s=0;const i=VPREF[l].findIndex(p=>lg.startsWith(p));s+=i<0?0:(VPREF[l].length-i);if(hq(v))s+=12;if(v.default)s+=6;if(/google/.test(n))s+=4;if(/samantha|karen|daniel|moira|tessa|majed|maged|laila|tarik/.test(n))s+=3;if(/compact|eloquence|espeak|robot/.test(n))s-=8;if(NOVELTY.test(n))s-=60;return s}
function vGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function vSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function pickVoice(){const vs=voicesFor(LANG);if(!vs.length)return null;const id=vGet('march-voice-'+LANG);const c=id&&vs.find(v=>v.voiceURI===id);if(c)return c;if(LANG==='en')return vs[0];const best=vs.filter(v=>!NOVELTY.test((v.name+' '+v.voiceURI).toLowerCase())).sort((a,b)=>vScore(b,LANG)-vScore(a,LANG))[0];return best&&hq(best)?best:null}
const vRate=()=>{const r=vGet('march-rate-'+LANG);return r?+r:(LANG==='ar'?.95:1.08)};
function spT(sec,ar){sec=Math.round(sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60,p=[];
 if(ar){const w=(n,one,two,few,many)=>n===1?one:n===2?two:n<=10?n+' '+few:n+' '+many;
  if(h)p.push(w(h,'ساعة واحدة','ساعتين','ساعات','ساعة'));if(m)p.push(w(m,'دقيقة واحدة','دقيقتين','دقائق','دقيقة'));if(s)p.push(w(s,'ثانية واحدة','ثانيتين','ثوانٍ','ثانية'));return p.length?p.join(' و'):'صفر'}
 if(h)p.push(h+(h===1?' hour':' hours'));if(m)p.push(m+(m===1?' minute':' minutes'));if(s)p.push(s+(s===1?' second':' seconds'));return p.length?p.join(' '):'zero'}
function sayText(t){
 const ar=LANG==='ar';if(!ar)return String(t);
 t=String(t).replace(/\s*\([^)]*\)/g,'');
 t=t.replace(/(\d+):(\d{2}):(\d{2})/g,(x,h,m,s)=>spT(+h*3600+ +m*60+ +s,ar)).replace(/(\d{1,2}):(\d{2})/g,(x,m,s)=>spT(+m*60+ +s,ar));
 t=t.replace(/(\d+) س (\d+) د/g,(x,h,m)=>spT(+h*3600+ +m*60,true)).replace(/(\d+) h (\d+) min/g,(x,h,m)=>spT(+h*3600+ +m*60,false));
 const A=ar?[[/TXA/g,'تي إكس إيه'],[/SpO2/g,'تشبع الأكسجين'],[/MARCH/g,'مارتش'],[/GCS/g,'غلاسكو'],[/DD1380/g,'بطاقة الإصابة'],[/\bIV\b/g,'الوريد'],[/\bIO\b/g,'داخل العظم'],[/NPA/g,'الأنبوب الأنفي'],[/%/g,' بالمئة'],[/×/g,' مرات ']]
  :[[/TXA/g,'T X A'],[/SpO2/g,'oxygen saturation'],[/\bIV\b/g,'I V'],[/\bIO\b/g,'I O'],[/NPA/g,'nasal airway'],[/GCS/g,'G C S'],[/×/g,' times ']];
 for(const [r,s] of A)t=t.replace(r,s);
 return t.replace(/["“”«»]/g,'').replace(/\s*[·—–]\s*/g,ar?'، ':', ').replace(/\s+/g,' ').trim();
}
function chunks(t){const p=t.split(/(?<=[.!?؟؛])\s+/).filter(Boolean),out=[];for(const s of p){if(out.length&&out[out.length-1].length<14)out[out.length-1]+=' '+s;else out.push(s)}return out.length?out:[t]}
function fillVoices(){
 const sel=$('#vsel');if(!sel)return;const vs=voicesFor(LANG).filter(v=>!NOVELTY.test((v.name+' '+v.voiceURI).toLowerCase())).sort((a,b)=>LANG==='en'?0:vScore(b,LANG)-vScore(a,LANG)),id=vGet('march-voice-'+LANG)||'';
 sel.innerHTML=`<option value="">${tr(K('Original voice','الصوت الافتراضي للهاتف'))}</option>`+vs.map(v=>`<option value="${esc(v.voiceURI)}"${v.voiceURI===id?' selected':''}>${esc(v.name)} · ${esc(v.lang)}</option>`).join('');
 $('#vrate').value=vRate();$('#vrv').textContent=(+vRate()).toFixed(2)+'×';
 const best=pickVoice();
 $('#vnote').textContent=tr(!vs.length?(LANG==='ar'?K('','لا يوجد صوت عربي مثبت في هذا الجهاز. ثبّت صوتاً عربياً (انظر أدناه) ثم أعد فتح التطبيق.'):K('No English voice is installed on this device.','')):K('',''))+' '+tr(LANG==='ar'?K('','لصوت عربي أكثر طبيعية: في آيفون الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات ← العربية، ثم نزّل صوتاً "محسّناً" مثل ماجد. في أندرويد الإعدادات ← تحويل النص إلى كلام ← محرك Google ← ثبّت العربية واختر صوتاً عالي الجودة.'):K('For a more natural voice: iPhone Settings → Accessibility → Spoken Content → Voices, download an Enhanced or Premium voice. Android: Settings → Text-to-speech → Google → choose a high-quality voice.',''))+' '+tr(K('Now using: ','الصوت الحالي: '))+(best?best.name:tr(K('the phone default voice','الصوت الافتراضي للهاتف')))+'.';
}
try{speechSynthesis.addEventListener('voiceschanged',fillVoices)}catch(e){}
$('#vsel').addEventListener('change',()=>{vSet('march-voice-'+LANG,$('#vsel').value);fillVoices()});
$('#vrate').addEventListener('input',()=>{vSet('march-rate-'+LANG,$('#vrate').value);$('#vrv').textContent=(+$('#vrate').value).toFixed(2)+'×'});
$('#vtest').addEventListener('click',()=>{const v=$('#voice').checked;$('#voice').checked=true;speak(K('This is the assistant voice. Tourniquet, high and tight, over the uniform. Say on.','هذا صوت المساعد. عاصبة، عالية ومشدودة، فوق الزي. قل: مركّبة.'),1);$('#voice').checked=v});
if(!vGet('march-mig6')){try{localStorage.removeItem('march-voice-en');localStorage.removeItem('march-rate-en')}catch(e){}vSet('march-mig6','1')}
setTimeout(fillVoices,300);

/* --- microphone check: shows exactly what the phone's speech service does --- */
function micCheck(){
 const d=$('#diag');d.hidden=false;const L=[],t0=Date.now(),add=s=>{L.push('+'+((Date.now()-t0)/1000).toFixed(1)+'s  '+s);d.querySelector('pre').textContent=L.join('\n')};
 d.innerHTML=`<h3 style="display:flex;justify-content:space-between;align-items:center;gap:8px">${tr(K('Microphone check','فحص الميكروفون'))}<span><button class="btn" id="dgCopy">${tr(UI.copy)}</button> <button class="btn" id="dgX">×</button></span></h3><p class="note" style="margin-top:0">${tr(K('Say a keyword now, for example "bleeding" / "نزيف". Then send a screenshot of this box to Claude.','قل كلمة مفتاحية الآن، مثل "نزيف" / "bleeding". ثم أرسل لقطة شاشة لهذا المربع إلى Claude.'))}</p><pre style="white-space:pre-wrap;font-size:12px;margin:0"></pre>`;
 conv=false;stopRec();clearTimeout(repT);try{speechSynthesis.cancel()}catch(e){}
 add('recogniser: '+(SR?'yes':'NO'));add('https: '+window.isSecureContext+' · in frame: '+inFrame+' · home-screen app: '+(matchMedia('(display-mode: standalone)').matches||navigator.standalone===true));
 add('device: '+navigator.userAgent.replace(/\s*\(KHTML[^)]*\)/,'').slice(0,140));
 add('app language: '+LANG+' · listening as: '+(LANG==='ar'?AR_LANGS[arIdx()]:'en-US'));
 const b=micBlock();if(b){add('BLOCKED: '+tr(MIC[b]));return}
 let r;try{r=new SR();r.lang=LANG==='ar'?AR_LANGS[arIdx()]:'en-US';r.interimResults=true;r.maxAlternatives=3;r.continuous=false}catch(e){add('create failed: '+e.message);return}
 ['start','audiostart','soundstart','speechstart','speechend','soundend','audioend','nomatch'].forEach(ev=>{r['on'+ev]=()=>add(ev)});
 r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];add((x.isFinal?'FINAL ':'interim ')+[...x].map(a=>'"'+a.transcript+'" ('+(a.confidence||0).toFixed(2)+')').join(' | '));if(x.isFinal){const m=matchText(x[0].transcript,N[S.node].o.map(o=>({id:'o',o,ps:phrases(o)})),true);add('→ matches: '+(m?tr(m.c.o.k)+' ('+m.kind+')':'nothing on this step'))}}};
 r.onerror=e=>add('ERROR: '+e.error+(e.message?' '+e.message:''));
 r.onend=()=>add('end');
 try{r.start();add('start() called')}catch(e){add('start() threw: '+e.message)}
 setTimeout(()=>{try{r.stop()}catch(e){}},8000);
}
$('#mcheck').addEventListener('click',micCheck);
$('#diag').addEventListener('click',async e=>{if(e.target.id==='dgX')$('#diag').hidden=true;if(e.target.id==='dgCopy'){try{await navigator.clipboard.writeText($('#diag pre').textContent);e.target.textContent=tr(UI.copied)}catch(err){e.target.textContent=tr(UI.copyNo)}}});
window.marchDebug={S:()=>S,N,adv:s=>{advance(s);renderLive()}};
window.MARCH={get S(){return S},DB,renderDash,SCN,freeRun,freeOK,FA,applyInstr:m=>applyInstr(m),get LANG(){return LANG},N,K,J,tr,fmt,hm,esc,flag,log,speak,commit,render,renderLive,readback,start,beep,tensionActive,bleeding,shockActive,vitals,phys,vit:dispPhys,tierLv,tierCode,TIERS,expertLabel,ENVK,envOf,LES,LS,AI,nextUnre,pct,TEAM,teamAck,suggest:w=>{const s=suggest(w);return {list:s.list,due:[...s.dueSet],unlocked:s.unlocked,next:s.next}},STR,showRadio,projLoss:d=>{const c=buildCase(d),f=c.scn.f,inter=(f.internal||0)*.7*(f.binder?.4:1),limbsR=(f.limbs||[]).reduce((a,l)=>a+l.r,0)*(c.scn.start==='cuf_start'?40:90),jR=f.junc?(f.jr||.0035)*120:0;return Math.max(0,(f.lost0+limbsR+jR+inter*2100-(f.shock?1:0))/5*100)},buildCase,get CUSTOM(){return CUSTOM},installCustom,get STUDY(){return STUDY},studyCSV,QA,QB,susScore,openAAR,get AAR(){return AAR},PC,runPchk,applyInstr,LINK,oVit,get RES(){return RES},resultsCSV,openPicker,o2Needed,txaInd,canSwallow,limbs,bleedingLimbs,LIMBNM,limbBleedingId:id=>{const l=limbs().find(x=>x.id===id);return !!(l&&limbBleeding(l))},clearPend:()=>{if(S.pend){S.pend=null;render()}}};
