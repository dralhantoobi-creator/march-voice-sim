// ---------- scene: environment, phase soundscape, casualty sounds and voice ----------
const ENVK={urban:['groin','fall','crush','blastlung','botheyes','masscal','child','dogbite','detainee','selfaid','scalp'],road:['rollover','blunttension','pelvis','ambush','vomit','ied','bilat','triple'],fire:['burn','burnbleed','airburn','smallburn','circburn'],mountain:['altitude','overnight','ndcfail','flail','nearamp'],woodland:['arrest','femur','opentib','painfight','neckbleed','axilla','tqfail'],cold:['wetcold'],river:['immersion'],chem:['chem'],heat:['heat']};
const ENVN={desert:K('Desert','صحراء'),urban:K('Urban compound','مجمّع حضري'),road:K('Convoy route','طريق القافلة'),fire:K('Burning vehicle','عربة مشتعلة'),mountain:K('Mountain valley','وادٍ جبلي'),woodland:K('Woodland','غابة'),cold:K('Cold rain','مطر بارد'),river:K('River crossing','عبور نهر'),chem:K('Contaminated area','منطقة ملوثة'),heat:K('Open desert, extreme heat','صحراء مكشوفة، حر شديد')};
function envOf(k){const base=(k||'').replace(/^u_/,'');for(const [e,ks] of Object.entries(ENVK))if(ks.includes(base))return e;return 'desert'}
const SCE={snd:'on',bed:null,bedKey:'',last:0,casAt:0,groanAt:0,brAt:0,crackAt:0,birdAt:0};
try{SCE.snd=localStorage.getItem('march-scenesnd')||'on'}catch(e){}
const fx=(type,d)=>{try{window.dispatchEvent(new CustomEvent('march-fx',{detail:Object.assign({type},d||{})}))}catch(e){}};
function bedStop(){if(SCE.bed){for(const n of SCE.bed)try{n.stop()}catch(e){}SCE.bed=null;SCE.bedKey=''}}
function loopNoise(f,type,q,g,lfoF,lfoD){const ac=STR.ac,s=noiseSrc(),fl=ac.createBiquadFilter(),gn=ac.createGain();fl.type=type;fl.frequency.value=f;fl.Q.value=q;gn.gain.value=g;s.connect(fl);fl.connect(gn);gn.connect(STR.master);s.start(0,Math.random()*1.5);const out=[s];
 if(lfoF){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=lfoF;lg.gain.value=g*lfoD;l.connect(lg);lg.connect(gn.gain);l.start();out.push(l)}return out}
function tone(f,type,g,amF){const ac=STR.ac,o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.value=f;gn.gain.value=amF?0:g;o.connect(gn);gn.connect(STR.master);o.start();const out=[o];if(amF){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=amF;lg.gain.value=g;l.connect(lg);lg.connect(gn.gain);l.start();out.push(l)}return out}
function bedFor(key){if(SCE.bedKey===key)return;bedStop();SCE.bedKey=key;const [env,ph]=key.split('|'),b=[];
 if(ph==='TACEVAC'){b.push(...loopNoise(240,'lowpass',.7,.5,5.3,.7),...loopNoise(90,'lowpass',.7,.35),...tone(3150,'sine',.012))}
 else{
  if(['desert','mountain','heat','chem','road','urban'].includes(env))b.push(...loopNoise(env==='mountain'?650:420,'lowpass',.6,env==='mountain'?.32:.2,.11,.6));
  if(env==='cold')b.push(...loopNoise(3200,'highpass',.4,.16),...loopNoise(500,'lowpass',.5,.12,.2,.4));
  if(env==='river')b.push(...loopNoise(520,'bandpass',.6,.3,.13,.8),...loopNoise(1800,'highpass',.5,.05));
  if(env==='fire'||env==='road')b.push(...loopNoise(180,'lowpass',.8,env==='fire'?.3:.12,.4,.5));
  if(env==='heat')b.push(...tone(4400,'sine',.01,38));
  if(env==='urban')b.push(...loopNoise(120,'lowpass',.7,.12));
  if(env==='woodland')b.push(...loopNoise(900,'lowpass',.5,.1,.09,.7))}
 SCE.bed=b}
