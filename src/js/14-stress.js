// ---------- stress inoculation ----------
const STR={lvl:'off',night:0,ac:null,master:null,nb:null,timer:null,rotor:null,nodeAt:0,nudged:'',radio:null,radios:0};
try{STR.lvl=localStorage.getItem('march-stress')||'off';STR.night=localStorage.getItem('march-night')==='1'?1:0}catch(e){}
function stressAC(){if(STR.ac)return STR.ac;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;const ac=new AC();STR.ac=ac;STR.master=ac.createGain();STR.master.gain.value=0;STR.master.connect(ac.destination);
 const len=ac.sampleRate*2,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;STR.nb=buf;return ac}
function noiseSrc(){const s=STR.ac.createBufferSource();s.buffer=STR.nb;s.loop=true;return s}
function envNoise(t,dur,{f=1000,type='bandpass',q=1,g=.5,att=.002,dec=dur}={}){const ac=STR.ac,s=noiseSrc(),fl=ac.createBiquadFilter(),gn=ac.createGain();fl.type=type;fl.frequency.value=f;fl.Q.value=q;gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g,t+att);gn.gain.exponentialRampToValueAtTime(.0008,t+dec);s.connect(fl);fl.connect(gn);gn.connect(STR.master);s.start(t,Math.random()*1.5);s.stop(t+dec+.05)}
function sndBurst(near){const ac=STR.ac,t0=ac.currentTime+.02,n=3+Math.floor(Math.random()*(near?7:4)),gap=.085+Math.random()*.05;for(let i=0;i<n;i++)envNoise(t0+i*gap,near?.09:.16,{f:near?1800:700,type:near?'highpass':'lowpass',q:.7,g:near?.9:.35,dec:near?.09:.16})}
function sndBlast(){const ac=STR.ac,t=ac.currentTime+.02;envNoise(t,1.8,{f:180,type:'lowpass',q:.5,g:1,att:.01,dec:1.8});const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(30,t+.6);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g);g.connect(STR.master);o.start(t);o.stop(t+.75);try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}}
function sndRadio(){const ac=STR.ac,t=ac.currentTime+.02;envNoise(t,.25,{f:2200,q:1.2,g:.35,dec:.25});const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=1150;g.gain.setValueAtTime(0,t+.26);g.gain.linearRampToValueAtTime(.12,t+.27);g.gain.linearRampToValueAtTime(0,t+.37);o.connect(g);g.connect(STR.master);o.start(t+.25);o.stop(t+.4);
 const s=noiseSrc(),bp=ac.createBiquadFilter(),am=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain(),out=ac.createGain();bp.type='bandpass';bp.frequency.value=1400;bp.Q.value=2;lfo.frequency.value=5+Math.random()*3;lg.gain.value=.12;am.gain.value=.12;lfo.connect(lg);lg.connect(am.gain);out.gain.setValueAtTime(0,t+.4);out.gain.linearRampToValueAtTime(1,t+.45);out.gain.setValueAtTime(1,t+2.2);out.gain.linearRampToValueAtTime(0,t+2.3);s.connect(bp);bp.connect(am);am.connect(out);out.connect(STR.master);s.start(t+.4);lfo.start(t+.4);s.stop(t+2.35);lfo.stop(t+2.35)}
function rotor(on){const ac=STR.ac;if(on&&!STR.rotor){const s=noiseSrc(),lp=ac.createBiquadFilter(),am=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain(),out=ac.createGain();lp.type='lowpass';lp.frequency.value=260;lfo.frequency.value=5.2;lg.gain.value=.3;am.gain.value=.4;lfo.connect(lg);lg.connect(am.gain);out.gain.value=.55;s.connect(lp);lp.connect(am);am.connect(out);out.connect(STR.master);s.start();lfo.start();STR.rotor={s,lfo,out}}
 if(!on&&STR.rotor){try{STR.rotor.s.stop();STR.rotor.lfo.stop()}catch(e){}STR.rotor=null}}
const stressOn=()=>STR.lvl!=='off'&&S&&S.run&&!(S.ph&&S.ph.dead)&&!S.done;
function stressTick(){if(!S)return;if(STR.run!==S.id){STR.run=S.id;STR.radios=0;STR.radio=null;const rb=$('#radioBox');if(rb)rb.hidden=true}const on=stressOn();
 sceneTick();
 // decision timer
 const bar=$('#stbar');if(!bar)return;
 if(!on||S.pend||/^(end|dead)$/.test(S.node)){bar.hidden=true;return}
 if(STR.node!==S.node){STR.node=S.node;STR.nodeAt=Date.now();STR.nudged=''}
 const lim=(S.phase==='CUF'?(STR.lvl==='high'?10:15):(STR.lvl==='high'?20:30))*1000,el=Date.now()-STR.nodeAt,fr=Math.max(0,1-el/lim);
 bar.hidden=false;bar.firstElementChild.style.width=(fr*100)+'%';bar.firstElementChild.style.background=fr>.5?'var(--ok)':fr>.2?'var(--amb)':'var(--red)';
 if(fr===0&&STR.nudged!==S.node){STR.nudged=S.node;S.slow=(S.slow||0)+1;speak(K('Decide now!','قرّر الآن!'),1)}
 // radio interruptions (high stress, field care and evacuation)
 if(STR.lvl==='high'&&!STR.radio&&S.phase!=='CUF'&&STR.radios<2&&Math.random()<.004){STR.radio={at:Date.now(),n:++STR.radios};S.radioN=(S.radioN||0)+1;if(STR.ac)sndRadio();showRadio()}
 if(STR.radio&&Date.now()-STR.radio.at>15000&&!STR.radio.rep){STR.radio.rep=1;speak(K('Doc, Two-Six. Say again, how long until he can move? Over.','الطبيب، هنا اثنان-ستة. أعد، كم من الوقت حتى يمكن نقله؟ حوّل.'),1)}}
function showRadio(){const el=$('#radioBox');if(!el)return;el.hidden=false;el.innerHTML=`<b>📻 ${tr(K('Radio: “Doc, Two-Six. How long until he can move? Over.”','اللاسلكي: “الطبيب، هنا اثنان-ستة. كم من الوقت حتى يمكن نقله؟ حوّل.”'))}</b><div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap"><button class="btn" data-rd="wait">${tr(K('“Wait, out”','“انتظر، انتهى”'))}</button><button class="btn" data-rd="five">${tr(K('“Five minutes”','“خمس دقائق”'))}</button></div>`;
 speak(K('Doc, this is Two-Six. How long until he can move? Over.','الطبيب، هنا اثنان-ستة. كم من الوقت حتى يمكن نقله؟ حوّل.'),1)}
function radioAnswer(kind){if(!STR.radio)return false;const dt=Math.round((Date.now()-STR.radio.at)/1000);(S.radioLog=S.radioLog||[]).push({t:S.t,dt,kind});log('MEDIC',kind==='wait'?K('Radio: “Wait, out.”','اللاسلكي: “انتظر، انتهى.”'):K('Radio: “Five minutes.”','اللاسلكي: “خمس دقائق.”'));STR.radio=null;const el=$('#radioBox');if(el)el.hidden=true;return true}
function applyNight(){document.body.classList.toggle('night',!!STR.night)}
