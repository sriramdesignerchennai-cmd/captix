// The directory is fully linked HTML. Search and pagination enhance it locally.
(()=>{
  const entries=$('.entries'),query=$('#search-blog'),topic=$('#category');
  const pageSize=12, heading=$('#result-title'), reset=$('#clear-blog');
  const normalise=s=>s.toLocaleLowerCase('en-IN').normalize('NFKC').replace(/['’]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
  const rows=all('.entries .guide-entry').map(el=>({el,topic:el.dataset.topic,txt:normalise(el.textContent)}));
  let page=1;
  $('.library-tools').hidden=false;
  function render(){
    const q=normalise(query.value),bits=q.split(/\s+/),key=topic.value;
    const matches=rows.filter(row=>(!key||key===row.topic)&&bits.every(word=>row.txt.includes(word)));
    const n=matches.length,max=Math.max(1,Math.ceil(n/pageSize));
    page=Math.min(max,Math.max(1,page));
    const first=(page-1)*pageSize,last=Math.min(page*pageSize,n);
    rows.forEach(row=>row.el.hidden=true);
    matches.slice(first,last).forEach(row=>row.el.hidden=false);
    entries.classList.toggle('with-picks',!key&&!q&&page===1);
    heading.textContent=q?'Search results':key?topic.selectedOptions[0].textContent:'All guides';
    $('#result-count').textContent=n?(first+1)+'–'+last+' of '+n:'0 guides';
    reset.hidden=!query.value&&!key;
    $('.empty-guides').hidden=!!n;
    $('.pager').hidden=max<2;
    $('#page-label').textContent='Page '+page+' of '+max;
    $('#earlier').disabled=page===1;
    $('#later').disabled=page===max;
  }
  function restore(){
    const params=new URLSearchParams(location.hash.slice(1));
    query.value=(params.get('q')||'').slice(0,100);
    topic.value=params.get('topic')||'';
    if(topic.selectedIndex<0)topic.selectedIndex=0;
    page=parseInt(params.get('page'),10)||1;
    render();
  }
  function change(number,jump=false){
    page=number;
    render();
    const params=new URLSearchParams();
    if(topic.value)params.set('topic',topic.value);
    if(query.value)params.set('q',query.value);
    if(page>1)params.set('page',String(page));
    const suffix=params.toString();
    const url=location.href.split('#')[0]+(suffix?'#'+suffix:'');
    try{history.replaceState(null,'',url)}catch{}
    if(jump){
      heading.focus({preventScroll:true});
      $('.library-tools').scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  query.addEventListener('input',()=>change(1));
  topic.addEventListener('change',()=>change(1));
  $('#earlier').addEventListener('click',()=>change(page-1,true));
  $('#later').addEventListener('click',()=>change(page+1,true));
  reset.addEventListener('click',()=>{query.value='';topic.value='';change(1);query.focus()});
  window.addEventListener('hashchange',()=>{if(!location.hash||/^#(topic|q|page)=/.test(location.hash))restore()});
  restore();
})();
