// Register before visible content, independently of the deferred visual effects.
(()=>{
 const audio=document.getElementById('bg-music');
 if(!audio)return;
 audio.volume=.35;
 let resume=false;
 const isRecord=e=>e.target.closest?.('.cover-button,.disc');
 function start(){
  if(document.hidden||!audio.paused)return;
  audio.play().catch(()=>{if(audio.paused)sync(false)});
 }
 function sync(on){
  const cover=document.querySelector('.cover-button');
  if(!cover)return;
  if(on!==cover.matches('[aria-pressed=true]')){
   document.dispatchEvent(new CustomEvent('obskyra-music-state',{detail:{playing:on}}));
  }
  cover.setAttribute('aria-label',on?'Pause music':'Play music');
  const hint=document.querySelector('.cover-hint');
  if(hint)hint.textContent=on?'CLICK COVER OR DISC TO PAUSE':'CLICK COVER OR DISC TO PLAY';
 }
 document.addEventListener('DOMContentLoaded',()=>sync(!audio.paused&&audio.readyState>=3),{once:true});
 audio.addEventListener('playing',()=>sync(!audio.paused));
 for(const event of ['pause','ended','error','waiting'])audio.addEventListener(event,()=>sync(false));
 // Window capture consumes wake gestures first. Leave the record to click so
 // a single press can't start and then immediately pause the same track.
 function press(e){
  if(!e.isTrusted||e.isPrimary===false)return;
  if(!isRecord(e)||e.button===2)start();
 }
 document.addEventListener('pointerdown',press,true);
 document.addEventListener('pointerup',press,true);
 document.addEventListener('touchend',press,{capture:true,passive:true});
 document.addEventListener('click',e=>{
  if(!e.isTrusted)return;
  if(isRecord(e)&&!audio.paused){audio.pause();return}
  start();
 },true);
 document.addEventListener('keydown',e=>{
  if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!isRecord(e))start();
 },true);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resume=!audio.paused;audio.pause()}
  else if(resume){resume=false;start()}
 });
})();
