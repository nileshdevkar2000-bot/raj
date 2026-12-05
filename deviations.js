(() => {
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const sess=()=>read("neo-session",null);
const map={"QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex"};
const dept=()=>{const s=sess();return s?.role==="System Administrator"?"ALL":(map[s?.role]||s?.role)};
const ensure=()=>{let a=read("neo-deviations",[]);if(!a.length){a=[{id:"DEV-24017",dept:"Manufacturing",severity:"Major",eventType:"Other",title:"Cleaning process deviation",date:"2026-09-18",createdAt:new Date("2026-09-18").getTime(),ref:"BATCH-MFG-24017",description:"Cleaning cycle did not complete the expected controlled step.",status:"Level 1 Investigation",lockedStep:0,steps:[]},{id:"DEV-23698",dept:"QC",severity:"Major",eventType:"OOS",title:"Repeated OOS investigation",date:"2026-09-11",createdAt:new Date("2026-09-11").getTime(),ref:"QC-OOS-23698",description:"Repeated out-of-specification event linked to historical analytical events.",status:"Root Cause",lockedStep:2,steps:[]}];write("neo-deviations",a)}return a};
const addTrail=e=>{const s=sess(),a=read("neo-audit-trail",[]);a.unshift({...e,user:s?.email||"NEO",userName:s?.name||"NEO",role:s?.role||"System",section:e.section||dept(),department:e.section||dept(),at:new Date().toISOString()});write("neo-audit-trail",a.slice(0,1000))};
document.addEventListener("DOMContentLoaded",()=>{
 const list=document.getElementById("deviationList"),form=document.getElementById("deviationForm"),all=ensure(),d=dept();
 const visible=d==="ALL"?all:all.filter(x=>x.dept===d);
 if(list)list.innerHTML=visible.map(x=>`<div class="deviation-row"><div><b>${x.id}</b><small>${x.dept} · ${x.eventType||"Other"}</small></div><div><b>${x.title}</b><small>${x.ref||"No reference"}</small></div><span class="severity-chip ${String(x.severity).toLowerCase()}">${x.severity}</span><div><span class="status-pill">${x.status||"Open"}</span></div><a class="btn btn-ghost" href="deviation.html?id=${encodeURIComponent(x.id)}">Open →</a></div>`).join("")||'<div class="small-message">No deviations in your authorized department.</div>';
 if(new URLSearchParams(location.search).get("new")==="1")document.getElementById("new")?.scrollIntoView({behavior:"smooth"});
 const sev=document.getElementById("devSeverity"),preview=document.getElementById("devLevel2Preview");sev?.addEventListener("change",()=>{if(preview)preview.textContent=sev.value==="Critical"?"24 hours":sev.value==="Major"?"48 hours":"72 hours"});
 form?.addEventListener("submit",e=>{
  e.preventDefault();const s=sess();if(!s)return;
  const selected=d==="ALL"?document.getElementById("devDept").value:d;if(!selected){document.getElementById("devCreateMessage").textContent="Select a department.";return}
  const now=Date.now(),severity=sev.value,q=window.NEO_TIMELINE?.sla?.(severity)||{l1:86400000,l2:severity==="Major"?172800000:259200000};
  const item={id:"DEV-"+String(now).slice(-6),dept:selected,severity,eventType:document.getElementById("devEventType").value,eventRef:document.getElementById("devEventRef").value.trim(),title:document.getElementById("devTitle").value.trim(),date:document.getElementById("devDate").value||new Date(now).toISOString(),createdAt:now,ref:document.getElementById("devRef").value.trim(),description:document.getElementById("devDescription").value.trim(),immediate:document.getElementById("devImmediate").checked,status:"Level 1 Investigation",lockedStep:0,steps:[],createdBy:s.email,level1DueAt:now+q.l1,level2DueAt:now+q.l2};
  all.unshift(item);write("neo-deviations",all);addTrail({type:"DEVIATION_CREATED",recordId:item.id,section:item.dept,action:"Raised new deviation",details:`${item.title} / ${item.severity} / ${item.eventType}`,changes:{level1DueAt:item.level1DueAt,level2DueAt:item.level2DueAt}});
  document.getElementById("devCreateMessage").textContent=`${item.id} created. Opening controlled record…`;setTimeout(()=>location.href=`deviation.html?id=${encodeURIComponent(item.id)}`,250);
 });
 const fromSuggestion=new URLSearchParams(location.search).get("fromSuggestion");
 if(fromSuggestion&&form){const s=read("neo-deviation-suggestions",[]).find(x=>x.id===fromSuggestion);if(s){document.getElementById("devDept").value=d==="ALL"?s.dept:d;document.getElementById("devSeverity").value="Major";document.getElementById("devEventType").value=s.eventType||"Other";document.getElementById("devDescription").value=s.observation||"";document.getElementById("devTitle").value=`NEO suggested deviation from ${s.source}`;}}
});
})();