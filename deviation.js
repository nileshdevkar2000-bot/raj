(() => {
const DEV_KEY="neo-deviations", TRAIL_KEY="neo-audit-trail", USERS="neo-users", SESSION="neo-session";
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const session=()=>read(SESSION,null);
const escape=s=>String(s??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const addTrail=(event)=>{
 const s=session(); const arr=read(TRAIL_KEY,[]);
 arr.unshift({...event, user:s?.email||"Unknown", userName:s?.name||"Unknown", role:s?.role||"Unknown", at:new Date().toISOString()});
 write(TRAIL_KEY,arr.slice(0,500));
};

function getId(){return new URLSearchParams(location.search).get("id")}

function defaultDeviations(){
 return [
  {id:"DEV-24017",dept:"Manufacturing",severity:"Major",title:"Cleaning process deviation",date:"2026-09-18",ref:"BATCH-MFG-24017",description:"Cleaning cycle did not complete the expected controlled step.",status:"Level 1 Investigation",lockedStep:0,steps:[]},
  {id:"DEV-23698",dept:"QC",severity:"Major",title:"Repeated OOS investigation",date:"2026-09-11",ref:"QC-OOS-23698",description:"Repeated out-of-specification event linked to historical analytical events.",status:"Root Cause",lockedStep:2,steps:[]},
  {id:"DEV-23122",dept:"Supply Chain",severity:"Minor",title:"Material reconciliation variance",date:"2026-08-29",ref:"MAT-23122",description:"Reconciliation variance requiring documented assessment.",status:"Open",lockedStep:0,steps:[]}
 ];
}
function ensureSeed(){
 let arr=read(DEV_KEY,null); if(!arr||!Array.isArray(arr)||!arr.length){arr=defaultDeviations();write(DEV_KEY,arr)}
 return arr;
}

document.addEventListener("DOMContentLoaded",()=>{
 const list=document.getElementById("deviationList");
 const form=document.getElementById("deviationForm");

 if(list){
  const arr=ensureSeed();
  const render=()=>{
   list.innerHTML=arr.map(d=>`<div class="deviation-row">
     <div><b>${escape(d.id)}</b><small>${escape(d.dept)}</small></div>
     <div><b>${escape(d.title)}</b><small>${escape(d.ref||"No reference")}</small></div>
     <span class="severity-chip ${d.severity.toLowerCase()}">${escape(d.severity)}</span>
     <div><span class="status-pill">${escape(d.status||"Open")}</span></div>
     <a class="btn btn-ghost" href="deviation.html?id=${encodeURIComponent(d.id)}">Open →</a>
   </div>`).join("");
  };
  render();

  if(new URLSearchParams(location.search).get("new")==="1")document.getElementById("new")?.scrollIntoView({behavior:"smooth"});

  form?.addEventListener("submit",e=>{
   e.preventDefault(); const s=session(); if(!s)return;
   const id="DEV-"+String(Date.now()).slice(-6);
   const arr=ensureSeed();
   const d={id,dept:document.getElementById("devDept").value,severity:document.getElementById("devSeverity").value,title:document.getElementById("devTitle").value.trim(),date:document.getElementById("devDate").value,ref:document.getElementById("devRef").value.trim(),description:document.getElementById("devDescription").value.trim(),immediate:document.getElementById("devImmediate").checked,status:"Level 1 Investigation",lockedStep:0,steps:[],createdBy:s.email};
   arr.unshift(d);write(DEV_KEY,arr);
   addTrail({type:"DEVIATION_CREATED",recordId:id,section:d.dept,action:"Raised new deviation",details:`${d.title} / ${d.severity}`});
   document.getElementById("devCreateMessage").textContent=`${id} created. Opening controlled deviation record…`;
   setTimeout(()=>location.href="deviation.html?id="+encodeURIComponent(id),350);
  });
 }

 const header=document.getElementById("deviationHeader");
 if(header){
   const id=getId(), arr=ensureSeed(), d=arr.find(x=>x.id===id)||arr[0];
   if(!d){header.innerHTML="<h1>Deviation not found.</h1>";return;}
   header.innerHTML=`<div class="eyebrow gradient">${escape(d.dept)} / ${escape(d.severity)}</div><h1>${escape(d.id)} — ${escape(d.title)}</h1><p>${escape(d.description)}</p><div class="record-meta"><span>Raised ${escape(d.date)}</span><span>Event: ${escape(d.eventType||"Other")}</span><span>${escape(d.ref||"No reference")}</span><span>${escape(d.status||"Open")}</span></div>`;
   renderDeviation(d,arr);
 }
});

function renderDeviation(d,arr){
 const steps=[
  {key:"raise",name:"Raise",desc:"Deviation record created and assigned",needs:"Creation signature / authenticated user"},
  {key:"level1",name:"Level 1 Investigation",desc:"Initial investigation, containment and classification",needs:"Investigator signature"},
  {key:"root",name:"Root Cause",desc:"Evidence-based root cause and rationale",needs:"Root-cause approval"},
  {key:"capa",name:"CAPA / Action",desc:"Corrective / preventive action and owner",needs:"Action approval"},
  {key:"change",name:"Change Control",desc:"Controlled implementation where required",needs:"Change approval"},
  {key:"effect",name:"Effectiveness",desc:"Verify sustained effectiveness",needs:"Effectiveness approval"},
  {key:"final",name:"Final Signature & Lock",desc:"Final authorized approval locks deviation",needs:"Final signature"}
 ];
 const tl=document.getElementById("deviationTimeline");
 if(tl){
   const l1=window.NEO_TIMELINE?.remaining?.(d.level1DueAt)||{label:"—",expired:false},l2=window.NEO_TIMELINE?.remaining?.(d.level2DueAt)||{label:"—",expired:false};
   const tag=document.getElementById("deviationTimelineStatus");
   if(tag){tag.textContent=d.level1Escalated||d.level2Escalated?"TIMELINE BREACH":d.finalLocked?"FINAL — LOCKED":"ON TRACK";}
   tl.innerHTML=`<div class="timeline-card ${l1.expired&&!d.level1CompletedAt?"overdue":""}"><span>LEVEL 1 INVESTIGATION</span><b>${l1.label}</b><small>Deadline: ${window.NEO_TIMELINE?.fmt?.(d.level1DueAt)||"—"}</small></div><div class="timeline-card ${l2.expired&&!d.level2CompletedAt&&!d.finalLocked?"overdue":""}"><span>LEVEL 2 / FINAL COMPLETION</span><b>${l2.label}</b><small>Deadline: ${window.NEO_TIMELINE?.fmt?.(d.level2DueAt)||"—"}</small></div>`;
 }
 const holder=document.getElementById("workflowSteps");
 const locked=d.lockedStep||0;
 holder.innerHTML=steps.map((st,i)=>{
   const signed=Number.isFinite(locked)&&locked>i;
   const current=i===locked;
   const finalLocked=i<locked || d.finalLocked;
   return `<div class="deviation-step ${signed?"signed":""} ${current?"current":""} ${finalLocked?"locked":""}">
    <div class="step-badge">${signed?"✓":i+1}</div>
    <div class="step-body"><div class="step-top"><div><b>${st.name}</b><small>${st.desc}</small></div><span class="step-state">${signed?"SIGNED":current?"PENDING":"LOCKED UNTIL PRIOR STEP"}</span></div>
    <div class="step-detail"><span>${st.needs}</span>${current&&!d.finalLocked?`<button class="btn btn-primary sign-step" data-step="${i}">${i===6?"Final sign & lock":"Sign & lock step"}</button>`:""}${signed?`<span class="signed-note">Signed by ${escape(d.steps?.[i]?.userName||"authorized user")} · ${escape(d.steps?.[i]?.at||"")}</span>`:""}</div>
    </div></div>`;
 }).join("");
 document.getElementById("devLockTag").textContent=d.finalLocked?"LOCKED":"STEP "+(locked+1)+" ACTIVE";

 // linked evidence
 const ev=document.getElementById("linkedEvidence");
 const related = [
  ["INCIDENTS","incident.html","Open related incidents"],
  ["TRENDS","trends.html","Trend this record"],
  ["AUDIT TRAIL","audit-trail.html","View action history"],
  ["NEO AGENT","agent.html","Ask NEO about this deviation"]
 ];
 ev.innerHTML=related.map(x=>`<a class="card" href="${x[1]}"><div class="tag">${x[0]}</div><h3>${x[2]}</h3><p>Open the connected ${x[0].toLowerCase()} workspace.</p></a>`).join("");

 document.querySelectorAll(".sign-step").forEach(b=>b.addEventListener("click",()=>{
   if(Number(b.dataset.step)>locked)return;
   openSignature(d,Number(b.dataset.step),steps[b.dataset.step].name);
 }));
}

function openSignature(d,step,name){
 if(d.finalLocked){ const tag=document.getElementById("devLockTag"); if(tag)tag.textContent="FINAL — LOCKED"; return; }
 if((d.lockedStep||0)>step)return;
 const modal=document.getElementById("signatureModal");modal.hidden=false;document.body.classList.add("modal-open");
 document.getElementById("signatureMessage").textContent=`Authorize: ${name}`;
 document.getElementById("signatureLoginId").value=session()?.email||"";
 modal.dataset.step=step; modal.dataset.deviation=d.id;
}
function closeDeviationSignature(){
 const modal=document.getElementById("signatureModal"); if(modal){ modal.hidden=true; document.body.classList.remove("modal-open"); }
}
function verifyCredentials(loginId,password){
 const users=read(USERS,[]);
 const u=users.find(x=>(x.email===loginId.toLowerCase() || x.loginId===loginId));
 if(!u)return null;
 // NEO auth.js hash algorithm duplicated for demo signature validation
 let h=2166136261;for(let i=0;i<password.length;i++){h^=password.charCodeAt(i);h=Math.imul(h,16777619)}const hash=(h>>>0).toString(16);
 return u.passwordHash===hash?u:null;
}

document.addEventListener("DOMContentLoaded",()=>{
 document.getElementById("closeSignature")?.addEventListener("click",closeDeviationSignature);
 document.getElementById("signatureModal")?.addEventListener("click",e=>{if(e.target.id==="signatureModal")closeDeviationSignature();});
 document.getElementById("confirmSignature")?.addEventListener("click",()=>{
   const modal=document.getElementById("signatureModal"), dId=modal.dataset.deviation, step=Number(modal.dataset.step);
   const login=document.getElementById("signatureLoginId").value.trim().toLowerCase(), pass=document.getElementById("signaturePassword").value;
   const m=document.getElementById("signatureMessage"), u=verifyCredentials(login,pass);
   if(!u){m.textContent="Signature rejected. Login ID and password do not match an active NEO account.";return;}
   const arr=ensureSeed(),d=arr.find(x=>x.id===dId);
   if(!d){m.textContent="Deviation not found.";return;}
   const current=Number(d.lockedStep||0);
   if(d.finalLocked){m.textContent="This deviation is already finally locked. No further signature is required.";closeDeviationSignature();return;}
   if(step!==current){m.textContent="This workflow step is no longer the active step.";return;}
   d.steps=d.steps||[];
   d.steps[step]={userName:u.name,user:u.email,role:u.role,at:new Date().toISOString()};
   d.lockedStep=current+1;
   if(step===1)d.level1CompletedAt=Date.now();
   if(step===6){d.finalLocked=true;d.status="FINAL — LOCKED";d.level2CompletedAt=Date.now();}
   else d.status=["Raise","Level 1 Investigation","Root Cause","CAPA / Action","Change Control","Effectiveness","Final Signature & Lock"][step+1];
   write(DEV_KEY,arr);
   addTrail({type:"DEVIATION_STEP_SIGNED",recordId:d.id,section:d.dept,action:`Signed & locked: ${["Raise","Level 1 Investigation","Root Cause","CAPA / Action","Change Control","Effectiveness","Final Signature & Lock"][step]}`,details:`Authorized by ${u.email} (${u.role})`,changes:{step:"Locked",authorization:"Login ID + password",status:d.status}});
   m.textContent="Digital signature accepted. Step locked and audit trail updated.";
   closeDeviationSignature();
   setTimeout(()=>location.reload(),450);
 });
});
})();