(() => {
 const gradeSelect=document.getElementById('song-grade');
 const songSelect=document.getElementById('song-choice');
 if(!gradeSelect || !songSelect)return;
 const nav=document.querySelector('.song-navigation');
 const main=nav.dataset.page==='main';
 const grades=['prek','k','g1','g2','g3','g4','g5','g6'];
 const keyOf=item=>item.index!==undefined?String(item.index):item.url.split('?')[0].replace(/\.html$/,'');
 const page=decodeURIComponent(location.pathname.split('/').pop()).replace(/\.html$/,'');
 const query=()=>new URLSearchParams(location.search);
 function list(grade){return songCatalog[grade]||[]}
 function pageGrade(){
  const requested=query().get('grade');
  if(grades.includes(requested) && (main || list(requested).some(i=>i.url && keyOf(i)===page)))return requested;
  if(!main){const match=grades.find(g=>list(g).some(i=>i.url && keyOf(i)===page));if(match)return match}
  return 'g1';
 }
 function populate(grade,key){
  gradeSelect.value=grade;
  const items=list(grade);
  songSelect.replaceChildren(...items.map(i=>new Option(i.label,keyOf(i))));
  if(!items.length){songSelect.replaceChildren(new Option('பாடல்கள் இன்னும் சேர்க்கப்படவில்லை',''));songSelect.disabled=true;return;}
  songSelect.disabled=false;
  songSelect.value=items.some(i=>keyOf(i)===key)?key:keyOf(items[0]);
 }
 function target(grade,item){
  if(item.url){
   const url=new URL(item.url,location.href);url.searchParams.set('grade',grade);
   return url.href;
  }
  const url=new URL('index.html',location.href);
  url.searchParams.set('grade',grade);url.searchParams.set('song',keyOf(item));return url.href;
 }
 function display(grade,key,recordHistory){
  const panel=document.querySelector('.panels');
  let empty=document.getElementById('song-empty');
  if(!empty){empty=document.createElement('p');empty.id='song-empty';empty.setAttribute('role','status');if(panel)panel.before(empty);}
  if(main && !list(grade).length){
   populate(grade,'');
   if(panel)panel.style.display='none';
   empty.textContent='இந்த நிலைக்கான பாடல்கள் இன்னும் சேர்க்கப்படவில்லை.';empty.hidden=false;
   document.querySelector('.song-heading .grade').textContent=({g5:'நிலை 5',g6:'நிலை 6'}[grade]||grade)+' · பாடல்கள்';
   document.getElementById('title').textContent='பாடல்கள்';
   document.getElementById('lesson').textContent='';
   document.querySelectorAll('audio,video,iframe').forEach(e=>{if(e.pause)e.pause()});
   if(recordHistory){const url=new URL(location.href);url.searchParams.set('grade',grade);url.searchParams.delete('song');history.pushState(null,'',url)}
   return;
  }
  if(panel)panel.style.display='';empty.hidden=true;
  const item=list(grade).find(i=>keyOf(i)===key);
  if(!item)return;
  if(!main || item.url){location.href=target(grade,item);return}
  populate(grade,key);
  const gradeNames={prek:'முன்மழலை',k:'மழலை',g1:'நிலை 1',g2:'நிலை 2',g3:'நிலை 3',g4:'நிலை 4',g5:'நிலை 5',g6:'நிலை 6'};
  const heading=document.querySelector('.song-heading .grade');
  if(heading)heading.textContent=gradeNames[grade]+' · பாடல்கள்';
  selectSong(item.index);
  document.getElementById('lesson').textContent=item.label.includes(' · ')?item.label.split(' · ').slice(1).join(' · '):'';
  if(recordHistory){const url=new URL(location.href);url.searchParams.set('grade',grade);url.searchParams.set('song',key);history.pushState(null,'',url)}
 }
 function initialize(){
  const grade=pageGrade();
  for(const [id,label] of [['g5','நிலை 5 / Grade 5'],['g6','நிலை 6 / Grade 6']])if(![...gradeSelect.options].some(o=>o.value===id))gradeSelect.add(new Option(label,id));
  if(!main){
   const back=document.querySelector('a[href^="index.html"]');
   if(back)back.href='index.html?grade='+encodeURIComponent(grade);
  }
  let key=main?query().get('song'):page;
  if(!list(grade).length){if(main)display(grade,'',false);return;}
  if(!list(grade).some(i=>keyOf(i)===key)){
   // Show an in-page audio song on initial catalog entry, keeping all options available.
   const first=main?(list(grade).find(i=>i.index!==undefined)||list(grade)[0]):list(grade)[0];
   key=keyOf(first);
  }
  populate(grade,key);
  if(main)display(grade,key,false);
 }
 gradeSelect.addEventListener('change',()=>{
  const grade=gradeSelect.value, first=list(grade)[0];
  if(!main && !first){location.href='index.html?grade='+encodeURIComponent(grade);return;}
  if(first)display(grade,keyOf(first),true);else if(main)display(grade,'',true);
 });
 songSelect.addEventListener('change',()=>display(gradeSelect.value,songSelect.value,true));
 if(main)window.addEventListener('popstate',initialize);
 initialize();
})();