function sndZip(){const ac=STR.ac,t=ac.currentTime+.01,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(3200+Math.random()*1500,t);o.frequency.exponentialRampToValueAtTime(700,t+.16);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g);g.connect(STR.master);o.start(t);o.stop(t+.2);envNoise(t+.15,.12,{f:900,q:.8,g:.35,dec:.12})}
function sndCrackle(n){const ac=STR.ac;for(let i=0;i<n;i++)envNoise(ac.currentTime+Math.random()*.9,.03,{f:2500+Math.random()*2500,type:'highpass',q:.7,g:.12+Math.random()*.2,dec:.03})}
function sndBird(){const ac=STR.ac,t=ac.currentTime+.02;for(let i=0;i<3;i++){const o=ac.createOscillator(),g=ac.createGain(),t0=t+i*.13,f=3400+Math.random()*900;o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*1.35,t0+.08);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.03,t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+.09);o.connect(g);g.connect(STR.master);o.start(t0);o.stop(t0+.1)}}
function sndBreath(kind,rr){const ac=STR.ac,t=ac.currentTime+.02,ins=Math.max(.25,Math.min(1.2,24/Math.max(rr,8)));
 if(kind==='snore'){const s=noiseSrc(),bp=ac.createBiquadFilter(),am=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();bp.type='bandpass';bp.frequency.value=380;bp.Q.value=3;l.frequency.value=32;lg.gain.value=.5;l.connect(lg);lg.connect(am.gain);am.gain.value=.5;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+ins*.4);g.gain.exponentialRampToValueAtTime(.0001,t+ins);s.connect(bp);bp.connect(am);am.connect(g);g.connect(STR.master);s.start(t);l.start(t);s.stop(t+ins+.05);l.stop(t+ins+.05)}
 else if(kind==='gurgle'){const s=noiseSrc(),bp=ac.createBiquadFilter(),am=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();bp.type='bandpass';bp.frequency.value=700;bp.Q.value=6;l.type='square';l.frequency.value=14;lg.gain.value=.6;l.connect(lg);lg.connect(am.gain);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.45,t+.1);g.gain.exponentialRampToValueAtTime(.0001,t+ins);s.connect(bp);bp.connect(am);am.connect(g);g.connect(STR.master);s.start(t);l.start(t);s.stop(t+ins+.05);l.stop(t+ins+.05)}
 else envNoise(t,ins,{f:kind==='fast'?1300:900,q:.8,g:kind==='fast'?.22:.1,att:ins*.35,dec:ins})}
function sndGroan(child){const ac=STR.ac,t=ac.currentTime+.02,d=.9+Math.random()*.7,o=ac.createOscillator(),f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),g=ac.createGain(),v=ac.createOscillator(),vg=ac.createGain();o.type='sawtooth';const f0=child?330:115+Math.random()*25;o.frequency.setValueAtTime(f0*1.15,t);o.frequency.linearRampToValueAtTime(f0*.85,t+d);v.frequency.value=5.5;vg.gain.value=f0*.03;v.connect(vg);vg.connect(o.frequency);
 f1.type='bandpass';f1.frequency.value=child?900:520;f1.Q.value=4;f2.type='bandpass';f2.frequency.value=child?1800:950;f2.Q.value=5;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.32,t+.15);g.gain.setValueAtTime(.3,t+d*.6);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(f1);o.connect(f2);f1.connect(g);f2.connect(g);g.connect(STR.master);o.start(t);v.start(t);o.stop(t+d+.05);v.stop(t+d+.05)}
// casualty voice: short lines without answer keywords, queued before the next prompt
const CASL={hit:[K('Argh! I\'m hit! Doc!','آه! أُصبت! يا مسعف!'),K('Help me! My leg!','ساعدني! رجلي!')],pain:[K('It hurts... it hurts so much!','يؤلمني... يؤلمني كثيراً!'),K('Please... make it stop!','أرجوك... أوقف الألم!')],
 air:[K('I... can\'t... get air...','لا... أستطيع... أخذ نفس...'),K('My chest... so tight...','صدري... ضيق جداً...')],fear:[K('Am I going to die?','هل سأموت؟'),K('Don\'t leave me!','لا تتركني!')],
 cold:[K('So cold... so tired...','بردان... ومتعب جداً...')],eye:[K('I can\'t see! I can\'t see!','لا أرى! لا أرى شيئاً!')],burn:[K('My hands! They\'re on fire!','يداي! تحترقان!')],
 child:[K('Mama! I want my mama!','ماما! أريد أمي!')],det:[K('Please... don\'t shoot me!','أرجوك... لا تطلق النار علي!')],evac:[K('Where are you taking me?','إلى أين تأخذونني؟')],spine:[K('I can\'t feel my legs...','لا أشعر برجليّ...')]};
let casEcho='';
function casLine(){if(!S||!S.ph||S.ph.dead||inArrest()||SCE.snd==='off'||!$('#voice').checked)return null;if(Date.now()-SCE.casAt<40000||Math.random()<.45)return null;
 const v=phys(),f=S.f,ment=vitals()[4][1][0];if(/Unresponsive|Pain only|No response/.test(ment)||f.airway==='unresponsive')return null;
 const pickL=a=>a[Math.floor(Math.random()*a.length)];let c;
 if(f.child)c='child';else if(f.detainee&&Math.random()<.5)c='det';else if(S.phase==='CUF')c='hit';else if(tensionActive()||v.spo2<88||f.flail||f.blastLung)c='air';else if(f.eye&&f.blind)c='eye';else if(f.spine&&Math.random()<.5)c='spine';else if(f.burn&&Math.random()<.5)c='burn';else if(S.phase==='TACEVAC')c=Math.random()<.5?'evac':'fear';else if(v.temp<35.5||pct()>30)c='cold';else c=Math.random()<.5?'pain':'fear';
 const a=CASL[c];if(!a)return null;SCE.casAt=Date.now();return pickL(a)}
