(() => {
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const dept=()=>{const s=read("neo-session",null);if(!s)return "UNKNOWN";if(s.role==="System Administrator")return "ALL";return {"QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex"}[s.role]||s.role};
document.addEventListener("DOMContentLoaded",()=>{
 const d=dept(),devs=read("neo-deviations",[]).filter(x=>d==="ALL"||x.dept===d),inc=read("neo-incidents",[]).filter(x=>d==="ALL"||x.dept===d),tickets=read("neo-it-tickets",[]).filter(x=>d==="ALL"||x.dept===d);
 document.getElementById("openDeviationCount")?.replaceChildren(document.createTextNode(devs.filter(x=>!x.finalLocked).length));
 document.getElementById("majorDeviationCount")?.replaceChildren(document.createTextNode(devs.filter(x=>["Major","Critical"].includes(x.severity)&&!x.finalLocked).length));
 document.getElementById("openIncidentCount")?.replaceChildren(document.createTextNode(inc.filter(x=>!x.locked).length));
 document.getElementById("unsignedCount")?.replaceChildren(document.createTextNode(devs.filter(x=>!x.finalLocked).length));
 const list=document.getElementById("qmsDeviationList");if(list)list.innerHTML=devs.slice(0,10).map(x=>`<a class="compact-item" href="deviation.html?id=${encodeURIComponent(x.id)}"><div><b>${x.id}</b><small>${x.dept} · ${x.severity}</small></div><div><b>${x.title}</b><small>${x.status||"Open"}</small></div><span>Open →</span></a>`).join("")||'<div class="small-message">No deviations in this authorized department.</div>';
 const activity=document.getElementById("qmsDepartmentActivity");if(activity){
  const a=[...devs.map(x=>({id:x.id,title:x.title,type:"Deviation",time:x.createdAt||x.date})),...inc.map(x=>({id:x.id,title:x.title,type:"Incident",time:x.createdAt||x.date})),...tickets.map(x=>({id:x.id,title:x.title,type:"IT Ticket",time:x.createdAt}))].sort((a,b)=>new Date(b.time)-new Date(a.time)).slice(0,12);
  activity.innerHTML=a.map(x=>`<div class="compact-item"><div><b>${x.id}</b><small>${x.type}</small></div><div><b>${x.title}</b><small>${d} scope</small></div><span>${new Date(x.time).toLocaleDateString()}</span></div>`).join("")||'<div class="small-message">No department activity yet.</div>';
 }
});
})();