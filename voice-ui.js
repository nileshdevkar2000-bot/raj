(()=>{
document.addEventListener('DOMContentLoaded',()=>{
 const input=document.getElementById('agentInput'),mic=document.getElementById('voiceInput'),status=document.getElementById('voiceStatus'),speak=document.getElementById('speakReplies'),lang=document.getElementById('voiceLanguage'),form=document.getElementById('agentForm');
 if(!input||!mic||!status)return;
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,listening=false;
 const setStatus=t=>status.textContent=t;
 if(!SR){mic.disabled=true;setStatus('This browser does not expose speech recognition. Try a current Chrome browser and allow microphone access. Device text-to-speech may still work.');}
 else{
  rec=new SR();rec.lang=lang?.value||'en-IN';rec.interimResults=true;rec.continuous=false;
  rec.onstart=()=>{listening=true;mic.textContent='■ Stop';mic.setAttribute('aria-pressed','true');setStatus('Listening. Speak naturally; NEO will submit the recognised request.');};
  rec.onresult=e=>{let finalText='',interim='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=t;else interim+=t;}if(finalText.trim()){input.value=finalText.trim();setStatus('Heard: '+finalText.trim()+' — sending to NEO…');form?.requestSubmit();}else if(interim) setStatus('Hearing: '+interim);};
  rec.onerror=e=>{setStatus('Microphone/speech error: '+e.error+'. Check microphone permission and browser support.');};
  rec.onend=()=>{listening=false;mic.textContent='🎙 Speak';mic.setAttribute('aria-pressed','false');};
  mic.addEventListener('click',()=>{try{if(listening)rec.stop();else{rec.lang=lang?.value||'en-IN';rec.start();}}catch(e){setStatus('Could not start microphone. Check permission or reload the page.');}});
  lang?.addEventListener('change',()=>{if(rec&&!listening)rec.lang=lang.value;});
 }
 document.addEventListener('neo:reply',e=>{
  const text=String(e.detail||'');if(!speak?.checked||!('speechSynthesis'in window)||!text)return;
  window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang?.value||'en-IN';
  const voices=window.speechSynthesis.getVoices();const match=voices.find(v=>v.lang.toLowerCase()===u.lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(u.lang.slice(0,2).toLowerCase()));if(match)u.voice=match;
  window.speechSynthesis.speak(u);
 });
});
})();