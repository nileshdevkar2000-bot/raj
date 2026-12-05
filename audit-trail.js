(() => {
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16)};
const deptMap={"QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex","IT Service Desk":"IT"};
const session=()=>read("neo-session",null);
const render=()=>{
 const s=session(),filter=document.getElementById("auditDeptFilter")?.value||"Current scope",list=document.getElementById("auditTrailList");
 let arr=read("neo-audit-trail",[]), userDept=deptMap[s?.role]||s?.role;
 if(s?.role!=="System Administrator")arr=arr.filter(x=>x.section===userDept||x.department===userDept);
 else if(filter!=="All"&&filter!=="Current scope")arr=arr.filter(x=>x.section===filter||x.department===filter);
 list.innerHTML=arr.map(x=>`<div class="trail-row"><div class="trail-time">${new Date(x.at).toLocaleString()}</div><div><b>${x.action}</b><small>${x.recordId||"System"} · ${x.section||x.department||"System"}</small></div><div><span>${x.userName||"User"}</span><small>${x.user||""} · ${x.role||""}</small></div><div class="trail-detail">${x.details||""}${x.changes?`<br><strong>Changes:</strong> ${Object.entries(x.changes).map(([k,v])=>`${k}: ${v}`).join(" · ")}`:""}</div></div>`).join("")||'<div class="small-message">No actions have been recorded in the selected scope.</div>';
};
const close=()=>{const m=document.getElementById("clearTrailModal");if(m){m.hidden=true;document.body.classList.remove("modal-open")}};
document.addEventListener("DOMContentLoaded",()=>{
 const s=session(),clear=document.getElementById("clearDemoTrail"); if(s?.role==="System Administrator"&&clear)clear.hidden=false;
 render();document.getElementById("auditDeptFilter")?.addEventListener("change",render);document.getElementById("refreshTrail")?.addEventListener("click",render);
 clear?.addEventListener("click",()=>{if(s?.role==="System Administrator"){document.getElementById("clearTrailModal").hidden=false;document.body.classList.add("modal-open")}});
 document.getElementById("closeTrailModal")?.addEventListener("click",close);document.getElementById("clearTrailModal")?.addEventListener("click",e=>{if(e.target.id==="clearTrailModal")close()});
 document.getElementById("confirmClearTrail")?.addEventListener("click",()=>{
  const id=document.getElementById("trailAdminId").value.trim().toLowerCase(),pw=document.getElementById("trailAdminPass").value,m=document.getElementById("clearTrailMessage"),users=read("neo-users",[]),u=users.find(x=>x.email===id);
  if(!s||s.role!=="System Administrator"||!u||u.role!=="System Administrator"||u.passwordHash!==hash(pw)){m.textContent="Administrator authentication failed.";return;}
  const old=read("neo-audit-trail",[]);write("neo-audit-trail",[{type:"AUDIT_TRAIL_CLEAR",recordId:"SYSTEM",section:"System",action:"Cleared demo audit trail",details:"Demo trail cleared by System Administrator",user:id,userName:u.name||id,role:"System Administrator",at:new Date().toISOString()},...old.filter(x=>x.type!=="AUDIT_TRAIL_CLEAR").slice(0,49)]);
  m.textContent="Demo trail cleared. The administrator action remains recorded.";setTimeout(()=>{close();render()},400);
 });
});
})();