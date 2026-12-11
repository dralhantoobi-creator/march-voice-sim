// A correct unguided run for any supported case: every action an expert would take, in MARCH order.
async ()=>{const M=MARCH,S=M.S,f=S.f,run=(a,b,c)=>M.freeRun(a,b,c),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const limbs=(f.limbs||[]).map(l=>l.id);
 if(S.phase==='CUF'){for(const l of limbs)run('tq',l,'high');run('cover')}
 run('sweep');for(const l of limbs)if(!S.tqs.some(q=>q.limb===l))run('tq',l,'above');if(f.junc)run('pack');if(f.dressBleed)run('pdress');
 run('chk_air');if(f.obstructs)run(M.tierLv()>=3?'cric':'sitlean');if(f.vomit)run('suction');if(f.airway==='unresponsive'){run('recovery');run('npa')}
 run('chk_br');if(f.chest)run('seal','L');if(f.exit){run('chk_back');run('seal','back')}
 run('chk_pulse');const shock=f.shock||f.internal;if(shock||f.chest||f.tbi||f.amp||f.evis){run('access');run('txa')}if(shock){run('blood');run('calcium')}if(f.binder)run('binder');
 run('blanket');if(f.tbi){run('chk_pupils');run('o2')}if(f.eye)run('eyeshield');if(f.spine)run('smr');
 const sw=f.airway==='talking'&&!M.shockActive();run(sw?'cwmp':'ketamine');run(sw?'abx_po':'abx_iv');if(f.fracture)run('splint');if(f.evis)run('evis');run('dress');
 run('card');run('evac_req');
 if(f.chest&&S.seal&&S.seal.t+f.tensionAfter-S.sc.t0<2300){S.t=Math.max(S.t,S.seal.t+f.tensionAfter+10)}if(f.ptx){S.t=Math.max(S.t,S.sc.t0+f.ptx.at+10)}
 await sleep(700);if(M.tensionActive()){run('chk_br');run('needle','L')}
 run('load');if(f.chest&&!S.decomp&&S.tensOn==null){S.t+=100;await sleep(700)}if(M.tensionActive()){run('chk_br');run('needle','L')}run('chk_pulse');run('chk_br');run('pulseox');run('o2');run('mist');await sleep(1200);
 const r=S.score;return r?{total:r.total,dead:!!r.dead,errs:[...new Set(S.errs.map(e=>e.id))],miss:r.it.filter(x=>x.got<x.max).map(x=>M.tr(x.label)+' '+x.got+'/'+x.max)}:{noscore:S.node}}
