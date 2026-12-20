(function(root){
'use strict';
const norm=s=>String(s).normalize('NFC').trim();
const seg=new Intl.Segmenter('ta',{granularity:'grapheme'});
const letters=s=>Array.from(seg.segment(norm(s)),x=>x.segment);
const single=s=>/^[\u0B80-\u0BFF]+$/u.test(norm(s))&&letters(s).length>=2&&letters(s).length<=18;
const uniq=(a,key=x=>x)=>{const seen=new Set;return a.filter(x=>{const k=key(x);if(seen.has(k))return false;seen.add(k);return true})};
const shuffle=(list,rng=Math.random)=>{let a=list.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const kinds=['picture','missing','scramble','search','meaning','opposite','synonym','plural','grammar','sentence'];
const labels={picture:'படம் பார்த்துச் சொல்',missing:'விடுபட்ட எழுத்து',scramble:'சொல் அமைத்தல்',search:'சொல் தேடல்',meaning:'சொல் – பொருள்',opposite:'எதிர்ச்சொல்',synonym:'பொருள் ஒத்த சொற்கள்',plural:'ஒருமை – பன்மை',grammar:'இலக்கணம்',sentence:'வாக்கியம் அமைத்தல்'};
const playable=x=>x.m!=='lesson_unassigned';
const match=(x,g,l,c='all')=>playable(x)&&x.g===g&&(l==='all'||Number(l)===x.l)&&(c==='all'||x.c?.includes(c));
function pool(data,g,l,kind,c='all'){
 const words=data.words.filter(x=>match(x,g,l,c)&&single(x.w));
 if(kind==='picture')return uniq(data.pictures.filter(x=>match(x,g,l,c)),x=>x.w+'|'+x.image);
 if(['missing','scramble','search'].includes(kind))return uniq(words.filter(x=>kind!=='search'||letters(x.w).length<=12),x=>x.w);
 return uniq(data.exercises.filter(x=>x.kind===kind&&match(x,g,l,c)),x=>x.w+'|'+x.answer);
}
function available(data,g,l,k,c='all'){const p=pool(data,g,l,k,c);return k==='search'?p.length>=2:p.length>0}
function makeMissing(q,gradeWords,rng=Math.random){
 const a=letters(q.w),at=Math.floor(rng()*a.length),correct=a[at];
 const others=uniq(gradeWords.flatMap(x=>letters(x.w))).filter(x=>x!==correct);
 const known=new Set(gradeWords.map(x=>norm(x.w)));
 const valid=others.filter(ch=>!known.has(norm(a.map((x,i)=>i===at?ch:x).join(''))));
 return {a,at,answer:correct,options:shuffle([correct,...shuffle(valid,rng).slice(0,3)],rng)};
}
function scrambled(q,kind,rng=Math.random){
 const a=kind==='sentence'?norm(q.answer).split(/\s+/u):letters(q.w);
 let tiles=shuffle(a.map((v,i)=>({v,i})),rng);
 if(tiles.length>1&&tiles.every((t,i)=>t.v===a[i])){
  const j=tiles.findIndex(t=>t.v!==tiles[0].v);
  if(j>0)[tiles[0],tiles[j]]=[tiles[j],tiles[0]];
 }
 return {answer:a,tiles};
}
const aliasGroups=[['யானை','களிறு'],['நிலா','சந்திரன்','முழுநிலா','முழு நிலா'],['ஔவையார்','ஒளவையார்'],['பாரதியார்','சுப்பிரமணிய பாரதியார்'],['நாய்','நாய்க்குட்டி'],['குருவி','சிட்டுக்குருவி','சிட்டுக்குருவிகள்','குருவிகள்'],['தஞ்சாவூர்','தஞ்சைப் பெரிய கோயில்','பெருங்கோயில்'],['மாடு','பசு','பசுமாடு'],['ஆடு','செம்மறியாடு'],['பறவை','பறவைகள்'],['பள்ளி','பள்ளிக்கூடம்']];
function pictureOptions(q,data,rng=Math.random){
 const alias=x=>aliasGroups.some(a=>a.includes(q.w)&&a.includes(x.w));
 const candidates=shuffle(data.pictures.filter(x=>x.g===q.g&&x.w!==q.w&&x.image!==q.image&&!alias(x)),rng).sort((a,b)=>Number(b.l===q.l)-Number(a.l===q.l));
 return shuffle([q.w,...uniq(candidates,x=>x.w).slice(0,3).map(x=>x.w)],rng);
}
function exerciseOptions(q,data,rng=Math.random){
 const other=shuffle(data.exercises.filter(x=>x.kind===q.kind&&x.g===q.g&&x.answer!==q.answer&&x.w!==q.w),rng).sort((a,b)=>Number(b.l===q.l)-Number(a.l===q.l));
 // Don't mix English and Tamil answer languages.
 const ta=s=>/[\u0B80-\u0BFF]/u.test(s);
 return shuffle([q.answer,...uniq(other.filter(x=>ta(x.answer)===ta(q.answer)),x=>x.answer).slice(0,3).map(x=>x.answer)],rng);
}
function grid(p,rng=Math.random){
 const targets=shuffle(uniq(p,x=>x.w),rng).slice(0,6);
 if(targets.length<2)return null;
 const n=Math.max(5,targets.length, ...targets.map(q=>letters(q.w).length));
 const cells=Array.from({length:n},()=>Array(n).fill(null));
 // Nonoverlapping rows or columns ensure every target can be selected.
 const vertical=rng()<.5;const lines=shuffle(Array.from({length:n},(_,i)=>i),rng);
 const paths=targets.map((q,i)=>{
  const chars=letters(q.w);const start=Math.floor(rng()*(n-chars.length+1));const reverse=rng()<.5;
  const path=chars.map((ch,j)=>{const k=start+(reverse?chars.length-1-j:j);const r=vertical?k:lines[i],c=vertical?lines[i]:k;cells[r][c]=ch;return [r,c]});
  return {q,path};
 });
 const fillers=uniq(targets.flatMap(q=>letters(q.w)));
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(cells[r][c]===null)cells[r][c]=fillers[Math.floor(rng()*fillers.length)];
 return {n,cells,paths};
}
function pathBetween(a,b){
 const dr=b[0]-a[0],dc=b[1]-a[1];
 if(dr!==0&&dc!==0&&Math.abs(dr)!==Math.abs(dc))return [];
 const n=Math.max(Math.abs(dr),Math.abs(dc))+1;
 return Array.from({length:n},(_,i)=>[a[0]+i*Math.sign(dr),a[1]+i*Math.sign(dc)]);
}
function pathWord(board,p){return p.map(([r,c])=>board.cells[r][c]).join('')}
function solvePath(board,a,b,found=[]){
 const p=pathBetween(a,b);if(p.length<2)return null;
 const word=pathWord(board,p);const reverse=pathWord(board,p.slice().reverse());
 const hit=board.paths.find(x=>!found.includes(x.q.w)&&(x.q.w===word||x.q.w===reverse));
 return hit?{q:hit.q,path:p}:null;
}
const api={norm,letters,single,uniq,shuffle,kinds,labels,match,pool,available,makeMissing,scrambled,pictureOptions,exerciseOptions,grid,pathBetween,pathWord,solvePath};
if(typeof module==='object')module.exports=api;else root.Aram=api;
})(globalThis);
