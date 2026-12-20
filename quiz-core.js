(function(root){
const norm=s=>String(s).normalize('NFC').trim();
const match=(q,grade,lesson,category)=>q.grade===grade&&(lesson==='all'||(lesson==='unassigned'?q.lesson_number===null:String(q.lesson_number)===String(lesson)))&&(category==='all'||q.categories.includes(category));
function filter(qs,g,l,c){return qs.filter(q=>match(q,g,l,c))}
const shuffle=(list,rng=Math.random)=>{let a=list.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function options(q,questions,rng=Math.random){
 const same=questions.filter(x=>x.grade===q.grade && x.tamil!==q.tamil);
 // Only verified picture vocabulary from the requested grade; no generic distractors.
 // Prioritize same lesson/category and avoid alternative labels on an identical image.
 const aliases=[['யானை','களிறு'],['நிலா','சந்திரன்','முழுநிலா','முழு நிலா'],['ஔவையார்','ஒளவையார்'],['பாரதியார்','சுப்பிரமணிய பாரதியார்'],['நாய்','நாய்க்குட்டி'],['குருவி','சிட்டுக்குருவி','சிட்டுக்குருவிகள்','குருவிகள்'],['தஞ்சாவூர்','தஞ்சைப் பெரிய கோயில்','பெருங்கோயில்'],['மாடு','பசு','பசுமாடு'],['ஆடு','செம்மறியாடு'],['பறவை','பறவைகள்'],['பள்ளி','பள்ளிக்கூடம்']];
 const ambiguous=x=>aliases.some(a=>a.includes(q.tamil)&&a.includes(x.tamil));
 const candidates=same.filter(x=>x.image!==q.image&&!ambiguous(x));
 const rank=x=>Number(x.lesson_number===q.lesson_number)*4+Number(x.categories.some(c=>q.categories.includes(c)))*2;
 const opts=[q.tamil];
 for(const x of shuffle(candidates,rng).sort((a,b)=>rank(b)-rank(a)))if(!opts.includes(x.tamil)&&opts.length<4)opts.push(x.tamil);
 return shuffle(opts,rng);
}
const api={match,filter,options,norm,shuffle};
if(typeof module==='object')module.exports=api;else root.AramQuiz=api;
})(typeof globalThis!=='undefined'?globalThis:this);
