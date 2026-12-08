// Server tests for instructor accounts, classes, consent, deletion, retention and the audit log.
// Build the functions, then run from the build folder (it needs @netlify/blobs installed there):
//   esbuild tutor-server/netlify/functions/{results,manage,purge}.mts --bundle --platform=node --format=esm --external:@netlify/blobs --outdir=<dir>
//   cp tools/test_accounts.mjs <dir>/ && cd <dir> && node test_accounts.mjs
const env={TUTOR_CODE:'TCCC-PMGL',INSTRUCTOR_KEY:'admin-key-123'};globalThis.Netlify={env:{get:k=>env[k]}};
const mem=new Map();globalThis.__testStore={async setJSON(k,v){mem.set(k,JSON.stringify(v))},async get(k){return mem.has(k)?JSON.parse(mem.get(k)):null},async delete(k){mem.delete(k)},
 async list(o={}){if(o.directories){return {directories:[...new Set([...mem.keys()].map(k=>k.split('/')[0]))],blobs:[]}}return {blobs:[...mem.keys()].filter(k=>k.startsWith(o.prefix||'')).map(key=>({key}))}}};
const R=(await import('./results.mjs')).default,M=(await import('./manage.mjs')).default,{purge}=await import('./purge.mjs');
const O='https://dralhantoobi-creator.github.io';let fail=0;
const call=async(fn,path,method,body,key,q='')=>{const r=await fn(new Request('https://x'+path+q,{method,headers:{origin:O,'content-type':'application/json',...(key?{'x-instructor-key':key}:{})},body:body?JSON.stringify(body):undefined}),{});return [r.status,await r.json().catch(()=>null)]};
const ok=(name,c)=>{console.log((c?'PASS ':'FAIL ')+name);if(!c)fail++};
const m=(b,k)=>call(M,'/api/manage','POST',b,k);
let [s,j]=await m({op:'me'},'nope');ok('bad key 401',s===401);
[s,j]=await m({op:'me'},'admin-key-123');ok('admin me',j.role==='admin');
[s,j]=await m({op:'addInstructor',name:'Capt Huda'},'admin-key-123');const tA=j.token;ok('add instructor A',s===200&&/^mi_/.test(tA));
[s,j]=await m({op:'addInstructor',name:'Sgt Omar'},'admin-key-123');const tB=j.token,idB=j.id;
[s,j]=await m({op:'addInstructor',name:'x'},tA);ok('instructor cannot add instructor',s===403);
[s,j]=await m({op:'me'},tA);ok('A me',j.role==='inst'&&j.name==='Capt Huda');
[s,j]=await m({op:'me'},tA.slice(0,-2)+'zz');ok('tampered token 401',s===401);
[s,j]=await m({op:'createClass',name:'CLS Dec 26',ids:'name',days:180},tA);const cA=j.class;ok('A creates class',s===200&&/^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(cA.join));
[s,j]=await m({op:'createClass',name:'Medic Jan',ids:'number',days:90},tB);const cB=j.class;
[s,j]=await call(R,'/api/results','GET',null,null,'?join='+cA.join.toLowerCase().replace('-',''));ok('join info',j.name==='CLS Dec 26'&&j.teacher==='Capt Huda');
const ent=(id,who,dev='dev1')=>({id,dev,who,k:'arm',score:90,ph:{M:1},errs:[],t:Date.now()});
[s,j]=await call(R,'/api/results','POST',{join:cA.join,del:'secretsecretsecret1',entries:[ent(1,'Ali')]});ok('no consent refused',s===400&&j.error==='consent');
[s,j]=await call(R,'/api/results','POST',{join:cA.join,consent:'c1',del:'secretsecretsecret1',entries:[ent(1,'Ali'),ent(2,'Ali')]});ok('post with consent',j.ok===2);
[s,j]=await call(R,'/api/results','POST',{join:cA.join,consent:'c1',del:'otherotherother22',entries:[ent(3,'Eve')]});ok('other device secret cannot write to dev1',s===403);
[s,j]=await call(R,'/api/results','POST',{join:cA.join,consent:'c1',del:'saraSecretSara999',entries:[ent(1,'Sara','dev2')]});ok('second device',j.ok===1);
[s,j]=await call(R,'/api/results','POST',{join:cB.join,consent:'c1',del:'numnumnumnum1234',entries:[ent(1,'Mohammed Ali','dev3'),ent(2,'s-1042','dev3')]});
[s,j]=await call(R,'/api/results','GET',null,tB,'?class='+cB.id);ok('number class drops names, keeps numbers',j.entries.map(e=>e.who).sort().join()===',S-1042');
[s,j]=await call(R,'/api/results','GET',null,tA,'?class='+cA.id);ok('A reads own class',j.entries.length===3);
[s,j]=await call(R,'/api/results','GET',null,tB,'?class='+cA.id);ok('B cannot read A class',s===403);
[s,j]=await call(R,'/api/results','GET',null,'admin-key-123','?class='+cA.id);ok('admin reads any class',j.entries.length===3);
[s,j]=await m({op:'classes'},tA);ok('A lists only own',j.classes.length===1&&j.classes[0].n===3);
[s,j]=await m({op:'classes'},'admin-key-123');ok('admin lists all',j.classes.length===2);
[s,j]=await m({op:'deleteTrainee',id:cA.id,who:'Sara'},tB);ok('B cannot delete in A class',s===403);
[s,j]=await call(R,'/api/results','POST',{op:'forget',join:cA.join,dev:'dev1',del:'wrongwrongwrong11'});ok('forget wrong secret',s===403);
[s,j]=await call(R,'/api/results','POST',{op:'forget',join:cA.join,dev:'dev1',del:'secretsecretsecret1'});ok('trainee forgets own',j.deleted===2);
[s,j]=await m({op:'deleteTrainee',id:cA.id,who:'Sara'},tA);ok('A deletes trainee',j.deleted===1);
[s,j]=await m({op:'newCode',id:cA.id},tA);const old=cA.join;ok('new code',j.class.join!==old);
[s,j]=await call(R,'/api/results','GET',null,null,'?join='+old);ok('old code dead',s===404);
[s,j]=await m({op:'revoke',iid:idB},'admin-key-123');[s,j]=await m({op:'me'},tB);ok('revoked token refused',s===401);
// legacy
[s,j]=await call(R,'/api/results','POST',{code:'tccc-pmgl',cohort:'Alpha 1',entries:[ent(9,'Old','dev9')]});ok('legacy post',j.ok===1);
[s,j]=await call(R,'/api/results','GET',null,tA,'?cohort=Alpha 1');ok('legacy read instructor refused',s===403);
[s,j]=await call(R,'/api/results','GET',null,'admin-key-123','?cohort=alpha 1');ok('legacy read admin',j.entries.length===1);
[s,j]=await m({op:'legacy'},'admin-key-123');ok('legacy list',JSON.stringify(j.cohorts)==='["ALPHA-1"]');
// expiry
const cb=JSON.parse(mem.get('cls/'+cB.id));cb.until=Date.now()-1;mem.set('cls/'+cB.id,JSON.stringify(cb));
const r=await purge();ok('purge deletes expired class + results',r.classes===1&&![...mem.keys()].some(k=>k.includes(cB.id)));
const lk=[...mem.keys()].find(k=>k.startsWith('ALPHA-1/'));const le=JSON.parse(mem.get(lk));le.t=Date.now()-400*864e5;mem.set(lk,JSON.stringify(le));
const r2=await purge();ok('purge old legacy',r2.legacy===1);
[s,j]=await m({op:'audit'},'admin-key-123');ok('audit log has rows',j.rows.length>=8);console.log(j.rows.slice(0,4).map(x=>x.actor+': '+x.action).join(' | '));
[s,j]=await m({op:'deleteClass',id:cA.id},tA);ok('delete class',s===200&&![...mem.keys()].some(k=>k.startsWith('r/'+cA.id)));
console.log('stored keys:',[...mem.keys()].filter(k=>!k.startsWith('audit/')));
console.log(fail?fail+' FAILED':'ALL PASS');
