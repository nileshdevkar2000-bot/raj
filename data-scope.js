(() => {
const ROLE_DEPT={
"System Administrator":"ALL","QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production",
"Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs",
"Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex","IT Service Desk":"IT","Auditor":"AUDIT"
};
const read=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const session=()=>read("neo-session",null);
const department=()=>{const s=session();return s?.role==="System Administrator"?"ALL":(ROLE_DEPT[s?.role]||s?.role||"UNKNOWN")};
const scope=items=>{const d=department();return d==="ALL"?items:items.filter(x=>(x?.dept||x?.department||x?.section)===d)};
window.NEO_DATA_SCOPE={ROLE_DEPT,read,session,department,scope};
})();