(() => {
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

 const ns='urn:x-cast:org.aramtamilpalli.learning.song';
 const audio=document.getElementById('audio'), stage=document.querySelector('.song-stage');
 if(!audio||!stage)return;
 const box=document.createElement('div');box.className='cast-tools';
 box.innerHTML='<button type="button" id="aram-cast">📺 Cast to TV</button><p id="cast-note" role="status"></p><div id="cast-controls" hidden><button type="button" id="cast-play">Play / Pause</button><input id="cast-seek" aria-label="TV playback position" type="range" min="0" max="1" step="0.1" value="0"><button type="button" id="cast-stop">Disconnect</button></div>';
 stage.append(box);
 const $=id=>document.getElementById(id), note=$('cast-note'), button=$('aram-cast'), controls=$('cast-controls'), seek=$('cast-seek');
 let session=null, remote=null, ready=false, sdkLoaded=false, applying=false;
 audio.addEventListener('aramremoteaction',e=>{
  if(!session)return;
  e.preventDefault();
  if(e.detail.type==='seek-play'){message({type:'seek',time:e.detail.time});message({type:'play'});}
  else if(e.detail.type==='toggle')message({type:remote?.paused?'play':'pause'});
 });
 function message(m){if(session)session.sendMessage(ns,m).catch(()=>{note.textContent='Cast connection failed. Try reconnecting.'})}
 function detach(){
  if(session)try{session.removeMessageListener(ns,onMessage)}catch(e){}
  session=null;remote=null;controls.hidden=true;audio.controls=true;audio.muted=false;
  button.textContent='📺 Cast to TV';note.textContent='Disconnected. Playback remains on this device.';
 }
 function onMessage(_,data){
  let m;try{m=typeof data==='string'?JSON.parse(data):data}catch(e){return}
  if(m.type==='error'){note.textContent=m.message;return}
  if(m.type!=='state'||m.index!==current)return;
  remote=m;note.textContent='Connected to classroom TV';controls.hidden=false;
  seek.max=m.duration||1;if(document.activeElement!==seek)seek.value=m.time;
  $('cast-play').textContent=m.paused?'▶ Play on TV':'Ⅱ Pause TV';
  applying=true;
  if(Number.isFinite(m.time)&&audio.readyState>=1&&Math.abs(audio.currentTime-m.time)>.3)audio.currentTime=m.time;
  update();document.getElementById('status').textContent=m.paused?'TV paused':'Playing on TV';applying=false;
 }
 async function load(playOverride){
  if(!session)return;
  const wasPlaying=!audio.paused,t=audio.currentTime;
  audio.pause();audio.controls=false;
  const index=current;
  try{
   const response=await fetch('/__cast_manifest?index='+index);
   if(!response.ok)throw Error('Could not authorize TV media.');
   const song=await response.json();if(!session||index!==current)return;
   message({type:'load',index,song,time:t,play:playOverride??wasPlaying,rate:Number(document.getElementById('speed').value),loop:document.getElementById('repeat').checked});
  }catch(e){note.textContent=e.message;audio.controls=true;}
 }
 function attach(s){
  if(session===s)return;
  if(session)detach();
  session=s;session.addMessageListener(ns,onMessage);button.textContent='📺 Connected';note.textContent='Loading song on TV…';load();
 }
 window.__onGCastApiAvailable=(available)=>{
  if(!available){note.textContent='Google Cast is unavailable in this browser.';return}
  const id=window.ARAM_CAST_APP_ID;
  if(!id||!/^[A-F0-9]{8}$/i.test(id)){note.textContent='Cast test needs a Google Cast receiver application ID. See CAST_TEST_README.md.';return}
  try{
   const ctx=cast.framework.CastContext.getInstance();
   ctx.setOptions({receiverApplicationId:id,autoJoinPolicy:chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED});
   ctx.addEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED,e=>{
    const S=cast.framework.SessionState;
    if(e.sessionState===S.SESSION_STARTED||e.sessionState===S.SESSION_RESUMED)attach(ctx.getCurrentSession());
    if(e.sessionState===S.SESSION_ENDED)detach();
   });
   ready=true;note.textContent='';const existing=ctx.getCurrentSession();if(existing)attach(existing);
  }catch(e){note.textContent='Cast initialization failed: '+e.message}
 };
 button.onclick=async()=>{
  if(ios){note.textContent='On iPhone or iPad, open Control Center → Screen Mirroring and select an AirPlay TV.';return}
  if(!window.ARAM_CAST_APP_ID){note.textContent='Cast test needs a Google Cast receiver application ID. See CAST_TEST_README.md.';return}
  if(!ready){note.textContent='Cast is unavailable. On Android, use Chrome over HTTPS or open Share to TV help.';return}
  try{const ctx=cast.framework.CastContext.getInstance();await ctx.requestSession();const s=ctx.getCurrentSession();if(s&&!session)attach(s)}catch(e){note.textContent='Cast was cancelled or could not connect.'}
 };
 $('cast-play').onclick=()=>message({type:remote?.paused?'play':'pause'});
 seek.onchange=()=>message({type:'seek',time:Number(seek.value)});
 $('cast-stop').onclick=()=>{if(session)cast.framework.CastContext.getInstance().endCurrentSession(true)};
 document.getElementById('speed').addEventListener('change',e=>message({type:'rate',rate:Number(e.target.value)}));
 document.getElementById('repeat').addEventListener('change',e=>message({type:'loop',loop:e.target.checked}));
 document.getElementById('replay').addEventListener('click',e=>{
  if(session){e.stopImmediatePropagation();message({type:'seek',time:0});message({type:'play'})}
 },true);
 // Existing lyric buttons seek locally. Forward that seek to the TV while connected.
 document.getElementById('lyrics').addEventListener('click',e=>{
  if(!session)return;const b=e.target.closest('.lyric');if(!b)return;
  const n=[...b.parentElement.children].indexOf(b);const cue=songs[current].cues[n];
  e.stopImmediatePropagation();message({type:'seek',time:cue.start});message({type:'play'});
 },true);
 // A change of song while casting loads the newly selected song on the receiver.
 const originalSelect=selectSong;
 selectSong=function(i){originalSelect(i);if(session){audio.pause();load(true)}};
 if(ios)return; // Keep the button visible; iOS browsers use system mirroring.
 const script=document.createElement('script');script.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
 script.onerror=()=>{note.textContent='Google Cast SDK could not load.'};document.head.append(script);
})();
