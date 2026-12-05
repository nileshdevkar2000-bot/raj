(() => {
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const apps=["SAP","LIMS LAX","LABEX","LabSolutions","TIAMO","SPECTRUME","Chromeleon","Empower"];
const roleDept={"System Administrator":"ALL","QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex"};
document.addEventListener("DOMContentLoaded",()=>{
 const s=read("neo-session",null),dept=s?.role==="System Administrator"?"ALL":(roleDept[s?.role]||s?.role);
 const all=[...read("neo-deviations",[]).filter(x=>dept==="ALL"||x.dept===dept).map(x=>({...x,type:"Deviation"})),...read("neo-incidents",[]).filter(x=>dept==="ALL"||x.dept===dept).map(x=>({...x,type:"Incident"}))];
 document.getElementById("finalRecord").innerHTML=all.map(x=>`<option>${x.id} — ${x.title}</option>`).join("")||"<option>No authorized records</option>";
 document.getElementById("sourceChecks").innerHTML=apps.map(a=>`<div class="source-check-row"><div><b>${a}</b><small>Review source before finalization</small></div><div><a class="btn btn-ghost" href="application-gateway.html?app=${encodeURIComponent(a)}">Open</a><label class="check"><input class="app-check" type="checkbox"> Reviewed</label></div></div>`).join("");
 document.getElementById("prepareSignature").addEventListener("click",()=>{
  const ok=[...document.querySelectorAll(".final-check")].every(x=>x.checked)&&[...document.querySelectorAll(".app-check")].every(x=>x.checked);
  const m=document.getElementById("finalMessage");if(!ok){m.textContent="Complete all review and application checks before final signature.";return}
  const rec=document.getElementById("finalRecord").value,tr=read("neo-audit-trail",[]);
  tr.unshift({type:"FINALIZATION_READY",recordId:rec,section:dept,action:"Prepared event report for final signature",details:"Source systems + history + root cause + audit trail checked",user:s?.email||"",userName:s?.name||"",role:s?.role||"",at:new Date().toISOString()});
  localStorage.setItem("neo-audit-trail",JSON.stringify(tr.slice(0,600)));m.textContent=`${rec} is ready for final human signature and lock.`;
 });
});
})();