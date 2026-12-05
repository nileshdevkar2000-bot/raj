(() => {
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const session=()=>read("neo-session",null);
const map={"System Administrator":"ALL","QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex","IT Service Desk":"IT","Auditor":"AUDIT"};
const safe=t=>String(t||"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
document.addEventListener("DOMContentLoaded",()=>{
 const s=session(), dept=document.body.dataset.departmentPage; if(!s)return;
 const userDept=map[s.role]||s.role;
 if(s.role!=="System Administrator" && userDept!==dept){location.replace("workspace.html");return;}

 const incidents=read("neo-incidents",[]), devs=read("neo-deviations",[]), tickets=read("neo-it-tickets",[]), trail=read("neo-audit-trail",[]);
 const iCount=incidents.filter(x=>s.role==="System Administrator"||x.dept===dept).length;
 const dCount=devs.filter(x=>s.role==="System Administrator"||x.dept===dept).length;
 const tCount=tickets.filter(x=>s.role==="System Administrator"||x.dept===dept).length;
 document.querySelector("[data-dept-incidents]")?.replaceChildren(document.createTextNode(iCount));
 document.querySelector("[data-dept-deviations]")?.replaceChildren(document.createTextNode(dCount));
 document.querySelector("[data-dept-tickets]")?.replaceChildren(document.createTextNode(tCount));
 document.querySelector("[data-dept-trends]")?.replaceChildren(document.createTextNode(Math.max(iCount,dCount)));

 const filteredTrail=trail.filter(x=>s.role==="System Administrator" || x.section===dept || x.department===dept).slice(0,8);
 const list=document.querySelector("[data-dept-audit]");
 if(list){
   list.innerHTML=filteredTrail.map(x=>`<div class="dept-audit-item"><div><b>${safe(x.action)}</b><small>${safe(x.recordId||"System")} · ${safe(x.userName||x.user||"User")} · ${new Date(x.at).toLocaleString()}</small></div><span>${safe(x.details||"")}</span></div>`).join("")||'<div class="small-message">No activity recorded yet for this department.</div>';
 }

 const p=read("neo-demo-products",[]);
 const pFiltered=p.filter(x=>s.role==="System Administrator"||x.dept===dept);
 const counts={};
 pFiltered.forEach(x=>{const k=x.type||"Incident";counts[k]=(counts[k]||0)+1});
 const keys=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]);
 document.querySelector("[data-majority-event]")?.replaceChildren(document.createTextNode(keys[0]||"—"));
 document.querySelector("[data-majority-count]")?.replaceChildren(document.createTextNode(`${keys[0]?counts[keys[0]]:0} events`));
 document.querySelector("[data-minority-event]")?.replaceChildren(document.createTextNode(keys.length>1?keys[keys.length-1]:"—"));
 document.querySelector("[data-minority-count]")?.replaceChildren(document.createTextNode(`${keys.length>1?counts[keys[keys.length-1]]:0} events`));
 const prodCount={}; pFiltered.forEach(x=>{prodCount[x.product]=(prodCount[x.product]||0)+1});
 const prodKeys=Object.keys(prodCount).sort((a,b)=>prodCount[b]-prodCount[a]);
 document.querySelector("[data-top-product]")?.replaceChildren(document.createTextNode(prodKeys[0]||"—"));
 document.querySelector("[data-top-product-count]")?.replaceChildren(document.createTextNode(`${prodKeys[0]?prodCount[prodKeys[0]]:0} signals`));

 const out=document.querySelector("[data-dept-agent-output]");
 document.querySelectorAll("[data-dept-prompt]").forEach(btn=>btn.addEventListener("click",()=>{
   const q=btn.dataset.deptPrompt;
   if(out)out.textContent=`NEO (${dept}) demo response: ${q.replace("this department",dept)} Evidence, activity and actions remain scoped to ${dept}. Any controlled action requires the appropriate human signature.`;
 }));
});
})();