(() => {
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}};
const map={"System Administrator":"ALL","QA":"QA","QC":"QC","Manufacturing":"Manufacturing","Production":"Production","Supply Chain":"Supply Chain","R&D":"R&D","Clinical Trial":"Clinical Trial","Regulatory Affairs":"Regulatory Affairs","Pharmacovigilance":"Pharmacovigilance","Complaint Handling":"Complaint Handling","Opex":"Opex"};
const seed=()=>{
 let a=read("neo-demo-products",[]);
 if(!a.length){
  a=[
  {product:"Product A",dept:"QC",type:"OOS",severity:"Major"},{product:"Product A",dept:"QC",type:"OOS",severity:"Major"},
  {product:"Product A",dept:"QC",type:"OOT",severity:"Minor"},{product:"Product B",dept:"Manufacturing",type:"Deviation",severity:"Major"},
  {product:"Product B",dept:"Manufacturing",type:"Deviation",severity:"Minor"},{product:"Product C",dept:"QA",type:"Incident",severity:"Major"},
  {product:"Product C",dept:"QA",type:"Incident",severity:"Minor"},{product:"Product D",dept:"Supply Chain",type:"Deviation",severity:"Minor"},
  {product:"Product D",dept:"Supply Chain",type:" ",severity:"Minor"},{product:"Product E",dept:"Complaint Handling",type:"Incident",severity:"Major"},
  {product:"Product E",dept:"Complaint Handling",type:"Incident",severity:"Minor"},{product:"Product E",dept:"Complaint Handling",type:"Incident",severity:"Minor"}
  ];
  localStorage.setItem("neo-demo-products",JSON.stringify(a));
 }
 return a;
};
document.addEventListener("DOMContentLoaded",()=>{
 const s=read("neo-session",null), arr=seed(), dept=map[s?.role]||s?.role||"ALL";
 const deptSel=document.getElementById("trendDept");
 if(s?.role!=="System Administrator"){
   [...deptSel.options].forEach(o=>{if(o.value!=="All authorized"&&o.value!==dept)o.remove()});
   deptSel.value=dept;
 }
 const productSel=document.getElementById("trendProduct");
 const render=()=>{
  let data=seed().slice();
  const d=deptSel.value,p=productSel.value,t=document.getElementById("trendType").value;
  if(d!=="All authorized")data=data.filter(x=>x.dept===d); else if(s?.role!=="System Administrator")data=data.filter(x=>x.dept===dept);
  if(p!=="All products")data=data.filter(x=>x.product===p);
  if(t!=="All events")data=data.filter(x=>x.type===t);
  document.getElementById("totalEvents").textContent=data.length;
  const count={};data.forEach(x=>count[x.type]=(count[x.type]||0)+1);
  const keys=Object.keys(count).sort((a,b)=>count[b]-count[a]);
  document.getElementById("majorityType").textContent=keys[0]||"—";document.getElementById("majorityValue").textContent=`${keys[0]?count[keys[0]]:0} events`;
  document.getElementById("minorityType").textContent=keys[keys.length-1]||"—";document.getElementById("minorityValue").textContent=`${keys.length?count[keys[keys.length-1]]:0} events`;
  const pc={};data.forEach(x=>pc[x.product]=(pc[x.product]||0)+1);const pk=Object.keys(pc).sort((a,b)=>pc[b]-pc[a]);
  document.getElementById("topProduct").textContent=pk[0]||"—";document.getElementById("topProductValue").textContent=`${pk[0]?pc[pk[0]]:0} signals`;
  const pb=document.getElementById("productBars");const max=Math.max(1,...Object.values(pc));
  pb.innerHTML=pk.map(k=>`<div class="product-bar"><div><b>${k}</b><span>${pc[k]}</span></div><i style="width:${Math.round(pc[k]/max*100)}%"></i></div>`).join("")||'<div class="small-message">No events in selected scope.</div>';
  const tb=document.getElementById("typeBars"),tm=Math.max(1,...Object.values(count));
  tb.innerHTML=keys.map(k=>`<div class="type-bar"><div><b>${k}</b><span>${count[k]}</span></div><i style="width:${Math.round(count[k]/tm*100)}%"></i></div>`).join("");
  const sev={Major:0,Minor:0,Critical:0};data.forEach(x=>sev[x.severity]=(sev[x.severity]||0)+1);
  const total=data.length||1,maj=Math.round(sev.Major/total*360), crit=Math.round(sev.Critical/total*360);
  document.getElementById("severityDonut").style.background=`conic-gradient(var(--danger) 0 ${crit}deg,var(--d) ${crit}deg ${maj+crit}deg,var(--a) ${maj+crit}deg 360deg)`;
  document.getElementById("severityLegend").innerHTML=`<div><span class="legend-dot minor"></span>Minor ${sev.Minor}</div><div><span class="legend-dot major"></span>Major ${sev.Major}</div><div><span class="legend-dot critical"></span>Critical ${sev.Critical}</div>`;
 };
 const prods=[...new Set(seed().filter(x=>s?.role==="System Administrator"||x.dept===dept).map(x=>x.product))];
 productSel.innerHTML='<option>All products</option>'+prods.map(p=>`<option>${p}</option>`).join("");
 document.querySelectorAll("#trendDept,#trendProduct,#trendType").forEach(x=>x.addEventListener("change",render));
 document.getElementById("trendAsk")?.addEventListener("click",()=>{document.getElementById("trendExplanation").textContent="NEO trend explanation";document.getElementById("trendExplanationText").textContent=`For the selected scope, NEO identified the dominant event class as ${document.getElementById("majorityType").textContent}, with ${document.getElementById("majorityValue").textContent}. The least frequent class is ${document.getElementById("minorityType").textContent}. Review the product chart and underlying records before taking action.`});
 render();
});
})();