(() => {
const get=()=>{try{return JSON.parse(localStorage.getItem("neo-audit-session")||"null")}catch(e){return null}};
document.addEventListener("DOMContentLoaded",()=>{
 const s=get(), path=location.pathname;
 if(!s){location.replace("audit-access.html");return;}
 const need=path.endsWith("audit-front.html")?"FRONT":path.endsWith("audit-back.html")?"BACK":null;
 if(need && s.role!==need){location.replace("audit-access.html");return;}
 document.querySelectorAll("[data-audit-user]").forEach(x=>x.textContent=`${s.id} · ${s.label}`);
 document.getElementById("logoutBtn")?.addEventListener("click",()=>{localStorage.removeItem("neo-audit-session");location.href="audit-access.html"});
});
})();