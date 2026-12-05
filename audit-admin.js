(() => {
const KEY="neo-audit-users";
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}};
const write=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
document.addEventListener("DOMContentLoaded",()=>{
 const s=(()=>{try{return JSON.parse(localStorage.getItem("neo-audit-session")||"null")}catch(e){return null}})();
 if(!s||s.role!=="ADMIN"){location.replace("audit-access.html");return;}
 const render=()=>{
  const list=document.getElementById("auditProfiles"); if(!list)return;
  list.innerHTML=read().map(u=>`<div class="profile-row"><div><b>${u.id}</b><small>${u.label}</small></div><span>${u.role}</span></div>`).join("");
 };
 render();
 document.getElementById("auditAdminForm")?.addEventListener("submit",e=>{
  e.preventDefault();const id=document.getElementById("newAuditId").value.trim(),password=document.getElementById("newAuditPass").value,role=document.getElementById("newAuditRole").value,msg=document.getElementById("auditAdminMessage");
  const arr=read();if(arr.some(x=>x.id===id)){msg.textContent="That login ID already exists.";return;}
  arr.push({id,password,role,label:role==="FRONT"?"Front Room Only":"Back Room Only"});write(arr);msg.textContent=`Access profile ${id} created.`;e.target.reset();render();
 });
 document.getElementById("logoutBtn")?.addEventListener("click",()=>{localStorage.removeItem("neo-audit-session");location.href="audit-access.html"});
});
})();