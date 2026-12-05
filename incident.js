(() => {
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const sess=()=>read("neo-session",null);
const esc=s=>String(s??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const deptMap={"QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex"};
const userDept=()=>{const s=sess();return s?.role==="System Administrator"?"ALL":(deptMap[s?.role]||s?.role||"UNKNOWN")};
const visible=arr=>{const d=userDept();return d==="ALL"?arr:arr.filter(x=>x.dept===d)};
const addTrail=x=>{const s=sess(),a=read("neo-audit-trail",[]);a.unshift({...x,user:s?.email||"NEO",userName:s?.name||"NEO",role:s?.role||"System",section:x.section||userDept(),department:x.section||userDept(),at:new Date().toISOString()});write("neo-audit-trail",a.slice(0,1000))};
const seed=()=>{
 let a=read("neo-incidents",[]);
 if(!a.length){const now=Date.now(),q=window.NEO_TIMELINE?.sla?.("Major")||{l1:86400000,l2:172800000};a=[{id:"INC-10421",dept:"QC",severity:"Major",title:"Analytical event during testing",date:new Date(now-3600000).toISOString(),createdAt:now-3600000,product:"Product A / India",eventType:"OOS",eventRef:"QC-OOS-10421",desc:"Laboratory event requiring documented assessment.",status:"Triage",locked:false,steps:[],level1DueAt:now-3600000+q.l1,level2DueAt:now-3600000+q.l2}];write("neo-incidents",a)}
 return a;
};
const verify=(id,pw)=>{const u=read("neo-users",[]).find(x=>x.email===id.toLowerCase());if(!u)return null;let h=2166136261;for(let i=0;i<pw.length;i++){h^=pw.charCodeAt(i);h=Math.imul(h,16777619)}return u.passwordHash===(h>>>0).toString(16)?u:null};

document.addEventListener("DOMContentLoaded",()=>{
 const form=document.getElementById("incidentForm");
 if(form){
  const s=sess(),deptEl=document.getElementById("incidentDept");
  if(s&&s.role!=="System Administrator"){deptEl.value=userDept();deptEl.disabled=true}
  form.addEventListener("submit",e=>{
   e.preventDefault();if(!s)return;
   const dept=deptEl.value;if(userDept()!=="ALL"&&dept!==userDept()){document.getElementById("incidentMessage").textContent=`This account can only raise incidents in ${userDept()}.`;return}
   const severity=document.getElementById("incidentSeverity").value,now=Date.now(),q=window.NEO_TIMELINE?.sla?.(severity)||{l1:86400000,l2:severity==="Major"?172800000:severity==="Minor"?259200000:86400000};
   const item={id:"INC-"+String(now).slice(-6),dept,severity,eventType:document.getElementById("incidentEventType").value,eventRef:document.getElementById("incidentEventRef").value.trim(),title:document.getElementById("incidentTitle").value.trim(),date:document.getElementById("incidentDate").value||new Date(now).toISOString(),createdAt:now,product:document.getElementById("incidentProduct").value.trim(),desc:document.getElementById("incidentDesc").value.trim(),status:"Triage",locked:false,steps:[],createdBy:s.email,level1DueAt:now+q.l1,level2DueAt:now+q.l2};
   const a=read("neo-incidents",[]);a.unshift(item);write("neo-incidents",a);
   const p=read("neo-demo-products",[]);p.unshift({type:"Incident",product:item.product||"Unspecified",dept,createdAt:now});write("neo-demo-products",p.slice(0,500));
   addTrail({type:"INCIDENT_CREATED",recordId:item.id,section:dept,action:"Raised incident",details:`${item.title} / ${item.severity} / ${item.eventType}`,changes:{level1DueAt:item.level1DueAt,level2DueAt:item.level2DueAt}});
   document.getElementById("incidentMessage").textContent=`${item.id} created. Opening incident record…`;setTimeout(()=>location.href=`incident-detail.html?id=${encodeURIComponent(item.id)}`,250);
  });
 }
 const list=document.getElementById("incidentList");
 if(list){
  const arr=visible(seed());list.innerHTML=arr.map(x=>`<a class="incident-list-row" href="incident-detail.html?id=${encodeURIComponent(x.id)}"><div><b>${esc(x.id)}</b><small>${esc(x.dept)} · ${esc(x.eventType||"Other")}</small></div><div><b>${esc(x.title)}</b><small>${esc(x.product||"No product")}</small></div><span class="severity-chip ${String(x.severity).toLowerCase()}">${esc(x.severity)}</span><span class="status-pill">${x.locked?"LOCKED":esc(x.status||"Open")}</span></a>`).join("")||'<div class="small-message">No incidents in your authorized department.</div>';
 }
 const header=document.getElementById("incidentHeader");if(!header)return;
 const id=new URLSearchParams(location.search).get("id"),d=visible(seed()).find(x=>x.id===id);
 if(!d){header.innerHTML="<h1>Incident not found or outside your department.</h1>";return}
 header.innerHTML=`<div class="eyebrow gradient">${esc(d.dept)} / ${esc(d.severity)}</div><h1>${esc(d.id)} — ${esc(d.title)}</h1><p>${esc(d.desc)}</p><div class="record-meta"><span>Event: ${esc(d.eventType||"Other")}</span><span>Product: ${esc(d.product||"—")}</span><span>Status: ${esc(d.status||"Open")}</span><span>${d.locked?"FINAL LOCKED":"OPEN"}</span></div>`;
 const steps=[["Raise","Incident created and authenticated"],["Triage","Initial classification and containment"],["Level 1 Investigation","Evidence and initial conclusion"],["Deviation Assessment","NEO/human assessment of deviation need"],["Level 2 / Corrective Action","Action owner and due date"],["Final Signature & Lock","Authorized login ID + password"]];
 const holder=document.getElementById("incidentWorkflow"),complete=d.locked?steps.length:(d.lockStep||1);
 holder.innerHTML=steps.map((st,i)=>`<div class="deviation-step ${i<complete?"signed":""} ${i===complete&&!d.locked?"current":""}"><div class="step-badge">${i<complete?"✓":i+1}</div><div class="step-body"><div class="step-top"><div><b>${st[0]}</b><small>${st[1]}</small></div><span class="step-state">${i<complete?"COMPLETED":i===complete?"CURRENT":"PENDING"}</span></div></div></div>`).join("");
 const l1=window.NEO_TIMELINE?.remaining?.(d.level1DueAt)||{label:"—",expired:false},l2=window.NEO_TIMELINE?.remaining?.(d.level2DueAt)||{label:"—",expired:false};
 document.getElementById("incidentTimeline").innerHTML=`<div class="timeline-card ${l1.expired&&!d.level1CompletedAt?"overdue":""}"><span>LEVEL 1 INVESTIGATION</span><b>${l1.label}</b><small>Deadline: ${window.NEO_TIMELINE?.fmt?.(d.level1DueAt)||"—"}</small></div><div class="timeline-card ${l2.expired&&!d.level2CompletedAt&&!d.locked?"overdue":""}"><span>LEVEL 2 / FINAL COMPLETION</span><b>${l2.label}</b><small>Deadline: ${window.NEO_TIMELINE?.fmt?.(d.level2DueAt)||"—"}</small></div>`;
 const tag=document.getElementById("incidentTimelineStatus");tag.textContent=(d.timelineEscalated||d.level2Escalated)?"TIMELINE BREACH":d.locked?"FINAL — LOCKED":"ON TRACK";
 if(!d.locked){
   const btn=document.createElement("button");btn.className="btn btn-primary";btn.style.marginTop="15px";btn.textContent="Sign & lock incident";btn.onclick=()=>document.getElementById("incidentModal").hidden=false;holder.parentElement.appendChild(btn);
 } else document.getElementById("incidentLockTag").textContent="FINAL — LOCKED";
 const trail=read("neo-audit-trail",[]).filter(x=>x.recordId===d.id);document.getElementById("incidentTrail").innerHTML=trail.map(x=>`<div class="trail-row"><div class="trail-time">${new Date(x.at).toLocaleString()}</div><div><b>${esc(x.action)}</b><small>${esc(x.userName)} · ${esc(x.role)}</small></div><div class="trail-detail">${esc(x.details||"")}</div></div>`).join("")||'<div class="small-message">No activity recorded yet.</div>';
 document.getElementById("closeIncidentModal")?.addEventListener("click",()=>document.getElementById("incidentModal").hidden=true);
 document.getElementById("confirmIncidentLock")?.addEventListener("click",()=>{
   const u=verify(document.getElementById("incidentSigId").value.trim(),document.getElementById("incidentSigPass").value),m=document.getElementById("incidentSigMessage");
   if(!u){m.textContent="Signature rejected. Login ID and password do not match.";return}
   const arr=read("neo-incidents",[]),idx=arr.findIndex(x=>x.id===d.id);if(idx<0||arr[idx].locked){m.textContent="This incident is already locked.";document.getElementById("incidentModal").hidden=true;return}
   arr[idx].locked=true;arr[idx].status="FINAL — LOCKED";arr[idx].lockedBy=u.email;arr[idx].lockedAt=Date.now();arr[idx].level2CompletedAt=Date.now();write("neo-incidents",arr);
   addTrail({type:"INCIDENT_LOCKED",recordId:d.id,section:d.dept,action:"Signed & locked incident",details:`Final authorization by ${u.email} (${u.role})`,changes:{status:"FINAL — LOCKED",lockedAt:Date.now()}});
   document.getElementById("incidentModal").hidden=true;setTimeout(()=>location.reload(),300);
 });
});
})();