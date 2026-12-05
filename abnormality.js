(() => {
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const dept=()=>{const s=read("neo-session",null);if(!s)return"UNKNOWN";if(s.role==="System Administrator")return"ALL";return {"QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex"}[s.role]||s.role};
document.addEventListener("DOMContentLoaded",()=>{
 const b=document.getElementById("runAbnormalityCheck"),o=document.getElementById("abnormalityResult");if(!b||!o)return;
 b.addEventListener("click",()=>{
   const app=document.getElementById("abnormalitySource").value,t=document.getElementById("abnormalityText").value.trim(),d=dept();
   if(!t){o.innerHTML='<div class="empty-state"><span>INPUT</span><b>Enter an observation.</b><small>NEO needs an abnormality or signal to review.</small></div>';return}
   const abnormal=/oos|oot|ooe|out of spec|abnormal|failure|error|unexpected|deviation|drift|mismatch|invalid|alert|exception|outlier/i.test(t);
   const type=/oos/i.test(t)?"OOS":/oot/i.test(t)?"OOT":/ooe/i.test(t)?"OOE":"Other";
   if(!abnormal){o.innerHTML='<div class="suggestion-card clear"><div class="eyebrow">SCREENING COMPLETE</div><h3>No clear deviation trigger.</h3><p>NEO recommends checking the applicable SOP and source record before taking action.</p></div>';return}
   const id="NEO-SUGGEST-"+String(Date.now()).slice(-6),a=read("neo-deviation-suggestions",[]);a.unshift({id,dept:d,source:app,observation:t,eventType:type,createdAt:Date.now(),status:"Pending Human Verification"});localStorage.setItem("neo-deviation-suggestions",JSON.stringify(a.slice(0,300)));
   o.innerHTML=`<div class="suggestion-card abnormal"><div class="eyebrow">DEVIATION SUGGESTION</div><h3>${type} — human verification required</h3><p>NEO identified a potential abnormality in ${app}. Review the source record and SOP before creating the controlled deviation.</p><div class="suggestion-meta"><span>Department: ${d}</span><span>Source: ${app}</span><span>${id}</span></div><div class="suggestion-actions"><a class="btn btn-primary" href="deviations.html?fromSuggestion=${encodeURIComponent(id)}#new">Review / raise deviation</a><a class="btn btn-ghost" href="support-command-center.html">Review source systems</a></div></div>`;
 });
});
})();