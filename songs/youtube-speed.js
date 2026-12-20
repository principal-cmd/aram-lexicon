(() => {
 const panel=document.querySelector('.player-panel');if(!panel)return;
 const embed=panel.querySelector('iframe[src*="youtube"]');
 const existing=!!panel.querySelector('#yt');
 if(!embed&&!existing)return;
 const row=document.createElement('div');row.style.cssText='margin:14px 0;color:#493366';
 const label=document.createElement('label');label.textContent='வேகம் / Speed ';
 const select=document.createElement('select');select.id='youtube-speed';select.disabled=true;
 select.style.cssText='font:inherit;padding:8px;border-radius:10px;margin-left:8px';
 for(const rate of [.75,1,1.25,1.5,2])select.add(new Option(rate+'×',String(rate),false,rate===1));
 label.append(select);const note=document.createElement('p');note.setAttribute('role','status');
 row.append(label,note);panel.append(row);
 let yt=null,lastRate=1;
 function bind(p){
  if(!p||typeof p.getAvailablePlaybackRates!=='function')return false;
  try{
   const rates=p.getAvailablePlaybackRates();if(!Array.isArray(rates)||!rates.length)return false;
   yt=p;select.disabled=false;
   for(const o of select.options)o.disabled=!rates.includes(Number(o.value));
   lastRate=p.getPlaybackRate()||1;
   select.value=String(lastRate);
   note.textContent=rates.includes(.75)&&rates.includes(1.25)?'':'YouTube limits the speeds available for this video.';
   return true;
  }catch(e){return false}
 }
 select.onchange=()=>{
  if(!yt)return;
  const requested=Number(select.value);yt.setPlaybackRate(requested);
  setTimeout(()=>{try{lastRate=yt.getPlaybackRate()||1;select.value=String(lastRate);
   if(lastRate!==requested)note.textContent='YouTube did not accept that speed for this video.';
  }catch(e){}},700);
 };
 if(embed){
  const url=new URL(embed.src);url.searchParams.set('enablejsapi','1');url.searchParams.set('origin',location.origin);
  embed.src=url.href;
 }
 if(!window.YT?.Player&&!document.querySelector('script[src*="youtube.com/iframe_api"]')){
  const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';document.head.append(script);
 }
 let attempts=0, created=false;
 const timer=setInterval(()=>{
  attempts++;
  if(!yt&&window.YT?.Player){
   if(existing){
    try{if(typeof player!=='undefined')bind(player)}catch(e){}
   }else if(embed&&!created){
    created=true;
    try{new YT.Player(embed,{events:{onReady:e=>bind(e.target),onPlaybackRateChange:e=>{lastRate=e.data;select.value=String(e.data)}}})}catch(e){}
   }
  }
  if(yt){try{
   const rate=yt.getPlaybackRate();if(rate&&rate!==lastRate){lastRate=rate;select.value=String(rate)}
   const rates=yt.getAvailablePlaybackRates();if(rates?.length)for(const o of select.options)o.disabled=!rates.includes(Number(o.value));
  }catch(e){}}
  if(!yt&&attempts>80){clearInterval(timer);note.textContent='YouTube speed controls are unavailable until the video loads.';}
 },500);
})();
