(() => {
const KEY="neo-audit-users", SKEY="neo-audit-session";
const defaults=[
{id:"AUD-FR-001",password:"Front@123",role:"FRONT",label:"Front Room Only"},
{id:"AUD-BR-001",password:"Back@123",role:"BACK",label:"Back Room Only"},
{id:"AUD-ADMIN-001",password:"Admin@123",role:"ADMIN",label:"Audit Access Administrator"}
];
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"null")||defaults}catch(e){return defaults}};
const write=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
document.addEventListener("DOMContentLoaded",()=>{
 const stored=read(); if(!localStorage.getItem(KEY))write(stored);
 const form=document.getElementById("auditAccessForm"),msg=document.getElementById("auditAccessMessage");
 form?.addEventListener("submit",e=>{
  e.preventDefault();const id=document.getElementById("auditLoginId").value.trim(),pw=document.getElementById("auditPassword").value,role=document.getElementById("auditRole").value;
  const u=read().find(x=>x.id===id&&x.password===pw&&x.role===role);
  if(!u){msg.textContent="Audit access denied. Login ID, password and role do not match.";return;}
  localStorage.setItem(SKEY,JSON.stringify({id:u.id,role:u.role,label:u.label,loginAt:Date.now()}));
  if(role==="FRONT")location.href="audit-front.html";
  else if(role==="BACK")location.href="audit-back.html";
  else location.href="audit-admin.html";
 });
});
})();