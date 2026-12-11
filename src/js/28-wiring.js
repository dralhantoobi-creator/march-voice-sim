/* install + offline */
let deferred=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function instUI(){let dis=0;try{dis=+localStorage.getItem('march-inst-x')||0}catch(e){}
 const show=!standalone()&&!dis&&(deferred||isIOS);$('#inst').hidden=!show;if(!show)return;
 $('#instTxt').textContent=tr(deferred?UI.instAnd:UI.instIos);$('#instBtn').hidden=!deferred;$('#instBtn').textContent=tr(UI.instBtn)}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;instUI()});
$('#instBtn').addEventListener('click',async()=>{if(!deferred)return;deferred.prompt();try{await deferred.userChoice}catch(e){}deferred=null;instUI()});
$('#instX').addEventListener('click',()=>{try{localStorage.setItem('march-inst-x','1')}catch(e){}$('#inst').hidden=true});
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
/* --- wiring --- */
$('#lgEn').addEventListener('click',()=>setLang('en'));$('#lgAr').addEventListener('click',()=>setLang('ar'));
$('#pads').addEventListener('click',e=>{const b=e.target.closest('.pad');if(!b)return;if(b.dataset.a!=null)answer(b.dataset.a==='1');else press(+b.dataset.i)});
$('#run').addEventListener('click',()=>{if(S.run){S.run=false;conv=false;stopRec();clearTimeout(repT);runLbl();micUI();try{speechSynthesis.cancel()}catch(e){}}else{beep(1,.01,.001);start()}});
let rsT=0;$('#reset').addEventListener('click',()=>{const b=$('#reset');if(!b.dataset.arm){b.dataset.arm=1;b.textContent=tr(K('Tap again to reset','اضغط مجدداً للبدء من جديد'));clearTimeout(rsT);rsT=setTimeout(()=>{delete b.dataset.arm;b.textContent=tr(UI.reset)},3000);return}delete b.dataset.arm;clearTimeout(rsT);b.textContent=tr(UI.reset);conv=false;stopRec();clearTimeout(repT);try{speechSynthesis.cancel()}catch(e){}newRun()});
$('#tier').addEventListener('change',()=>{if(S&&S.tierAt==null&&!S.run)newRun()});
$('#scn').addEventListener('change',()=>{newRun();if(TEAM.role==='host')setTimeout(()=>teamPub(1),50)});
pickerWire();uiWire();instWire();pchkWire();aarWire();studyWire();editorWire();stressWire();sceneWire();freeWire();tutWire();asWire();clsWire();teamWire();
$('#noise').addEventListener('input',()=>{$('#nz').textContent=$('#noise').value+' dB';$('#asrq').textContent=tr(UI.asr)+' '+Math.round(pErr()*100)+'%'});
$('#train').addEventListener('change',()=>render());
$('#vis3d').addEventListener('change',()=>{document.body.classList.toggle('vis-off',!$('#vis3d').checked);renderLive()});$('#showVit').addEventListener('change',()=>{try{localStorage.setItem('march-showvit',$('#showVit').checked?'1':'0')}catch(e){}renderLive()});
try{if(localStorage.getItem('march-showvit')==='0')$('#showVit').checked=false}catch(e){};
$('#dbtn').addEventListener('click',debrief);
$('#copy').addEventListener('click',async()=>{const t=S.log.map(l=>`${fmt(l.t)}\t${tr(WHO[l.w])}\t${tr(l.x)}`).join('\n');try{await navigator.clipboard.writeText(t);$('#copy').textContent=tr(UI.copied)}catch(e){$('#copy').textContent=tr(UI.copyNo)}setTimeout(()=>$('#copy').textContent=tr(UI.copy),1500)});
$('#score').addEventListener('click',e=>{if(e.target.id==='rescore')scoreRun();if(e.target.id==='nextScn'){const s=$('#scn');s.selectedIndex=(s.selectedIndex+1)%s.options.length;try{speechSynthesis.cancel()}catch(err){}newRun()}});
$('#hist').addEventListener('click',e=>{if(e.target.id==='clrHist'){HIST=[];try{localStorage.removeItem('march-hist')}catch(err){}renderHist()}});
document.addEventListener('keydown',e=>{if(location.hash&&location.hash!=='#sim')return;if(e.target.matches('input,select,textarea'))return;
 if(S.pend){if(e.key==='a'||e.key==='1')answer(true);else if(e.key==='n'||e.key==='2')answer(false);return}
 const i=+e.key;if(i>=1&&i<=9)press(i-1)});
['#mN','#mC','#mT','#mL','#mE'].forEach(s=>$(s).addEventListener('input',renderMatrix));
$('#mx').addEventListener('input',e=>{const i=e.target.dataset.w;if(i!=null){CRIT[+i].w=+e.target.value;renderMatrix()}});
const views=['sim','tree','cueing','rules','matrix'];
function route(){const h=location.hash.slice(1);const v=views.includes(h)?h:'sim';views.forEach(x=>$('#v-'+x).hidden=x!==v);document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+v))}
window.addEventListener('hashchange',route);
try{speechSynthesis.onvoiceschanged=()=>{}}catch(e){}
let tk=0;const tick=setInterval(()=>{if(!S.run||(S.ph&&S.ph.dead))return;const d=.25*speed();if(d>5)advance(d);else{S.t+=d;physStep(d);checkTimed()}freeTick();renderLive();if(++tk%8===0)saveState()},250);
renderStatic();if(!loadState())newRun();setLang(LANG);route();
