(() => {
 const init=()=>{
  const panels=document.querySelector('main .panels');
  if(!panels)return;
  const player=panels.querySelector('.player-panel');
  if(!player)return;
  panels.classList.add('standalone-workspace');
  player.classList.add('standalone-stage');
  const picturesPanel=panels.querySelector('.pictures-panel');
  if(picturesPanel){
   const pictures=picturesPanel.querySelector('.pictures');
   if(pictures){pictures.classList.add('standalone-picture');player.prepend(pictures);}
   picturesPanel.remove();
  }
  const cover=player.querySelector('.cover');
  if(cover)cover.remove();
  const lyricsPanel=panels.querySelector('.lyrics-panel');
  if(lyricsPanel){
   const current=document.createElement('p');
   current.className='standalone-current-line';current.hidden=true;
   const picture=player.querySelector('.standalone-picture');
   if(picture)picture.after(current);else player.prepend(current);
   const lyrics=lyricsPanel.querySelector('.lyrics');
   const sync=()=>{
    const active=lyrics?.querySelector('.active,[aria-current="true"]');
    const text=active?.textContent?.trim()||'';
    if(current.textContent!==text)current.textContent=text;
    current.hidden=!text;
   };
   if(lyrics){new MutationObserver(sync).observe(lyrics,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-current']});sync();}
   const details=document.createElement('details');details.className='standalone-lyrics';
   const summary=document.createElement('summary');summary.textContent='அனைத்துப் பாடல் வரிகள் / Full lyrics';
   details.append(summary,lyricsPanel);panels.append(details);
  }
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
