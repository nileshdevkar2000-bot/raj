(() => {
const read=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const s=()=>read("neo-session",null);
const map={"System Administrator":"ALL","QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex","IT Service Desk":"IT","Auditor":"AUDIT","QMS":"QMS","Quality Management System":"QMS","Engineering":"Engineering","Validation":"Validation","EHS":"EHS","Training":"Training","Data Integrity":"Data Integrity","Quality Control":"QC","Quality Assurance":"QA","Clinical Operations":"Clinical Trial","Regulatory":"Regulatory Affairs"};
const dept=()=>{const u=s();return u?.role==="System Administrator"?"ALL":(map[u?.role]||u?.role||"UNKNOWN")};
const esc=t=>String(t??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const scoped=arr=>{const d=dept();return d==="ALL"?arr:arr.filter(x=>(x.dept||x.department||x.section)===d)};
const records=()=>[
 ...scoped(read("neo-incidents",[])).map(x=>({...x,recordType:"Incident"})),
 ...scoped(read("neo-deviations",[])).map(x=>({...x,recordType:"Deviation"})),
 ...scoped(read("neo-it-tickets",[])).map(x=>({...x,recordType:"IT Ticket"})),
 ...scoped(read("neo-audit-trail",[])).map(x=>({...x,recordType:"Audit Event"}))
];
function localAnswer(q){
 const d=dept(),l=q.toLowerCase(),data=records();
 const other=["QA","QC","Manufacturing","Production","Supply Chain","R&D","Clinical Trial","Regulatory Affairs","Pharmacovigilance","Complaint Handling","Opex"].filter(x=>x!==d).find(x=>d!=="ALL"&&l.includes(x.toLowerCase()));
 if(other)return {title:`Access restricted · ${other}`,answer:`Your account is scoped to ${d}. I cannot reveal or operate ${other} records. Shared QMS, Audit and the ${d} NEO Agent remain available.`,sources:[["ACCESS-POLICY","Department scope",d,"Other department blocked"]],actions:["Open QMS","Open Audit Trail"]};
 const terms=l.split(/\s+/).filter(x=>x.length>3),hits=data.filter(x=>terms.some(t=>`${x.id} ${x.title||""} ${x.desc||x.description||""} ${x.product||""}`.toLowerCase().includes(t))).slice(0,6);
 if(hits.length)return {title:`Search results · ${d}`,answer:`I found ${hits.length} matching authorized record(s) in your ${d} scope.`,sources:hits.map(x=>[x.id,x.title||x.recordType,`${x.recordType} · ${x.dept||d}`,x.status||"Open"]),actions:hits.slice(0,3).map(x=>`Open ${x.recordType} ${x.id}`)};
 if(/abnormal|anomal|outlier|exception|unexpected|deviation suggestion|suggest deviation/.test(l))return {title:`Abnormality screening · ${d}`,answer:`Use the single NEO Abnormality Monitor in QMS & Compliance. Give NEO the application source and observed signal; it will screen it against the configured SOP/evidence workflow and suggest OOS, OOT, OOE or Other before a human decides whether to raise the deviation.`,sources:[["QMS-ABNORMALITY","NEO abnormality monitor",d,"Human verification required"]],actions:["Open QMS","Open Support"]};
 if(/root cause|why did|cause/.test(l))return {title:`Root cause support · ${d}`,answer:`I can compare authorized incidents and deviations, screen People / Process / Equipment / Material / Method signals and show supporting records. Confirm the actual cause against original evidence before signing.`,sources:[[data[0]?.id||"NEO-SCOPE","Authorized evidence set",d,"Human confirmation required"]],actions:["Open Root Cause","Open Audit Trail"]};
 if(/trend|product|majority|minority/.test(l))return {title:`Product trend support · ${d}`,answer:`I can explain product-wise event counts, majority/minority event classes, recurring patterns and severity distribution for your authorized ${d} activity.`,sources:[["TREND-SCOPE","Product trend set",d,"Authorized activity only"]],actions:["Open Trends","Open Support"]};
 if(/finaliz|event report|report/.test(l))return {title:`Event report finalization · ${d}`,answer:`Use incident/deviation history, audit trail, root-cause review, CAPA status and connected source applications before the final human signature.`,sources:[["FINALIZATION","Controlled checklist",d,"Human approval required"]],actions:["Open Finalization","Open Support"]};
 if(/sap|lims|labsolutions|labex|tiamo|spectrum|chromeleon|empower/.test(l))return {title:`Source application support · ${d}`,answer:`Open the application gateway for the source you named. Its URL is customer-configurable and remains inside the authenticated department workflow.`,sources:[["APPLICATION-GATEWAY","Connected source",d,"Controlled entry point"]],actions:["Open Support","Open Finalization"]};
 return {title:`NEO Agent · ${d}`,answer:`I am the ${d} NEO Agent. Ask me about incidents, deviations, OOS/OOT/OOE, SOPs, CAPA, audit evidence, product trends, connected applications, finalization, root cause, IT tickets or any authorized activity in this department.`,sources:[["NEO-SCOPE","Authenticated workspace",d,"Evidence-first + human approval"]],actions:["Open QMS","Open Support","Open Audit Trail"]};
}
function renderUser(t){return `<div class="message user-message"><div class="message-label">YOU</div><div class="message-body">${esc(t)}</div></div>`}
function renderAgent(r,live=false){return `<div class="message agent-message"><div class="message-label"><span class="agent-mini">N</span>NEO</div><div class="agent-bubble"><div class="agent-live-badge">${live?"LIVE AI":"LOCAL AGENT"}</div><h3>${esc(r.title)}</h3><p>${esc(r.answer)}</p><div class="evidence-box"><div class="box-head"><b>EVIDENCE PATH</b><span>${esc(dept())} SCOPE</span></div>${r.sources.map(x=>`<div class="evidence-row"><div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div><div><small>${esc(x[2])}</small><small>${esc(x[3])}</small></div></div>`).join("")}</div><div class="agent-actions">${r.actions.map(a=>`<button class="inline-action" data-action="${esc(a)}">${esc(a)} →</button>`).join("")}</div><div class="human-gate"><span>ACCESS GATE</span> Scope: ${esc(dept())}. NEO does not expose another department.</div></div></div>`}
async function askLive(q){
 const u=s(),body={message:q,department:dept(),role:u?.role||"",records:records().slice(0,40)};
 try{
  const r=await fetch("/api/agent",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(r.ok){const j=await r.json();if(j.text)return {live:!!j.live,title:j.title||`NEO · ${dept()}`,answer:j.text,sources:(j.evidence||[]).map(x=>[x.id||"LOCAL",x.title||"Indexed source",x.path||dept(),`Evidence score ${x.score??"n/a"}`]).concat((j.evidence||[]).length?[]:[["LOCAL-STATUS","Offline agent status",dept(),j.mode||"No source matched"]]),actions:["Open QMS","Open Audit Trail"]}}
 }catch(e){}
 return {...localAnswer(q),live:false};
}
document.addEventListener("DOMContentLoaded",()=>{
 if(!document.body.classList.contains("agent-page"))return;
 const u=s();if(!u){location.replace("login.html");return}
 const scope=document.getElementById("agentScope");if(scope)scope.innerHTML=`<b>${esc(u.role)}</b> · <span>${esc(dept())} scope</span>`;
 const thread=document.getElementById("agentThread"),input=document.getElementById("agentInput"),form=document.getElementById("agentForm"),intro=document.getElementById("agentIntro");
 const ask=async q=>{
  if(!q.trim())return;if(intro)intro.style.display="none";thread.insertAdjacentHTML("beforeend",renderUser(q));
  const r=await askLive(q);thread.insertAdjacentHTML("beforeend",renderAgent(r,r.live));document.dispatchEvent(new CustomEvent("neo:reply",{detail:r.answer||""}));
  thread.lastElementChild?.querySelectorAll(".inline-action").forEach(b=>b.addEventListener("click",()=>{
   const a=b.dataset.action||"",id=a.match(/(INC-\d+|DEV-\d+)/i);
   if(id)location.href=id[1].startsWith("INC")?`incident-detail.html?id=${encodeURIComponent(id[1])}`:`deviation.html?id=${encodeURIComponent(id[1])}`;
   else if(a.includes("QMS"))location.href="qms.html";else if(a.includes("Support"))location.href="support-command-center.html";else if(a.includes("Audit Trail"))location.href="audit-trail.html";else if(a.includes("Trends"))location.href="trends.html";else if(a.includes("Root Cause"))location.href="root-cause.html";else if(a.includes("Finalization"))location.href="finalization.html";else if(a.includes("Audit"))location.href="audit.html";
  }));
  thread.scrollTop=thread.scrollHeight;input.value="";
 };
 form?.addEventListener("submit",e=>{e.preventDefault();ask(input.value)});
 document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>ask(b.dataset.prompt)));
 document.querySelectorAll(".prompt-chip").forEach(b=>b.addEventListener("click",()=>ask(b.dataset.prompt)));
 document.getElementById("newThread")?.addEventListener("click",()=>{thread.innerHTML="";if(intro)intro.style.display="";input.value="";input.focus()});
});
})();