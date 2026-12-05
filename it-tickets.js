(() => {
const KEY="neo-it-tickets";
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}};
const write=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
const map={"System Administrator":"ALL","QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex"};
document.addEventListener("DOMContentLoaded",()=>{
 let arr=read();
 if(!arr.length){arr=[{id:"IT-1048",dept:"QC",title:"LIMS login timeout",priority:"High",status:"Assigned",assignee:"IT Support 01",country:"India",city:"Mumbai",role:"QC Analyst",employment:"Full-time",experience:"3–5 years",sla:"4 hours"},{id:"IT-1047",dept:"Manufacturing",title:"Production dashboard access",priority:"Medium",status:"In Progress",assignee:"IT Support 02",country:"India",city:"Pune",role:"Production Officer",employment:"Full-time",experience:"6–10 years",sla:"8 hours"},{id:"IT-1046",dept:"QA",title:"Document repository sync",priority:"Low",status:"Resolved",assignee:"System Admin",country:"UK",city:"London",role:"QA Executive",employment:"Part-time",experience:"10+ years",sla:"24 hours"}];write(arr)}
 const s=(()=>{try{return JSON.parse(localStorage.getItem("neo-session")||"null")}catch(e){return null}})(), scope=map[s?.role]||s?.role;
 const render=()=>{
  let data=read();
  if(scope && scope!=="ALL") data=data.filter(x=>x.dept===scope);
  const f=id=>document.getElementById(id).value;
  const filter={status:f("filterStatus"),assignee:f("filterAssignee"),country:f("filterCountry"),city:f("filterCity"),role:f("filterRole"),employment:f("filterEmployment"),experience:f("filterExperience")};
  data=data.filter(x=>(filter.status==="All"||x.status===filter.status)&&(filter.assignee==="All"||x.assignee===filter.assignee)&&(filter.country==="All"||x.country===filter.country)&&(filter.city==="All"||x.city===filter.city)&&(filter.role==="All"||x.role===filter.role)&&(filter.employment==="All"||x.employment===filter.employment)&&(filter.experience==="All"||x.experience===filter.experience));
  document.getElementById("ticketTable").innerHTML=data.map(x=>`<div class="ticket-row"><div><b>${x.id}</b><small>${x.dept}</small></div><div><b>${x.title}</b><small>${x.priority} priority</small></div><span class="status-pill">${x.status}</span><div><b>${x.assignee}</b><small>${x.sla} SLA</small></div><div><b>${x.city}, ${x.country}</b><small>${x.role} · ${x.employment} · ${x.experience}</small></div></div>`).join("")||'<div class="small-message">No tickets match the selected filters.</div>';
 };
 document.querySelectorAll(".ticket-filters select").forEach(x=>x.addEventListener("change",render));
 document.getElementById("newTicketToggle")?.addEventListener("click",()=>{const box=document.getElementById("newTicketBox");box.hidden=!box.hidden});
 document.getElementById("ticketForm")?.addEventListener("submit",e=>{
  e.preventDefault();const s=(()=>{try{return JSON.parse(localStorage.getItem("neo-session")||"null")}catch(e){return null}})();const dept=s?.role==="System Administrator"?"QA":scope;
  const x={id:"IT-"+String(Date.now()).slice(-4),dept:dept||"QA",title:document.getElementById("ticketTitle").value,priority:document.getElementById("ticketPriority").value,status:"Open",assignee:"System Admin",country:"India",city:"Mumbai",role:s?.role||"User",employment:"Full-time",experience:"3–5 years",sla:document.getElementById("ticketPriority").value==="Critical"?"2 hours":"8 hours"};
  const a=read();a.unshift(x);write(a);document.getElementById("ticketMessage").textContent=`${x.id} created and assigned for triage.`;e.target.reset();render();
 });
 render();
});
})();