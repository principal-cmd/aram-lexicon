(() => {
 'use strict';
 const remoteAction=(audio,detail)=>!audio.dispatchEvent(new CustomEvent("aramremoteaction",{detail,cancelable:true}));
 const clock = seconds => {
  if(!Number.isFinite(seconds))return '0:00';
  const t=Math.max(0,Math.floor(seconds));
  return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 };
 function seekAndPlay(audio, seconds){
  if(!Number.isFinite(seconds))return;
  const target=Math.max(0,Number.isFinite(audio.duration)?Math.min(seconds,audio.duration):seconds);
  if(remoteAction(audio,{type:"seek-play",time:target}))return;
  try{audio.currentTime=target;}catch{
   audio.addEventListener('loadedmetadata',()=>{audio.currentTime=target;},{once:true});
  }
  const promise=audio.play();
  if(promise)promise.catch(()=>audio.dispatchEvent(new Event('playbackblocked')));
 }
 window.aramSeekAndPlay=seekAndPlay;
 function init(){
  document.querySelectorAll('audio:not(#remote)').forEach(audio=>{
   if(audio.dataset.enhanced)return;
   audio.dataset.enhanced='true';
   const bar=document.createElement('div');
   bar.className='accessible-player';
   bar.innerHTML='<button type="button" class="ap-play" aria-label="Play">▶</button><span class="ap-time">0:00</span><input class="ap-seek" type="range" min="0" max="1000" step="1" value="0" aria-label="Song position"><span class="ap-duration">0:00</span><button type="button" class="ap-mute" aria-label="Mute">🔊</button>';
   audio.after(bar);audio.controls=false;audio.hidden=true;
   const play=bar.querySelector('.ap-play'),seek=bar.querySelector('.ap-seek'),
     time=bar.querySelector('.ap-time'),duration=bar.querySelector('.ap-duration'),mute=bar.querySelector('.ap-mute');
   const scope=audio.closest('.song-stage,.standalone-stage,.player-panel')||document;
   const caption=scope.querySelector('.stage-line,.standalone-current-line')||document.querySelector('.stage-line,.standalone-current-line');
   let dragging=false, pending=null;
   function paint(){
    const total=audio.duration, t=audio.currentTime||0;
    const fraction=Number.isFinite(total)&&total>0?Math.min(1,Math.max(0,t/total)):0;
    if(!dragging){seek.value=Math.round(fraction*1000);seek.style.setProperty('--progress',fraction*100+'%');}
    time.textContent=clock(t);duration.textContent=clock(total);
    seek.disabled=!(Number.isFinite(total)&&total>0);
    seek.setAttribute('aria-valuetext',clock(t)+' / '+clock(total));
    if(caption)caption.style.setProperty('--song-progress',fraction*100+'%');
    play.textContent=audio.paused?'▶':'Ⅱ';
    play.setAttribute('aria-label',audio.paused?'Play':'Pause');
    mute.textContent=audio.muted?'🔇':'🔊';mute.setAttribute('aria-label',audio.muted?'Unmute':'Mute');
   }
   let animation=0;
   function progress(){
    const fraction=Number.isFinite(audio.duration)&&audio.duration>0?Math.min(1,audio.currentTime/audio.duration):0;
    if(caption)caption.style.setProperty('--song-progress',fraction*100+'%');
    if(!dragging)seek.style.setProperty('--progress',fraction*100+'%');
    if(!audio.paused&&!audio.ended)animation=requestAnimationFrame(progress);
   }
   audio.addEventListener('play',()=>{cancelAnimationFrame(animation);progress();});
   audio.addEventListener('pause',()=>cancelAnimationFrame(animation));
   play.onclick=()=>{if(remoteAction(audio,{type:'toggle'}))return;if(audio.paused)audio.play().catch(()=>audio.dispatchEvent(new Event('playbackblocked')));else audio.pause();};
   mute.onclick=()=>{audio.muted=!audio.muted;paint();};
   seek.addEventListener('input',()=>{
    dragging=true;
    const f=Number(seek.value)/1000;
    pending=Number.isFinite(audio.duration)?f*audio.duration:null;
    seek.style.setProperty('--progress',f*100+'%');
    if(pending!==null)time.textContent=clock(pending);
   });
   seek.addEventListener('change',()=>{
    const target=Number.isFinite(audio.duration)?Number(seek.value)/1000*audio.duration:pending;
    dragging=false;pending=null;
    if(target!==null)seekAndPlay(audio,target);
    paint();
   });
   seek.addEventListener('blur',()=>{dragging=false;pending=null;paint();});
   ['timeupdate','loadedmetadata','durationchange','play','pause','ended','seeked','emptied','volumechange'].forEach(e=>audio.addEventListener(e,paint));
   audio.addEventListener('playbackblocked',()=>{
    let note=bar.querySelector('.ap-error');
    if(!note){note=document.createElement('span');note.className='ap-error';note.setAttribute('role','status');bar.append(note);}
    note.textContent='Playback could not start. Please try Play again.';
   });
   audio.addEventListener('play',()=>{bar.querySelector('.ap-error')?.remove();});
   paint();
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
