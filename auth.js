(() => {
const USERS="neo-users", SESSION="neo-session", MAIL="neo-mailbox", AUDIT_USERS="neo-audit-users", AUDIT_SESSION="neo-audit-session", pendingCodeKey="neo-pending-code";
const safeParse=(v,f=null)=>{try{return v?JSON.parse(v):f}catch(e){return f}};
const read=(k,d)=>safeParse(localStorage.getItem(k),d);
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const rm=k=>{try{localStorage.removeItem(k)}catch(e){}};
const simpleHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16)};
const addMail=m=>{const b=read(MAIL,[]);b.unshift(m);write(MAIL,b.slice(0,100))};
const domainMap={"cipla.com":"Cipla","sandoz.com":"Sandoz","novartis.com":"Novartis","amgen.com":"Amgen","astrazeneca.com":"AstraZeneca","pfizer.com":"Pfizer"};
const detectCompany=email=>domainMap[(email.split("@")[1]||"").toLowerCase()]||"";
const ROLE_DEPT={
"System Administrator":"ALL","QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production",
"Supply Chain":"Supply Chain","R&D":"R&D","Clinical Operations":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs",
"Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex","IT Service Desk":"IT",
"Auditor":"AUDIT"
};
const DEPT_PAGE={
"QA":"qa.html","QC":"qc.html","Manufacturing":"manufacturing.html","Production":"production.html","Supply Chain":"supply-chain.html",
"R&D":"rd.html","Clinical Trial":"clinical.html","Regulatory Affairs":"regulatory.html","Pharmacovigilance":"pharmacovigilance.html",
"Complaint Handling":"complaints.html","Opex":"opex.html","IT":"it-tickets.html","AUDIT":"audit.html"
};
const deptForRole=r=>ROLE_DEPT[r]||r||"UNKNOWN";
const getSession=()=>read(SESSION,null);
const allowedDepartment=(session,dept)=>session?.role==="System Administrator" || deptForRole(session?.role)===dept;
const COMMON_ALLOWED=["workspace.html","qms.html","audit.html","audit-trail.html","agent.html","deviations.html","deviation.html","incident.html","incident-detail.html","trends.html"];

const protectedPages=["workspace.html","qms.html","deviations.html","deviation.html","incident.html","incident-detail.html","audit.html","audit-access.html","audit-front.html","audit-back.html","audit-admin.html","audit-trail.html","qa.html","qc.html","manufacturing.html","production.html","supply-chain.html","rd.html","clinical.html","regulatory.html","pharmacovigilance.html","complaints.html","opex.html","agents.html","documents.html","approvals.html","agent.html","repositories.html","trends.html","incident.html","it-tickets.html","careers-analytics.html","support-command-center.html","application-gateway.html","root-cause.html","finalization.html","future.html","access-denied.html"];
const loginPending=()=>read("neo-login-pending",null);
const setSession=u=>write(SESSION,u);
const clearSession=()=>rm(SESSION);

function passwordToggles(){
  document.querySelectorAll("[data-target]").forEach(btn=>{
    btn.addEventListener("click",()=>{
      const input=document.getElementById(btn.dataset.target); if(!input)return;
      const show=input.type==="password";input.type=show?"text":"password";btn.textContent=show?"Hide":"Show";
    });
  });
}

