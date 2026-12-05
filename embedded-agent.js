(() => {
const respond=(module,q)=>{
 const l=q.toLowerCase();
 if(l.includes("trend")) return `For ${module}, NEO would inspect authorized records, compare the recent period with historical data, identify recurring signals and link the records supporting the trend. The result stays in human review until an authorized user approves an action.`;
 if(l.includes("evidence")) return `For ${module}, NEO would retrieve the relevant controlled documents and records, preserve source identifiers and show the relationship between evidence, context and the current request.`;
 return `For ${module}, NEO would begin with the highest-priority authorized records, then surface related history, current status, evidence and any human-review requirement.`;
};
document.addEventListener("DOMContentLoaded",()=>{
 document.querySelectorAll(".embedded-prompts").forEach(box=>{
  const out=box.parentElement.querySelector("[data-embedded-output]"), input=box.parentElement.querySelector("[data-embedded-input]"), send=box.parentElement.querySelector("[data-embedded-send]"), module=box.dataset.module||"workspace";
  const ask=q=>{if(!q)return;out.textContent=respond(module,q);input.value="";};
  box.querySelectorAll("[data-embedded-prompt]").forEach(b=>b.addEventListener("click",()=>ask(b.dataset.embeddedPrompt)));
  send?.addEventListener("click",()=>ask(input.value));
  input?.addEventListener("keydown",e=>{if(e.key==="Enter")ask(input.value)});
 });
});
})();