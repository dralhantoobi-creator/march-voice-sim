// ---------- Run-to-run variation (seeded) ----------
function rng(seed){let a=seed>>>0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const varyOn=()=>(AS&&AS.on)||(($('#vary')||{}).value==='on');
function varyCase(f,seed){const r=rng(seed),U=(a,b)=>a+(b-a)*r(),o={};
 if(Array.isArray(f.limbs))f.limbs.forEach(l=>{if(l.r){const m=U(.85,1.2);l.r*=m;o.bleed=Math.round(m*100)}});
 if(f.junc){const m=U(.85,1.2);f.jr=(f.jr||.0035)*m;o.junc=Math.round(m*100)}
 if(f.tensionAfter){const m=U(.75,1.3);f.tensionAfter=Math.round(f.tensionAfter*m);o.tension=Math.round(m*100)}
 if(typeof f.internal==='number'&&f.internal){const m=U(.85,1.15);f.internal*=m;o.internal=Math.round(m*100)}
 if(typeof f.lost0==='number'){f.lost0=Math.max(0,f.lost0+U(-.08,.08))}
 if(typeof f.temp0==='number')f.temp0=+(f.temp0+U(-.3,.3)).toFixed(1);
 return o}