function speakCas(line){try{const ss=window.speechSynthesis;if(!ss)return;const txt=tr(line),v=pickVoice(),u=new SpeechSynthesisUtterance(txt);u.lang=v?v.lang:(LANG==='ar'?'ar-SA':'en-US');if(v)u.voice=v;u.rate=Math.min(1.3,vRate()*1.08);u.pitch=S.f.child?1.7:.6;casEcho=nrm(txt);ss.speak(u)}catch(e){}
 log('SYS',[`Casualty: “${line[0]}”`,`المصاب: «${line[1]}»`]);const b=$('#casSay');if(b){b.textContent='“'+tr(line)+'”';b.hidden=false;clearTimeout(b._t);b._t=setTimeout(()=>{b.hidden=true},4500)}}
function sceneTick(){if(!S)return;const live=(S.run||S.lesson)&&!(S.ph&&S.ph.dead)&&!S.done;document.body.dataset.phase=live||S.tierAt!=null?S.phase:'';
 const now=Date.now();if(document.hidden||now-SCE.last<1000)return;SCE.last=now;const env=envOf(S.k);document.body.dataset.env=env;
 {const pc=$('#phChip');if(pc){const nm={CUF:K('CARE UNDER FIRE','الرعاية تحت النيران'),TFC:K('TACTICAL FIELD CARE','الرعاية الميدانية التكتيكية'),TACEVAC:K('TACTICAL EVACUATION CARE','رعاية الإخلاء التكتيكي')}[S.phase];pc.hidden=!nm||!(live||S.tierAt!=null);if(nm)pc.textContent=tr(nm)+' · '+tr(ENVN[env])+' · '+tr(TIERS[tierCode()].s)}}
 const vol=SCE.snd==='off'?0:SCE.snd==='loud'?.75:.4,stressF=STR.lvl==='high'?2.4:STR.lvl==='mod'?1.6:1;
 const audible=!!(vol||STR.lvl!=='off');
 if(audible&&!STR.ac&&live)stressAC();
 if(!STR.ac||!audible){if(STR.ac)STR.master.gain.setTargetAtTime(0,STR.ac.currentTime,.2);bedStop();if(live)sceneFx(stressF,false);return}
 const duck=(typeof listening!=='undefined'&&listening)||(typeof speaking!=='undefined'&&speaking)||LS.u?.28:1,want=live?Math.max(vol,STR.lvl!=='off'?(STR.lvl==='high'?.55:.35):0)*duck:0;
 STR.master.gain.setTargetAtTime(want,STR.ac.currentTime,.2);if(!live){bedStop();return}
 const run=STR.ac.state==='running';if(run)bedFor(env+'|'+(S.phase==='TACEVAC'?'TACEVAC':'G'));sceneFx(stressF,run);if(!run)return;
 // casualty body sounds
 const v=phys(),rr=Math.max(1,v.rr);if(now-SCE.brAt>60000/rr){SCE.brAt=now;const kind=S.f.vomit&&S.suct==null?'gurgle':airwayBad()?'snore':(tensionActive()||rr>28)?'fast':'calm';if(kind!=='calm'||Math.random()<.3)sndBreath(kind,rr)}
 const ment=vitals()[4][1][0];if(!/Unresponsive|Pain only|No response/.test(ment)&&(S.f.pain==='severe'||bleeding()||S.phase==='CUF')&&now-SCE.groanAt>(S.phase==='CUF'?9000:18000)&&Math.random()<.35){SCE.groanAt=now;sndGroan(!!S.f.child)}}
function sceneFx(fct,snd){const r=Math.random(),ph=S.phase,env=envOf(S.k),A=snd&&STR.ac;
 if(ph==='CUF'){if(r<.22*fct){const near=Math.random()<.5;fx('burst',{near});if(A)sndBurst(near)}if(Math.random()<.08*fct){fx('impact');if(A)sndZip()}if(Math.random()<.018*fct){fx('blast');if(A)sndBlast()}}
 else if(ph==='TFC'){if(r<.05*fct){fx('burst',{near:false});if(A)sndBurst(false)}if(Math.random()<.006*fct){fx('blast',{far:1});if(A)sndBlast()}if(A&&Math.random()<.025*fct)sndRadio()}
 else if(ph==='TACEVAC'){if(A&&Math.random()<.02*fct)sndRadio()}
 if(A&&(env==='fire'||env==='road')&&ph!=='TACEVAC')sndCrackle(env==='fire'?6:2);if(A&&env==='woodland'&&ph!=='CUF'&&Math.random()<.06)sndBird()}
document.addEventListener('visibilitychange',()=>{try{if(!STR.ac)return;if(document.hidden){bedStop();STR.ac.suspend()}else if(S&&S.run)STR.ac.resume()}catch(e){}});
function sceneWire(){const sel=$('#sceneSnd');if(!sel)return;sel.value=SCE.snd;sel.addEventListener('change',()=>{SCE.snd=sel.value;try{localStorage.setItem('march-scenesnd',SCE.snd)}catch(e){}if(SCE.snd!=='off'){const ac=stressAC();if(ac&&ac.state!=='running')ac.resume()}})}
