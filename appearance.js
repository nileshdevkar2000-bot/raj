(() => {
const KEY="neo-appearance";
const defaults={mode:"dark",accent:"aurora"};
const read=()=>{try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){return defaults}};
const save=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
const apply=state=>{
 document.body.dataset.mode=state.mode;
 document.body.dataset.accent=state.accent;
 const status=document.getElementById("appearanceStatus");if(status)status.textContent=`${state.mode[0].toUpperCase()+state.mode.slice(1)} · ${state.accent[0].toUpperCase()+state.accent.slice(1)}`;
 document.querySelectorAll("[data-mode]").forEach(x=>x.classList.toggle("active",x.dataset.mode===state.mode));
 document.querySelectorAll("[data-accent]").forEach(x=>x.classList.toggle("active",x.dataset.accent===state.accent));
};
document.addEventListener("DOMContentLoaded",()=>{
 if(!document.body)return;
 let state=read();
 if(state.mode==="system"){
  const light=window.matchMedia?.("(prefers-color-scheme: light)")?.matches;
  document.body.dataset.mode=light?"light":"dark";
 } else apply(state);
 apply(state);
 const panel=document.getElementById("appearancePanel"),trigger=document.getElementById("appearanceTrigger"),close=document.getElementById("appearanceClose");
 trigger?.addEventListener("click",()=>{panel.hidden=!panel.hidden});
 close?.addEventListener("click",()=>{panel.hidden=true});
 document.querySelectorAll("[data-mode]").forEach(btn=>btn.addEventListener("click",()=>{state.mode=btn.dataset.mode;save(state);apply(state)}));
 document.querySelectorAll("[data-accent]").forEach(btn=>btn.addEventListener("click",()=>{state.accent=btn.dataset.accent;save(state);apply(state)}));
 document.getElementById("appearanceReset")?.addEventListener("click",()=>{state={...defaults};save(state);apply(state)});
 window.matchMedia?.("(prefers-color-scheme: light)")?.addEventListener?.("change",()=>{if(state.mode==="system")apply(state)});
});
})();