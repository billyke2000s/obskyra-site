// Audio is the single source of truth for both the sleeve and the disc.
(()=>{
 const audio=document.querySelector('#bg-music');
 const cover=document.querySelector('.cover-button'),disc=document.querySelector('.disc');
 if(!audio||!cover||!disc)return;
 audio.volume=.35;
 let resume=false;
 function start(){
  if(document.hidden||!audio.paused)return;
  audio.play().catch(()=>{if(audio.paused)sync(false)});
 }
 function sync(on){
  if(on===cover.matches('[aria-pressed=true]'))return;
  document.dispatchEvent(new CustomEvent('obskyra-music-state',{detail:{playing:on}}));
  cover.setAttribute('aria-label',on?'Pause music':'Play music');
  const hint=document.querySelector('.cover-hint');
  if(hint)hint.textContent=on?'CLICK COVER OR DISC TO PAUSE':'CLICK COVER OR DISC TO PLAY';
 }
 cover.setAttribute('aria-label','Play music');
 audio.addEventListener('playing',()=>sync(!audio.paused));
 for(const event of ['pause','ended','error','waiting'])audio.addEventListener(event,()=>sync(false));
 // Click works for taps, mouse presses and keyboard activation. The screensaver
 // intercepts its own wake gesture at the window before it reaches us.
 document.addEventListener('click',event=>{
  if(!event.isTrusted)return;
  if(event.target.closest('.cover-button,.disc')&&!audio.paused){
   audio.pause();return;
  }
  start();
 },true);
 document.addEventListener('keydown',event=>{
  if(!event.repeat&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.target.closest('.cover-button'))start();
 },true);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resume=!audio.paused;audio.pause()}
  else if(resume){resume=false;start()}
 });
})();
