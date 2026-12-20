const $=id=>document.getElementById(id), audio=$('audio');
let current=0, active=-2, lastPic='', frame=0;
const lessons=['நிலை 1 · பாடம் 9 · பக்கம் 39','நிலை 1 · பாடம் 8 · பக்கம் 34','நிலை 1 · பாடம் 3 · பக்கம் 13','நிலை 1 · பாடம் 5 · பக்கம் 22','நிலை 1 · பாடம் 7 · பக்கம் 30','நிலை 1 · பாடம் 10 · பக்கம் 44','நிலை 1 · பாடம் 11 · பக்கம் 48','நிலை 1 · பாடம் 14 · பக்கம் 61','நிலை 1 · பாடம் 16 · பக்கம் 71'];
function format(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function update(){
 const cues=songs[current].cues,t=audio.currentTime;
 let i=-1; for(let n=0;n<cues.length;n++) if(t>=cues[n].start)i=n;
 if(i!==active){active=i;Array.from($('lyrics').children).forEach((b,n)=>{b.classList.toggle('active',n===i);if(n===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})}
 const pic=cues[Math.max(0,i)];
 if(pic.pic!==lastPic){lastPic=pic.pic;$('picture').src=pic.pic;$('picture').alt=pic.text}
 const line=i<0?'இசைத் தொடக்கம்':cues[i].text;
 if($('caption').textContent!==line)$('caption').textContent=line;
 $('status').textContent=audio.ended?'பாடல் நிறைவடைந்தது':audio.paused?'பாடலைக் கேளுங்கள்':'சேர்ந்து பாடுங்கள்';
}
function animate(){update();if(!audio.paused&&!audio.ended)frame=requestAnimationFrame(animate)}
function play(){audio.play().catch(()=>{$('status').textContent='இசை இயக்கியைத் தொடுங்கள்.'})}
const versionButtons=[...document.querySelectorAll('[data-beach-version]')];
versionButtons.forEach(b=>b.addEventListener('click',()=>{
 const i=Number(b.dataset.beachVersion);
 if(i===current)return;
 const playing=!audio.paused;
 selectSong(i);
 if(playing)play();
}));
function selectSong(i){
 const beach=i===5||i===34;
 if($('version-control'))$('version-control').hidden=!beach;
 versionButtons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.beachVersion)===i)));
 audio.pause();current=i;active=-2;lastPic='';const s=songs[i];
 $('title').textContent=s.title;$('lesson').textContent=(i===5||i===34)?'நிலை 1 · பாடம் 10 · பக்கம் 44':(s.lesson||lessons[i]);
 
 $('lyrics').replaceChildren();audio.src=s.audio;audio.defaultPlaybackRate=audio.playbackRate=Number($('speed').value);audio.loop=$('repeat').checked;
 s.cues.forEach(c=>{const b=document.createElement('button');b.className='lyric';const time=document.createElement('time');time.textContent=format(c.start);const span=document.createElement('span');span.textContent=c.text;b.append(time,span);b.onclick=()=>{window.aramSeekAndPlay?window.aramSeekAndPlay(audio,c.start):(audio.currentTime=c.start,play());update()};$('lyrics').append(b)});update();
}

audio.addEventListener('play',()=>{cancelAnimationFrame(frame);animate()});
audio.addEventListener('pause',()=>cancelAnimationFrame(frame));
['timeupdate','seeked','loadedmetadata','pause','ended'].forEach(e=>audio.addEventListener(e,update));
$('speed').onchange=()=>audio.defaultPlaybackRate=audio.playbackRate=Number($('speed').value);
$('repeat').onchange=()=>audio.loop=$('repeat').checked;
$('replay').onclick=()=>{audio.currentTime=0;play()};
