(() => {
const DAY=86400000;
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const sess=()=>read("neo-session",null);
const deptMap={"System Administrator":"ALL","QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex"};
const dept=()=>{const s=sess();return s?.role==="System Administrator"?"ALL":(deptMap[s?.role]||s?.role||"UNKNOWN")};
const sla=severity=>severity==="Critical"?{l1:DAY,l2:DAY}:severity==="Major"?{l1:DAY,l2:2*DAY}:{l1:DAY,l2:3*DAY};
const fmt=ts=>ts?new Date(ts).toLocaleString():"—";
const remaining=ts=>{
  if(!ts)return{ms:0,label:"—",expired:false};
  const ms=ts-Date.now(),a=Math.abs(ms),h=Math.floor(a/3600000),d=Math.floor(h/24),hh=h%24,m=Math.floor((a%3600000)/60000);
  return {ms,label:ms>=0?(d?`${d}d ${hh}h remaining`:`${hh}h ${m}m remaining`):`OVERDUE by ${d?d+"d ":""}${hh}h ${m}m`,expired:ms<0};
};
const trail=e=>{const s=sess(),a=read("neo-audit-trail",[]);a.unshift({...e,user:s?.email||"NEO",userName:s?.name||"NEO System",role:s?.role||"System",section:e.section||dept(),department:e.section||dept(),at:new Date().toISOString()});write("neo-audit-trail",a.slice(0,1000))};
const ensureIncident=x=>{if(!x.createdAt)x.createdAt=x.date?new Date(x.date).getTime():Date.now();const q=sla(x.severity||"Minor");if(!x.level1DueAt)x.level1DueAt=x.createdAt+q.l1;if(!x.level2DueAt)x.level2DueAt=x.createdAt+q.l2;return x};
const ensureDev=x=>{if(!x.createdAt)x.createdAt=x.date?new Date(x.date).getTime():Date.now();const q=sla(x.severity||"Minor");if(!x.level1DueAt)x.level1DueAt=x.createdAt+q.l1;if(!x.level2DueAt)x.level2DueAt=x.createdAt+q.l2;return x};

function scan(){
  let inc=read("neo-incidents",[]).map(ensureIncident),dev=read("neo-deviations",[]).map(ensureDev),changedI=false,changedD=false;
  const scope=dept(), visInc=scope==="ALL"?inc:inc.filter(x=>x.dept===scope),visDev=scope==="ALL"?dev:dev.filter(x=>x.dept===scope);

  for(const x of visInc){
    const l1=remaining(x.level1DueAt),l2=remaining(x.level2DueAt);
    if(l1.expired&&!x.level1CompletedAt&&!x.timelineEscalated){
      x.timelineEscalated=true;x.status="TIMELINE BREACH — HUMAN VERIFICATION";
      if(!dev.some(d=>d.sourceIncidentId===x.id)){
        const id="DEV-AUTO-"+String(Date.now()).slice(-7),d={id,dept:x.dept,severity:x.severity,title:`Auto-raised deviation from ${x.id}: timeline breach`,date:new Date().toISOString(),createdAt:Date.now(),ref:x.id,eventType:x.eventType||"Other",description:`NEO detected that Level 1 Investigation exceeded the required 24-hour deadline for ${x.id}. The deviation was automatically raised and sent for human verification.`,status:"AUTO-RAISED — HUMAN VERIFICATION",lockedStep:0,steps:[],sourceIncidentId:x.id,autoRaised:true};
        const q=sla(d.severity);d.level1DueAt=d.createdAt+q.l1;d.level2DueAt=d.createdAt+q.l2;dev.unshift(d);changedD=true;
        trail({type:"TIMELINE_AUTO_DEVIATION",recordId:id,section:x.dept,action:"Automatically raised deviation after incident timeline breach",details:`Incident ${x.id} exceeded Level 1 deadline (${fmt(x.level1DueAt)}). Human verification required.`});
      }
      trail({type:"TIMELINE_BREACH",recordId:x.id,section:x.dept,action:"Incident Level 1 timeline breached",details:`Deadline ${fmt(x.level1DueAt)} exceeded.`});
      changedI=true;
    }
    if(l2.expired&&!x.level2CompletedAt&&!x.locked&&!x.level2Escalated){
      x.level2Escalated=true;x.status="LEVEL 2 TIMELINE BREACH — HUMAN VERIFICATION";
      trail({type:"TIMELINE_BREACH",recordId:x.id,section:x.dept,action:"Incident Level 2 timeline breached",details:`Deadline ${fmt(x.level2DueAt)} exceeded. Human verification required.`});
      changedI=true;
    }
  }

  for(const x of visDev){
    const l1=remaining(x.level1DueAt),l2=remaining(x.level2DueAt);
    if(l1.expired&&!x.level1CompletedAt&&!x.level1Escalated){
      x.level1Escalated=true;x.status="LEVEL 1 TIMELINE BREACH — HUMAN VERIFICATION";
      trail({type:"DEVIATION_TIMELINE_BREACH",recordId:x.id,section:x.dept,action:"Deviation Level 1 timeline breached",details:`Deadline ${fmt(x.level1DueAt)} exceeded. Human verification required.`});changedD=true;
    }
    if(l2.expired&&!x.level2CompletedAt&&!x.finalLocked&&!x.level2Escalated){
      x.level2Escalated=true;x.status="LEVEL 2 TIMELINE BREACH — HUMAN VERIFICATION";
      trail({type:"DEVIATION_TIMELINE_BREACH",recordId:x.id,section:x.dept,action:"Deviation Level 2 timeline breached",details:`Deadline ${fmt(x.level2DueAt)} exceeded. Human verification required.`});changedD=true;
    }
  }
  if(changedI)write("neo-incidents",inc);
  if(changedD)write("neo-deviations",dev);
  return{incidents:inc,deviations:dev};
}
window.NEO_TIMELINE={DAY,sla,fmt,remaining,scan};
document.addEventListener("DOMContentLoaded",()=>{scan();setInterval(scan,60000)});
})();