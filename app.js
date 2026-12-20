'use strict';
const D=globalThis.ARAM_DATA,C=globalThis.Aram,$=id=>document.getElementById(id);
const grade=$('grade'),lesson=$('lesson'),game=$('game'),activities=$('activities');
const icons={picture:'🖼️',missing:'◌',scramble:'🔤',search:'▦',meaning:'↔',opposite:'⇄',synonym:'≈',plural:'✌',grammar:'அ',sentence:'✍'};
const esc=x=>String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const query=new URLSearchParams(location.search);
grade.innerHTML=D.grades.map(g=>'<option value="'+g.id+'">'+esc(g.label)+'</option>').join('');
grade.value=D.grades.some(g=>g.id===query.get('grade'))?query.get('grade'):'prek';
let kind=C.kinds.includes(query.get('activity'))?query.get('activity'):'picture',round=[],pos=0,score=0,done=false,selected=[],viewed=false,board=null,found=[],start=null,marked=new Set, current=null, attempt=null;
const scope=()=>D.grades.find(g=>g.id===grade.value);
function fillLessons(initial=false){
 lesson.innerHTML='<option value="all">அனைத்துப் பாடங்கள்</option>'+scope().lessons.filter(l=>l.status!=='glossary_only'||D.words.some(x=>x.g===grade.value&&x.l===l.n&&x.m!=='lesson_unassigned')).map(l=>'<option value="'+l.n+'">'+(l.status==='vocabulary_review'?'பாடச் சொற்கள்':l.status==='glossary_only'?'சொற்பட்டியல்':l.status==='opening_section_number_inferred'?'தொடக்கப் பகுதி':('பாடம் '+l.n))+' · '+esc(l.title)+'</option>').join('');
 if(initial&&[...lesson.options].some(o=>o.value===query.get('lesson')))lesson.value=query.get('lesson');else lesson.value='all';
}
function pool(k=kind){return C.pool(D,grade.value,lesson.value,k)}
function has(k){return C.available(D,grade.value,lesson.value,k)}
function refresh(){
 if(!has(kind))kind=C.kinds.find(has)||kind;
 activities.innerHTML=C.kinds.map(k=>'<button data-kind="'+k+'" '+(!has(k)?'disabled title="சரிபார்க்கப்பட்ட பயிற்சி இல்லை"':'')+' class="'+(k===kind?'active':'')+'" aria-pressed="'+(k===kind)+'"><span class="symbol">'+icons[k]+'</span>'+C.labels[k]+'</button>').join('');
 activities.querySelectorAll('button[data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;refresh()});
 round=C.shuffle(pool()).slice(0,10);pos=0;score=0;board=null;found=[];start=null;marked=new Set;
 if(!has(kind)){game.innerHTML='<div class="empty">இப்பாடத்திற்குச் சரிபார்க்கப்பட்ட பயிற்சி இல்லை.</div>';return}
 if(kind==='search'){board=C.grid(pool());renderGrid();return}
 nextQuestion();
}
function header(n=round.length){return '<div class="toolbar"><h2>'+C.labels[kind]+'</h2><span class="score">'+(kind==='search'?found.length+' / '+n:(pos+1)+' / '+n+' · ✓ '+score)+'</span></div>'}
function source(q){const refs=C.uniq(q.s||[]);const origin=q.origin?.length?'<div>படம்: '+esc(q.origin.join(' · '))+'</div>':'';return '<div class="source">ஆதாரம்: '+esc(refs.join(' · ')) +origin+'</div>'}
function nextQuestion(){
 if(pos>=round.length){game.innerHTML='<div class="toolbar"><h2>'+C.labels[kind]+'</h2></div><div class="preview">✓ '+score+' / '+round.length+'</div><div class="actions"><button id="again" class="primary">மீண்டும் விளையாடு</button></div>';$('again').onclick=refresh;return}
 current=round[pos];done=false;selected=[];viewed=false;
 if(kind==='missing'){attempt=C.makeMissing(current,D.words.filter(x=>x.g===grade.value&&x.m!=='lesson_unassigned'&&C.single(x.w)));renderPreview();}
 else if(kind==='scramble'||kind==='sentence'){attempt=C.scrambled(current,kind);renderPreview();}
 else {const opts=kind==='picture'?C.pictureOptions(current,D):C.exerciseOptions(current,D);renderChoices(opts)}
}
function renderPreview(){game.innerHTML=header()+'<div class="prompt">படித்து நினைவில் கொள்</div><div class="preview">'+esc(kind==='sentence'?current.answer:current.w)+'</div><div class="actions"><button class="primary" id="start">தொடங்கு</button></div>';$('start').onclick=()=>{viewed=true;kind==='missing'?renderMissing():renderTiles()}}
function feedback(ok,correct){
 if(done)return;done=true;if(ok)score++;
 const f=$('feedback');f.className='feedback '+(ok?'correct':'wrong');f.textContent=ok?'சரியான விடை!':'சரியான விடை: '+correct;
 $('proof').innerHTML=source(current);$('next').hidden=false;for(const b of game.querySelectorAll('[data-opt],[data-tile],#check,#undo,#show'))b.disabled=true;
}
function actionArea(){return '<div id="feedback" class="feedback"></div><div id="proof"></div><div class="actions"><button id="next" class="primary" hidden>அடுத்தது</button></div>'}
function bindNext(){$('next').onclick=()=>{pos++;nextQuestion()}}
function renderChoices(opts){
 const q=current;
 const correct=kind==='picture'?q.w:q.answer;
 const prompt=kind==='picture'?'':('<div class="prompt">'+esc(q.w)+'</div>');
 const pic=kind==='picture'?'<img class="picture" src="'+esc(q.image)+'" alt="பாடப் படம்" draggable="false">':'';
 game.innerHTML=header()+prompt+pic+'<div class="options">'+opts.map((o,i)=>'<button data-opt="'+i+'">'+esc(o)+'</button>').join('')+'</div>'+actionArea();
 game.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{if(done)return;const answer=opts[Number(b.dataset.opt)];for(const btn of game.querySelectorAll('[data-opt]'))if(opts[Number(btn.dataset.opt)]===correct)btn.classList.add('correct');if(answer!==correct)b.classList.add('wrong');feedback(answer===correct,correct)});
 const im=game.querySelector('img');if(im)im.onerror=()=>{game.innerHTML=header()+'<div class="empty">படம் கிடைக்கவில்லை.</div><div class="actions"><button id="next" class="primary">அடுத்தது</button></div>';bindNext()};bindNext();
}
function renderMissing(){
 const a=attempt;game.innerHTML=header()+'<div class="slots">'+a.a.map((v,i)=>'<span class="slot '+(i===a.at?'blank':'')+'">'+(i===a.at?'?':esc(v))+'</span>').join('')+'</div><div class="options">'+a.options.map((v,i)=>'<button data-opt="'+i+'">'+esc(v)+'</button>').join('')+'</div><div class="actions"><button id="show">சொல்லைப் பார்</button></div>'+actionArea();
 $('show').onclick=renderPreview;game.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{if(done)return;const val=a.options[Number(b.dataset.opt)];game.querySelector('.blank').textContent=a.answer;for(const o of game.querySelectorAll('[data-opt]'))if(a.options[Number(o.dataset.opt)]===a.answer)o.classList.add('correct');if(val!==a.answer)b.classList.add('wrong');feedback(val===a.answer,current.w)});bindNext();
}
function renderTiles(){
 const a=attempt,sent=kind==='sentence';game.innerHTML=header()+'<div class="'+(sent?'sentence':'')+'"><div class="slots">'+a.answer.map((_,i)=>'<span class="slot '+(selected[i]===undefined?'blank':'')+'">'+(selected[i]===undefined?'·':esc(a.tiles[selected[i]].v))+'</span>').join('')+'</div><div class="tiles">'+a.tiles.map((t,i)=>'<button data-tile="'+i+'" '+(selected.includes(i)?'disabled':'')+'>'+esc(t.v)+'</button>').join('')+'</div></div><div class="actions"><button id="undo" '+(!selected.length?'disabled':'')+'>↶</button><button id="show">'+(sent?'வாக்கியத்தைப் பார்':'சொல்லைப் பார்')+'</button><button id="check" class="primary" '+(selected.length!==a.answer.length?'disabled':'')+'>சரி பார்</button></div>'+actionArea();
 game.querySelectorAll('[data-tile]').forEach(b=>b.onclick=()=>{const i=+b.dataset.tile;if(!done&&!selected.includes(i)&&selected.length<a.answer.length){selected.push(i);renderTiles()}});
 $('undo').onclick=()=>{if(!done){selected.pop();renderTiles()}};$('show').onclick=()=>{selected=[];renderPreview()};$('check').onclick=()=>{if(!done&&selected.length===a.answer.length){const text=selected.map(i=>a.tiles[i].v).join(sent?' ':'');const correct=sent?current.answer:current.w;feedback(C.norm(text)===C.norm(correct),correct)}};bindNext();
}
function renderGrid(message='',q=null){
 const n=board.n;
 game.innerHTML=header(board.paths.length)+'<div class="hint">முதல் எழுத்தையும் கடைசி எழுத்தையும் தொட்டு சொல்லைத் தேடு.</div><div class="word-list">'+board.paths.map(t=>'<span class="'+(found.includes(t.q.w)?'found':'')+'">'+esc(t.q.w)+'</span>').join('')+'</div><div class="board" style="grid-template-columns:repeat('+n+',minmax(0,1fr))">'+board.cells.map((row,r)=>row.map((v,c)=>'<button data-cell="'+r+','+c+'" aria-label="'+esc(v)+'" class="'+(marked.has(r+','+c)?'found':'')+' '+(start&&start[0]===r&&start[1]===c?'selected':'')+'">'+esc(v)+'</button>').join('')).join('')+'</div><div class="feedback">'+esc(message)+'</div>'+(q?source(q):'')+'<div class="actions"><button id="again" class="primary">'+(found.length===board.paths.length?'மீண்டும் விளையாடு':'புதிய சொற்கள்')+'</button></div>';
 game.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>{if(found.length===board.paths.length)return;const p=b.dataset.cell.split(',').map(Number);if(!start){start=p;renderGrid();return}const hit=C.solvePath(board,start,p,found);start=null;if(hit){found.push(hit.q.w);for(const [r,c] of hit.path)marked.add(r+','+c);renderGrid(found.length===board.paths.length?'அனைத்துச் சொற்களும் கிடைத்தன!':'சரியான சொல்!',hit.q)}else renderGrid('மீண்டும் முயற்சி செய்')});
 $('again').onclick=refresh;
}
grade.onchange=()=>{fillLessons();refresh()};lesson.onchange=refresh;fillLessons(true);refresh();
