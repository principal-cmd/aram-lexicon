(() => {
 function init() {
  const watch = el => {
   let last=el.textContent;
   new MutationObserver(() => {
    if(el.textContent===last)return;
    last=el.textContent;
    el.classList.remove('caption-change');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
     void el.offsetWidth;el.classList.add('caption-change');
    }
   }).observe(el,{childList:true,characterData:true,subtree:true});
  };
  document.querySelectorAll('.stage-line,.standalone-current-line').forEach(watch);
  new MutationObserver(records=>{
   for(const record of records)for(const node of record.addedNodes)
    if(node.nodeType===1 && node.matches('.standalone-current-line'))watch(node);
  }).observe(document.body,{childList:true,subtree:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
