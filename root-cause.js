(() => {
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const score=(t,rs)=>rs.reduce((n,r)=>n+(r.test(t)?1:0),0);
document.addEventListener("DOMContentLoaded",()=>{
const s=read("neo-session",null),dept=s?.role==="System Administrator"?"ALL":({"QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex"}[s?.role]||s?.role);
const all=[...read("neo-deviations",[]).filter(x=>dept==="ALL"||x.dept===dept).map(x=>({...x,type:"Deviation"})),...read("neo-incidents",[]).filter(x=>dept==="ALL"||x.dept===dept).map(x=>({...x,type:"Incident"}))];
const sel=document.getElementById("rcRecord");sel.innerHTML=all.map((x,i)=>`<option value="${i}">${x.id} — ${x.title}</option>`).join("")||"<option>No authorized records</option>";
document.getElementById("runRootCause").addEventListener("click",()=>{
const item=all[Number(sel.value)];if(!item)return;const text=`${item.title} ${item.description||item.desc||""} ${item.ref||""} ${item.product||""}`.toLowerCase();
const ranked=[["Process / SOP",score(text,[/sop/,/procedure/,/step/,/process/,/cleaning/])],["Equipment / Instrument",score(text,[/instrument/,/hplc/,/gc\b/,/equipment/,/chromeleon/,/empower/,/labsolutions/])],["Material / Supplier",score(text,[/material/,/supplier/,/vendor/,/reagent/])],["People",score(text,[/operator/,/training/,/analyst/,/human error/,/missed/])],["Method / System",score(text,[/method/,/lims/,/system/,/software/,/data/])]].sort((a,b)=>b[1]-a[1]);
const filter=document.getElementById("rcCategory").value, candidate=filter==="All"?ranked[0]:ranked.find(x=>x[0]===filter)||ranked[0];
document.getElementById("rcTitle").textContent=`Potential root-cause direction: ${candidate[0]}`;
document.getElementById("rcResult").innerHTML=`<div class="rc-grid"><div><span class="tag">OBSERVATION</span><h3>${item.title}</h3><p>${item.description||item.desc||"No description."}</p></div><div><span class="tag">CANDIDATE</span><h3>${candidate[0]}</h3><p>Screening signal score: ${candidate[1]}. Human confirmation is required before recording the root cause.</p></div></div><div class="human-gate"><span>HUMAN GATE</span> Verify against source records, interviews, procedures and system data before signing.</div>`;
const tr=read("neo-audit-trail",[]);tr.unshift({type:"ROOT_CAUSE_ANALYSIS",recordId:item.id,section:dept,action:"Ran root cause analysis",details:`Candidate: ${candidate[0]}`,user:s?.email||"",userName:s?.name||"",role:s?.role||"",at:new Date().toISOString()});localStorage.setItem("neo-audit-trail",JSON.stringify(tr.slice(0,600)));
});
});
})();