document.addEventListener("DOMContentLoaded",()=>{
  passwordToggles();


  const updateRoleScope=(selectId,targetId)=>{
    const el=document.getElementById(selectId), out=document.getElementById(targetId);
    if(!el||!out)return;
    const map=ROLE_DEPT;
    const update=()=>{const role=el.value; const dept=map[role]||"Select a role"; out.textContent=dept==="ALL"?"ALL DEPARTMENTS":dept;};
    el.addEventListener("change",update); update();
  };
  updateRoleScope("loginRole","loginDepartmentScope");
  updateRoleScope("signupRole","signupDepartmentScope");

  // Signup
  const signup=document.getElementById("signupForm");
  if(signup){
    const em=document.getElementById("signupEmail"), co=document.getElementById("signupCompany");
    em?.addEventListener("input",()=>{const d=detectCompany(em.value.trim());if(d&&!co.value.trim())co.value=d});
    signup.addEventListener("submit",e=>{
      e.preventDefault();
      const name=document.getElementById("signupName").value.trim(), email=em.value.trim().toLowerCase(), company=co.value.trim(), role=document.getElementById("signupRole").value, pw=document.getElementById("signupPassword").value, cp=document.getElementById("signupConfirm").value, msg=document.getElementById("signupMessage");
      const strong=/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
      if(!strong.test(pw)){msg.textContent="Password must be 8+ characters and include uppercase, lowercase, number and special character.";return;}
      if(pw!==cp){msg.textContent="Passwords do not match.";return;}
      const users=read(USERS,[]);
      if(users.some(u=>u.email===email)){msg.textContent="An account already exists for this email.";return;}
      const code=String(Math.floor(100000+Math.random()*900000));
      users.push({name,email,company,role,passwordHash:simpleHash(pw),verified:false,createdAt:Date.now()});write(USERS,users);
      write(pendingCodeKey,{email,code,purpose:"signup"});
      addMail({id:"MAIL-"+Date.now(),to:email,subject:"Verify your NEO Private Limited account",type:"verification",createdAt:Date.now(),body:`Welcome to NEO, ${name}. Your account verification code is ${code}.`,code});
      msg.textContent=`Verification code prepared for ${email}. Opening verification…`;
      setTimeout(()=>location.href="verify.html?email="+encodeURIComponent(email),350);
    });
  }

  // Signup verification
  const verify=document.getElementById("verifyForm");
  if(verify){
    const p=read(pendingCodeKey,null), ep=new URLSearchParams(location.search).get("email");
    const shown=document.getElementById("verifyEmail"); if(shown)shown.textContent=ep||p?.email||"";
    verify.addEventListener("submit",e=>{
      e.preventDefault();const code=document.getElementById("verifyCode").value.trim(),m=document.getElementById("verifyMessage"),pending=read(pendingCodeKey,null);
      if(!pending||pending.purpose!=="signup"||pending.code!==code){m.textContent="Incorrect verification code.";return;}
      const users=read(USERS,[]),i=users.findIndex(u=>u.email===pending.email);if(i<0){m.textContent="Account not found.";return;}
      users[i].verified=true;write(USERS,users);rm(pendingCodeKey);m.textContent="Email verified. You can now sign in.";setTimeout(()=>location.href="login.html",450);
    });
    document.getElementById("showDemoCode")?.addEventListener("click",()=>{const p=read(pendingCodeKey,null);document.getElementById("verifyMessage").textContent=p?`Prototype verification code: ${p.code}`:"No pending code."});
    document.getElementById("openMailCenter")?.addEventListener("click",()=>location.href="mail.html");
  }

  // Step 1: login credentials
  const login=document.getElementById("loginForm");
  if(login){
    const email=document.getElementById("loginEmail"), company=document.getElementById("loginCompany"), role=document.getElementById("loginRole");
    email?.addEventListener("input",()=>{const d=detectCompany(email.value.trim());if(d&&!company.value.trim())company.value=d});
    login.addEventListener("submit",e=>{
      e.preventDefault();const em=email.value.trim().toLowerCase(),co=company.value.trim(),ro=role.value,pw=document.getElementById("loginPassword").value,msg=document.getElementById("loginMessage");
      const user=read(USERS,[]).find(u=>u.email===em);
      if(!user){msg.textContent="No NEO account exists for this email. Create an account first.";return;}
      if(!user.verified){msg.textContent="Account email is not verified. Complete email verification first.";return;}
      if(user.company.toLowerCase()!==co.toLowerCase()){msg.textContent="Organization does not match the registered NEO account.";return;}
      if(user.role!==ro){msg.textContent="Role does not match the registered NEO account.";return;}
      if(user.passwordHash!==simpleHash(pw)){msg.textContent="Incorrect password.";return;}
      const otp=String(Math.floor(100000+Math.random()*900000));
      write("neo-login-pending",{email:user.email,name:user.name,company:user.company,role:user.role,otp,createdAt:Date.now()});
      addMail({id:"MAIL-"+Date.now(),to:user.email,subject:"Your NEO login authentication code",type:"login-otp",createdAt:Date.now(),body:`Your NEO sign-in authentication code is ${otp}. It expires for this prototype flow when a new code is generated.`,code:otp});
      msg.textContent="Credentials verified. An authentication code has been sent to your registered email.";
      setTimeout(()=>location.href="login-verify.html",350);
    });
  }

  // Step 2: login email authentication
  const lv=document.getElementById("loginVerifyForm");
  if(lv){
    const p=read("neo-login-pending",null), shown=document.getElementById("loginVerifyEmail");if(shown&&p)shown.textContent=p.email;
    lv.addEventListener("submit",e=>{
      e.preventDefault();const code=document.getElementById("loginVerifyCode").value.trim(),m=document.getElementById("loginVerifyMessage"),pending=read("neo-login-pending",null);
      if(!pending){m.textContent="Login session expired. Return to Login.";return;}
      if(code!==pending.otp){m.textContent="Authentication code is incorrect.";return;}
      setSession({email:pending.email,name:pending.name,company:pending.company,role:pending.role,loginAt:Date.now(),verified:true});
      rm("neo-login-pending");m.textContent="Login authenticated. Opening NEO…";setTimeout(()=>location.href="workspace.html",250);
    });
    document.getElementById("showLoginCode")?.addEventListener("click",()=>{const p=read("neo-login-pending",null);document.getElementById("loginVerifyMessage").textContent=p?`Prototype login authentication code: ${p.otp}`:"No pending login code."});
  }

  // Forgot password
  const forgot=document.getElementById("forgotForm");
  if(forgot)forgot.addEventListener("submit",e=>{
    e.preventDefault();const email=document.getElementById("forgotEmail").value.trim().toLowerCase(),msg=document.getElementById("forgotMessage"),user=read(USERS,[]).find(u=>u.email===email);
    if(!user){msg.textContent="No NEO account exists for this email.";return;}
    const code=String(Math.floor(100000+Math.random()*900000));write(pendingCodeKey,{email,code,purpose:"reset"});addMail({id:"MAIL-"+Date.now(),to:email,subject:"Reset your NEO password",type:"reset",createdAt:Date.now(),body:`Your NEO password reset code is ${code}.`,code});msg.textContent="Recovery email prepared. Open NEO Mail Center.";
  });

  // Reset password
  const reset=document.getElementById("resetForm");
  if(reset)reset.addEventListener("submit",e=>{
    e.preventDefault();const p=document.getElementById("resetPassword").value,c=document.getElementById("resetConfirm").value,code=document.getElementById("resetCode").value.trim(),pending=read(pendingCodeKey,null),m=document.getElementById("resetMessage");
    const strongReset=/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if(!strongReset.test(p)){m.textContent="Password must be 8+ characters and include uppercase, lowercase, number and special character.";return;}
    if(p!==c){m.textContent="Passwords do not match.";return;}if(!pending||pending.purpose!=="reset"||pending.code!==code){m.textContent="Reset code is invalid.";return;}
    const users=read(USERS,[]),i=users.findIndex(u=>u.email===pending.email);if(i<0){m.textContent="Account not found.";return;}users[i].passwordHash=simpleHash(p);write(USERS,users);rm(pendingCodeKey);m.textContent="Password reset completed. Return to Login.";
  });

  // Protected pages
  if(protectedPages.some(p=>location.pathname.endsWith("/"+p))){
    const session=getSession();
    if(!session){location.replace("login.html");return;}
    const g=document.getElementById("userGreeting");if(g)g.textContent=`${session.name} · ${session.role} · ${session.company}`;
    document.querySelectorAll("[data-session-company]").forEach(x=>x.textContent=session.company);
  }

  // Role/dept enforcement for department pages and scoped tools.
  const pathName=location.pathname.split("/").pop();
  const session=getSession();
  const pageDept={
   "qa.html":"QA","qc.html":"QC","manufacturing.html":"Manufacturing","production.html":"Production","supply-chain.html":"Supply Chain",
   "rd.html":"R&D","clinical.html":"Clinical Trial","regulatory.html":"Regulatory Affairs","pharmacovigilance.html":"Pharmacovigilance",
   "complaints.html":"Complaint Handling","opex.html":"Opex","it-tickets.html":"IT","careers-analytics.html":"ALL"
  };
  if(session && pageDept[pathName] && !allowedDepartment(session,pageDept[pathName])){
    // System Administrator is the only role with all-department access.
    if(session.role!=="System Administrator"){ location.replace("workspace.html"); return; }
  }

  if(session){
    if(pathName==="careers-analytics.html" && session.role!=="System Administrator"){ location.replace("workspace.html"); return; }
    if(pathName==="it-tickets.html" && !["System Administrator","IT Service Desk"].includes(session.role)){ 
      const m={"QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex"}[session.role]||session.role;
      if(new URLSearchParams(location.search).get("dept") && new URLSearchParams(location.search).get("dept")!==m){location.replace("workspace.html");return;}
    }
  }
  document.querySelectorAll("[data-session-role]").forEach(el=>{el.textContent=session?.role||"Unknown";});
  document.querySelectorAll("[data-session-department]").forEach(el=>{el.textContent=deptForRole(session?.role);});

  if(session){
    const deptPageMap={
      "qa.html":"QA","qc.html":"QC","manufacturing.html":"Manufacturing","production.html":"Production",
      "supply-chain.html":"Supply Chain","rd.html":"R&D","clinical.html":"Clinical Trial",
      "regulatory.html":"Regulatory Affairs","pharmacovigilance.html":"Pharmacovigilance",
      "complaints.html":"Complaint Handling","opex.html":"Opex"
    };
    if(session.role!=="System Administrator"){
      if(deptPageMap[pathName] && !allowedDepartment(session,deptPageMap[pathName])){location.replace("access-denied.html");return;}
      if(["repositories.html","careers-analytics.html"].includes(pathName)){location.replace("access-denied.html");return;}
    }
  }

  document.getElementById("logoutBtn")?.addEventListener("click",()=>{clearSession();location.href="login.html"});
});
})();