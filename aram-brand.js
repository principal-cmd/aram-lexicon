(function(){
'use strict';
const logo=document.createElement('img');
logo.src='/aram-logo.webp';logo.alt='அறம் தமிழ்ப்பள்ளி';logo.className='aram-brand-logo';logo.draggable=false;
const header=document.querySelector('header');
if(header){logo.classList.add('aram-brand-header-logo');header.prepend(logo);}
else {const strip=document.createElement('div');strip.className='aram-brand-strip';strip.append(logo,document.createTextNode('அறம் தமிழ்ப்பள்ளி'));document.body.prepend(strip);}
const logout=document.createElement('form');logout.method='post';logout.action='/__logout';
logout.className='aram-logout';const button=document.createElement('button');button.type='submit';button.textContent='Sign out';logout.append(button);document.body.append(logout);
const mark=document.createElement('div');mark.id='aram-watermark';mark.setAttribute('aria-hidden','true');document.body.append(mark);
document.addEventListener('dragstart',e=>{if(e.target instanceof HTMLImageElement)e.preventDefault();});
document.addEventListener('contextmenu',e=>{if(e.target instanceof HTMLImageElement)e.preventDefault();});
})();
