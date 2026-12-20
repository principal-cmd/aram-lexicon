(() => {
 const panel=document.querySelector('.player-panel');if(!panel)return;
 const aa=location.pathname.includes('aa-song');
 const link=[...document.querySelectorAll('a[href]')].find(a=>/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}/.test(a.href));
 const row=document.createElement('div');row.style.cssText='margin:14px 0;display:flex;gap:8px;flex-wrap:wrap';
 const button=document.createElement('button');button.type='button';
 button.style.cssText='background:#684094;color:white;border:0;border-radius:12px;padding:12px 18px;font:inherit;min-height:44px;cursor:pointer';
 if(aa){
  button.textContent='📺 Cast to TV';
  button.onclick=()=>{location.href='index.html?grade=g2&song=35'};
 }else if(link){
  button.textContent='📺 Cast via YouTube';
  button.title='Open the video in YouTube to use its Cast control';
  button.onclick=()=>window.open(link.href,'_blank','noopener,noreferrer');
 }else{return}
 row.append(button);panel.append(row);
})();
