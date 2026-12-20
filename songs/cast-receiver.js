(() => {
 const ns='urn:x-cast:org.aramtamilpalli.learning.song', ctx=cast.framework.CastReceiverContext.getInstance();
 const audio=document.getElementById('remote'), pic=document.getElementById('pic'), line=document.getElementById('line'), name=document.getElementById('name');
 let index=-1, sender=null, lastPic='', song=null;
 function render(){
  if(!song)return;
  let cue=-1;for(let i=0;i<song.cues.length;i++)if(audio.currentTime>=song.cues[i].start)cue=i;
  const c=song.cues[Math.max(0,cue)];if(!c)return;
  if(lastPic!==c.pic){lastPic=c.pic;pic.src=c.pic;pic.hidden=false}
  line.textContent=cue<0?'இசைத் தொடக்கம்':c.text;name.textContent=song.title;
 }
 function state(){
  render();if(sender)ctx.sendCustomMessage(ns,sender,{type:'state',time:audio.currentTime||0,duration:Number.isFinite(audio.duration)?audio.duration:0,paused:audio.paused,rate:audio.playbackRate,loop:audio.loop,index});
 }
 function play(){audio.play().catch(()=>{if(sender)ctx.sendCustomMessage(ns,sender,{type:'error',message:'Playback could not start on the TV.'})})}
 ctx.addCustomMessageListener(ns,e=>{
  const m=e.data;if(!m||typeof m!=='object')return;sender=e.senderId;
  try{
   if(m.type==='load'&&Number.isInteger(m.index)&&m.song&&Array.isArray(m.song.cues)&&m.song.cues.length){
    index=m.index;song=m.song;lastPic='';audio.src=song.audio;audio.loop=!!m.loop;
    audio.defaultPlaybackRate=audio.playbackRate=[.75,1,1.25,1.5,2].includes(m.rate)?m.rate:1;
    const t=Number(m.time);if(t>0)audio.addEventListener('loadedmetadata',()=>{audio.currentTime=Math.min(t,audio.duration)}, {once:true});
    render();if(m.play)play();else audio.pause();
   } else if(index>=0){
    if(m.type==='play')play();
    if(m.type==='pause')audio.pause();
    if(m.type==='seek'&&Number.isFinite(m.time))audio.currentTime=Math.max(0,Math.min(m.time,Number.isFinite(audio.duration)?audio.duration:m.time));
    if(m.type==='rate'&&[.75,1,1.25,1.5,2].includes(m.rate))audio.defaultPlaybackRate=audio.playbackRate=m.rate;
    if(m.type==='loop')audio.loop=!!m.loop;
   }
   state();
  }catch(err){ctx.sendCustomMessage(ns,sender,{type:'error',message:String(err.message||err)})}
 });
 ['timeupdate','play','pause','seeked','loadedmetadata','ended','ratechange','error'].forEach(e=>audio.addEventListener(e,state));
 setInterval(state,500);
 ctx.start({disableIdleTimeout:true});
})();
