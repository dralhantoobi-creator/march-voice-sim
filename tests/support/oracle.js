()=>{const S=marchDebug.S(),N=marchDebug.N,f=S.f,n=S.node,M=window.MARCH,sc=(window.MARCH3D&&MARCH3D.SC[S.k])||{};
 if(n==='dead')return {k:'DEAD'};
 if(S.pend)return {say:1};
 const ten=M.tensionActive(),unre=S.tqs.find(q=>!q.re&&!q.conv),live=S.tqs.find(q=>!q.conv),shock=M.shockActive(),cs=M.canSwallow();
 const pick={cuf_start:M.bleedingLimbs().length?'Bleeding':'None',cuf_tq:'On',cuf_chk:M.bleedingLimbs().length?'Bleeding':'Stopped',cuf_tq2:'On',cuf_move:'Cover',
  tfc_start:unre?'Check':M.bleedingLimbs().length?'Limb':(f.junc&&!S.jctl&&S.press==null)?'Junctional':(f.dressBleed&&S.pdress==null)?'Dressing':'None',
  m_limb:'On',m_reass:'Controlled',m_fix:'Tightened',m_rebleed:S.tightTried||!(f.tqFail&&f.tqFail.snap)?'Second':'Tightened',m_repos:'Repositioned',m_conv:(live&&!f.amp&&!shock&&(S.t-live.t)<21600&&!(M.tierLv()<=2&&(S.t-live.t)>=7200))?'Convert':'Keep',m_conv_do:'Converted',
  m_junc:'Packed',m_press:(S.t-S.press>=180)?'Released':'ADV',m_jchk:'Controlled',
  a_start:f.airway==='talking'?'Talking':f.airway==='unresponsive'?'Unresponsive':'Compromised',a_cons:f.obstructs?'Obstructed':'Clear',a_unc:f.vomit&&S.suct==null?'Vomit':'Breathing',a_vomit:'Cleared',a_rec:'Done',a_surg:'Secured',
  r_start:(f.chest&&!S.seal)?'Wound':(f.flail&&S.flailDone==null)?'Flail':'None',r_back:f.exit?'Second wound':'None',r_flail:'Done',r_seal:'Sealed',r_tension:ten?'Signs':'None',r_burp:ten?'No change':'Improved',r_ndc:'Decompressed',r_nchk:ten?'No change':'Improved',
  c_pelvis:f.binder?'Binder':'Not needed',c_start:shock?'Shock':'No shock',c_access:'Access',c_txaq:(M.txaInd()&&S.txa==null)?'Indicated':'Not indicated',c_txa:f.child?'Three hundred':'Given',m1_tri:'Alpha',m1_buddy:'Directed',m1_b:'Sealed',m2_t1:'Minimal',m2_t2:'Immediate',m2_t3:'Expectant',m2_t4:'Delayed',m2_t5:'Delayed',m2_first:'Understood',m2_evac:'Five',m4_sec:'Secured',m5_dir:'Directed',t_card:'Card done',p_hold:'Reassessed',e_amb:'Returning fire',e_amb2:'Reassessed',c_blood:f.noBlood?'Plasma':'Unit started',c_ca:'Given',
  h_start:f.heat?'Cooling':'Wrapped',p_circ:'Elevated',cuf_chem:'Masked',tfc_decon:'Decontaminated',h_head:f.tbi?'Head injury':'No head injury',h_tbi:f.herniation?'Herniation':'Noted',h_pen:'Dressed',h_spine:f.spine?'Restrict':'Not needed',c_crush:'Fluids running',h_eye:'Shielded',
  p_mon:'Monitor on',p_pain:cs?(f.pain==='mild'?'Mild':f.pain==='severe'?'Severe':'None'):'None',p_cwmp:'Given',p_ket:'Ketamine given',
  p_abx:f.open?(cs?'Oral':'IV'):'None',p_evis:'Covered',p_burn:f.burn>20?'Start fluids':'Not needed',p_access:'Access',
  p_rate:(N.p_rate.o.find(x=>x.val===f.burn*10)||{k:['?']}).k[0],p_wounds:'Dressed',p_splint:f.fracture?'Splinted':'None',p_comm:'Sent',
  t_reassess:(S.failQ&&!S.failDone)?'Rebleed':ten?'Tension':shock?'Shock':'Reassessed',t_blood:f.noBlood?'Plasma':'Unit started',t_o2:M.o2Needed()?'Oxygen on':'Not needed',t_mon:'Monitor on',t_flight:'Continue',t_hand:'Handed over',x_call:'Medic called',end:'END'}[n];
 if(pick==='ADV'||pick==='END')return {k:pick,node:n};
 const i=M.N[n].o.findIndex(o=>o.k[0]===pick);return {k:pick,i,node:n,kw:M.N[n].o[i]&&M.N[n].o[i].k};}
