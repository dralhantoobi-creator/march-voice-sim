from playwright.sync_api import sync_playwright
import json,random,sys
POLICY="""async ()=>{const M=MARCH,S=M.S,f=S.f,run=(a,b,c)=>M.freeRun(a,b,c),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const limbs=(f.limbs||[]).map(l=>l.id);
 if(S.phase==='CUF'){for(const l of limbs)run('tq',l,'high');run('cover')}
 run('sweep');for(const l of limbs)if(!S.tqs.some(q=>q.limb===l))run('tq',l,'above');if(f.junc)run('pack');if(f.dressBleed)run('pdress');
 run('chk_air');if(f.obstructs)run(M.tierLv()>=3?'cric':'sitlean');if(f.vomit)run('suction');if(f.airway==='unresponsive'){run('recovery');run('npa')}
 run('chk_br');if(f.chest)run('seal','L');if(f.exit){run('chk_back');run('seal','back')}
 run('chk_pulse');const shock=f.shock||f.internal;if(shock||f.chest||f.tbi||f.amp||f.evis){run('access');run('txa')}if(shock){run('blood');run('calcium')}if(f.binder)run('binder');
 run('blanket');if(f.tbi){run('chk_pupils');run('o2')}if(f.eye)run('eyeshield');if(f.spine)run('smr');
 const sw=f.airway==='talking'&&!M.shockActive();run(sw?'cwmp':'ketamine');run(sw?'abx_po':'abx_iv');if(f.fracture)run('splint');if(f.evis)run('evis');run('dress');
 run('card');run('evac_req');
 if(f.chest&&S.seal){S.t=Math.max(S.t,S.seal.t+f.tensionAfter+10)}if(f.ptx){S.t=Math.max(S.t,S.sc.t0+f.ptx.at+10)}
 await sleep(700);if(M.tensionActive()){run('chk_br');run('needle','L')}
 run('load');run('chk_pulse');run('chk_br');run('pulseox');run('o2');run('mist');await sleep(1200);
 const r=S.score;return r?{total:r.total,dead:!!r.dead,errs:[...new Set(S.errs.map(e=>e.id))],miss:r.it.filter(x=>x.got<x.max).map(x=>M.tr(x.label)+' '+x.got+'/'+x.max),exp:(r.exp||[]).filter(x=>!x.done).map(x=>M.tr(x.lab))}:{noscore:S.node}}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8766/');pg.wait_for_timeout(800);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1500)
    pg.evaluate("()=>{const e=document.querySelector('#vis3d');if(e&&e.checked)e.click();document.querySelector('#voice').checked=false;const n=document.querySelector('#noise');n.value='40';n.dispatchEvent(new Event('input',{bubbles:true}));const g=document.querySelector('#guide');g.value='free';g.dispatchEvent(new Event('change'))}")
    ks=pg.evaluate("[...document.querySelectorAll('#scn option')].map(o=>o.value)")
    sup=[k for k in ks if pg.evaluate("k=>MARCH.freeOK(k)",k)]
    def load(k):
        pg.evaluate("k=>{const s=document.querySelector('#scn');s.value=k;s.dispatchEvent(new Event('change',{bubbles:true}))}",k);pg.wait_for_timeout(150)
        pg.evaluate("document.querySelector('#run').click()");pg.wait_for_timeout(150)
    mode=sys.argv[1] if len(sys.argv)>1 else 'policy'
    if mode=='policy':
        for k in sup:
            load(k);r=pg.evaluate(POLICY);n0=len(errs)
            print(f"{k:12} {r.get('total')} dead={r.get('dead')} errs={r.get('errs')} miss={r.get('miss')} left={r.get('exp')}"[:400])
    else:
        random.seed(7);ids=pg.evaluate("MARCH.FA.map(a=>a.id)")
        for k in ks:
            load(k);free=pg.evaluate("!!MARCH.S.free")
            for i in range(30):
                a=random.choice(ids);arg=random.choice(['armR','armL','legR','legL','L','R','back',None]);pos=random.choice(['high','above','bad',None])
                try: pg.evaluate("a=>{try{MARCH.freeRun(a[0],a[1],a[2])}catch(e){window.__fe=(window.__fe||[]).concat(String(e))}}",[a,arg,pos])
                except Exception as e: errs.append(str(e))
            pg.evaluate("()=>{if(MARCH.S.free&&!MARCH.S.done)MARCH.freeRun('mist')}");pg.wait_for_timeout(700)
            fe=pg.evaluate("window.__fe||[]")
            print(k,'free' if free else 'guided',pg.evaluate("MARCH.S.score?MARCH.S.score.total:MARCH.S.node"),fe[:2])
    print('PAGE ERRORS',errs[:10])
