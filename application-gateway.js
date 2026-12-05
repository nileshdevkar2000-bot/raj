(() => {
const apps={
"SAP":{desc:"ERP / operations / materials / business records",url:"https://www.sap.com/"},
"LabSolutions":{desc:"Laboratory / instrument / analytical data",url:"https://www.shimadzu.com/an/solutions/labsolutions/"},
"Chromeleon":{desc:"Chromatography data / analytical review",url:"https://www.thermofisher.com/us/en/home/industrial/chromatography-liquid-chromatography-hplc-uhplc/chromatography-data-systems-cds/chromeleon-chromatography-data-system.html"},
"Empower":{desc:"Chromatography data / laboratory records",url:"https://www.waters.com/nextgen/us/en/products/informatics-and-software/empower-chromatography-data-system.html"},
"LIMS LAX":{desc:"Customer-configured laboratory information system",url:""},
"LABEX":{desc:"Customer-configured laboratory application",url:""},
"TIAMO":{desc:"Customer-configured quality / operational source",url:""},
"SPECTRUME":{desc:"Customer-configured analytical source",url:""},
"DATA FORM APPLICATION":{desc:"Controlled event-data and reporting forms",url:""},
"Other Application":{desc:"Customer-configured enterprise source",url:""}
};
document.addEventListener("DOMContentLoaded",()=>{
const app=new URLSearchParams(location.search).get("app")||"Other Application",a=apps[app]||apps["Other Application"];
document.getElementById("appTitle").textContent=app;document.getElementById("appName").textContent=app;document.getElementById("appDesc").textContent=a.desc;document.getElementById("appScope").textContent=`Department scope: ${window.NEO_SCOPE?.department?.()||"—"}`;document.getElementById("appBadge").textContent=app.split(" ").map(x=>x[0]).join("").slice(0,3);
const key="neo-app-url-"+app.replace(/[^a-z0-9]/gi,"_");document.getElementById("appUrl").value=localStorage.getItem(key)||a.url||"";
document.getElementById("saveAppUrl").addEventListener("click",()=>{const u=document.getElementById("appUrl").value.trim();if(u)localStorage.setItem(key,u);document.getElementById("gatewayMessage").textContent=u?`Configured URL saved for ${app}.`:"Enter an approved URL."});
document.getElementById("openConfigured").addEventListener("click",()=>{
const u=localStorage.getItem(key)||a.url;if(!u){document.getElementById("gatewayMessage").textContent="No URL is configured for this application.";return}
const s=JSON.parse(localStorage.getItem("neo-session")||"null"),tr=JSON.parse(localStorage.getItem("neo-audit-trail")||"[]");tr.unshift({type:"APP_OPENED",recordId:app,section:s?.role||"",action:`Opened ${app} gateway`,details:`Application source opened for ${s?.role||"user"}`,user:s?.email||"",userName:s?.name||"",role:s?.role||"",at:new Date().toISOString()});localStorage.setItem("neo-audit-trail",JSON.stringify(tr.slice(0,600)));window.open(u,"_blank","noopener,noreferrer");
});
});
})();