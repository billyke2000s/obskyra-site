// Mobile CD player. Keep the original background track behaviour on desktop.
(()=>{
 const audio=document.getElementById('bg-music');
 const deck=document.querySelector('.cd-player');
 const cover=document.querySelector('.cover-button');
 if(!deck||!audio||!cover)return;
 const visible=()=>getComputedStyle(deck).display!=='none';
 const button=deck.querySelector('.toggle'),range=deck.querySelector('input');
 const [elapsed,total]=deck.querySelectorAll('.cd-times span'),error=deck.querySelector('.cd-error');
 const time=t=>[Math.floor(t/60),Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':');
 let mobile=false,scrubbing=false;
 function sync(){
  if(!mobile)return;
  const on=!audio.paused&&!audio.ended;
  button.classList.toggle('playing',on);
  button.setAttribute('aria-label',on?'Pause theme':'Play theme');
  cover.setAttribute('aria-label',button.getAttribute('aria-label'));
  if(cover.getAttribute('aria-pressed')!==String(on))document.dispatchEvent(new CustomEvent('obskyra-music-state',{detail:{playing:on}}));
 }
 function draw(){
  if(!mobile)return;
  const d=Number.isFinite(audio.duration)?audio.duration:184.87;
  range.max=d;
  if(!scrubbing)range.value=audio.currentTime;
  range.style.setProperty('--pos',100*range.value/d+'%');
  elapsed.textContent=time(+range.value);total.textContent=time(Math.ceil(d));
  range.setAttribute('aria-valuetext',time(+range.value)+' of '+total.textContent);
 }
 function update(){
  const next=visible();
  if(next===mobile)return;
  mobile=next;
  if(mobile){audio.volume=.35;audio.preload='metadata';draw();sync()}
  else cover.removeAttribute('aria-label');
 }
 update();window.addEventListener('resize',update);
 function toggle(){
  error.textContent='';
  if(!audio.paused){audio.pause();return}
  audio.play().catch(e=>{if(e.name!=='AbortError')error.textContent='Couldn’t play the theme. Tap play to retry.';sync()});
 }
 cover.addEventListener('click',e=>{if(!mobile)return;e.stopImmediatePropagation();toggle()},true);
 button.addEventListener('click',toggle);
 function seek(t){audio.currentTime=Math.max(0,Math.min(t,+range.max));draw()}
 deck.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>seek(audio.currentTime+Number(b.dataset.jump))));
 range.addEventListener('input',()=>{scrubbing=true;draw()});
 range.addEventListener('change',()=>{scrubbing=false;seek(+range.value)});
 range.addEventListener('pointercancel',()=>{scrubbing=false;draw()});
 for(const ev of ['loadedmetadata','timeupdate','durationchange','seeked'])audio.addEventListener(ev,draw);
 for(const ev of ['play','pause','ended','error'])audio.addEventListener(ev,sync);
})();
/* Background music.
   Browsers only allow sound after the visitor interacts with the page, so the
   track starts on the first click, tap or key press anywhere. Nothing is shown
   on the page for it. It fades in, loops, and pauses while the tab is hidden. */
(() => {
  const audio = document.getElementById('bg-music');
  if (!audio) return;

  const VOLUME = 0.35;
  let started = false;

  const fadeIn = () => {
    const timer = setInterval(() => {
      const next = audio.volume + 0.03;
      if (next >= VOLUME) { audio.volume = VOLUME; clearInterval(timer); }
      else audio.volume = next;
    }, 40);
  };

  const start = () => {
    if (started || document.querySelector('.cd-player')?.offsetWidth) return;
    started = true;
    audio.volume = 0; // start silent so the fade-in has no loud first moment
    const attempt = audio.play();
    if (attempt && attempt.then) attempt.then(fadeIn).catch(() => { started = false; });
    else fadeIn();
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((type) =>
    window.addEventListener(type, start, { capture: true, passive: true }));

  // Pause in background tabs; carry on when the visitor comes back.
  let resumeOnReturn = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resumeOnReturn = !audio.paused;
      audio.pause();
    } else if (resumeOnReturn) {
      audio.play().catch(() => {});
    }
  });
})();
