const projects=JSON.parse($('#projects').textContent);
const flow=$('#panel-ai .example').innerHTML;
let caseKey='arch';
const serviceButtons=all('.selector [data-key]'),panelsByService=all('[data-slug]');
function selectService(key){suggestBrief($('#panel-'+key).dataset.service)}
function list(items){return items.map(i=>'<li>'+i+'</li>').join('')}
function artwork(el,key){
  el.dataset.key=key;
  const visual=$('#panel-'+key+' .example').firstElementChild.cloneNode(true);
  if(visual.tagName==='IMG'){visual.loading='eager';visual.sizes='(max-width:760px) 92vw, 460px'}
  el.replaceChildren(visual);
}
function selectTab(key){
  $('.mobile-select').value=key;
  serviceButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===key)));
  panelsByService.forEach(el=>el.hidden=el.dataset.slug!==key)
}
serviceButtons.forEach(b=>b.onclick=()=>selectTab(b.dataset.key));
$('.mobile-select').onchange=e=>selectTab(e.target.value);
selectTab('arch');
all('.choose').forEach(link=>link.onclick=()=>selectService(link.closest('[data-slug]').dataset.slug));
all('.see').forEach(link=>link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();openCase(link.dataset.view)
});
function openCase(key){
  caseKey=key;const project=projects[key];
  artwork($('.study-art'),key);$('#casename').textContent=project.name;
  $('.study-copy p').textContent=project.story;
  $('.study-copy ul').innerHTML=list(project.scope);
  const more=$('.concept-link');
  more.href=$('#panel-'+key+' .see').href;
  more.textContent='Explore '+project.name+' in detail';
  if(!study.open)study.showModal();
  study.scrollTop=0;
}
$('.next').onclick=()=>{const cases=Object.keys(projects);openCase(cases[(cases.indexOf(caseKey)+1)%cases.length])};
$('.case-actions a').onclick=()=>{selectService(caseKey);study.close()};
[show,study].forEach(modal=>{
  modal.querySelector('.close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const box=modal.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
  })
});
const deck=$('.deck'),prints=all('.print'),dots=$('.mobile-dots');
let currentSlide=2;
function centerSlide(i,instant){
  if(!compact.matches)return;
  const slide=prints[i];
  deck.scrollTo({left:slide.offsetLeft+slide.offsetWidth/2-deck.clientWidth/2,behavior:instant||reduce.matches?'instant':'smooth'});
}
function curve(){
  if(!compact.matches)return;
  let best=Infinity;
  prints.forEach((el,i)=>{
    let dx=(el.offsetLeft+el.offsetWidth/2-deck.scrollLeft-deck.clientWidth/2)/el.offsetWidth;
    if(Math.abs(dx)<best){best=Math.abs(dx);currentSlide=i}
    dx=Math.max(-1,Math.min(1,dx));
    el.style.setProperty('--angle',(-dx*6)+'deg');
    el.style.setProperty('--offset',(-Math.abs(dx)*17)+'px');
  });
  Array.from(dots.children).forEach((d,i)=>d.setAttribute('aria-pressed',String(i===currentSlide)))
}
prints.forEach((el,i)=>{
  const key=el.dataset.case;
  el.onclick=e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault();if(compact.matches&&currentSlide!==i)centerSlide(i,false);else openCase(key)};
  const dot=document.createElement('button');dot.setAttribute('aria-label','Show '+projects[key].name);
  dot.onclick=()=>centerSlide(i,false);dots.append(dot);
});
deck.addEventListener('scroll',curve,{passive:true});
function align(){centerSlide(currentSlide,true);curve()}
window.addEventListener('resize',align);align();
// The showreel and its scrubber use one 14-second timeline.
const cuts=[
 ['arc','Web development','<img src="arch.webp" alt=""><div class="picture"><img src="arch.webp" alt=""></div><strong>Form<br>meets<br>function.</strong>'],
 ['mobile','UI/UX design','<strong>Tap.<br>Send.<br>Done.</strong><div class="picture"><img src="app.webp" alt=""></div>'],
 ['identity','Brand identity','<div class="picture"><img src="brand.webp" alt=""></div><strong>Koru</strong>'],
 ['campaign','Video editing','<img src="fitness.webp" alt=""><strong>tempo</strong><i></i>'],
 ['social','Social media',['fitness','brand','app'].map((key,i)=>'<span class="poster"><img src="'+projects[key].image+'" alt=""><b>'+['Tempo','Koru','Folio'][i]+'</b></span>').join('')],
 ['reach','Digital marketing','<strong>Find your<br><em>audience.</em></strong><div class="network"><b>Captix</b><span></span><span></span><span></span></div>'],
 ['robot','AI automation','<strong>From message to reply.</strong>'+flow]
];
function prepareReel(){if(panels.length)return;$('#panels').innerHTML=cuts.map(([name,label,html])=>'<div aria-hidden="true" class="cut '+name+'">'+html+'</div>').join('');
panels=all('.cut');}
let panels=[];
const slider=$('#show input'),toggle=$('#run'),shutter=$('#shutter');
const limit=x=>Math.min(1,Math.max(x,0)),ease=x=>1-(1-limit(x))**3;
let playing=false,t=0,prev=-1,req=0,start=0;
function control(on){
  playing=on;cancelAnimationFrame(req);start=performance.now()-t;
  toggle.setAttribute('aria-label',on?'Pause reel':'Play reel');
  toggle.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(on?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3v18l15-9z')+'"/></svg>';
  if(on)req=requestAnimationFrame(animate)
}
function draw(){
  const duration=Number(slider.max)/cuts.length;
  const idx=Math.min(cuts.length-1,Math.floor(t/duration)),u=(t-idx*duration)/duration;
  const panel=panels[idx],part=s=>panel.querySelector(s);
  if(prev!==idx){
    panels.forEach((el,i)=>{el.style.visibility=i===idx?'visible':'hidden'});
    $('.chapter').textContent=cuts[idx][1];prev=idx;
  }
  slider.value=String(t);slider.setAttribute('aria-valuetext',cuts[idx][1]+', '+(t/1000).toFixed(1)+' seconds');
  $('#time').textContent='0:'+String(Math.floor(t/1000)).padStart(2,'0')+' / 0:14';
  if(reduce.matches&&!playing){shutter.style.transform='scaleX(0)';return}
  const intro=1-ease(u*2.7),out=limit((u-.86)/.14);
  shutter.style.transformOrigin=u<.5?'right':'left';
  shutter.style.transform='scaleX('+(u<.5?1-ease(u/.17):out*out)+')';
  switch(idx){
    case 0:part('.picture').style.transform='rotateY('+(-14+10*u)+'deg) translateX('+30*intro+'%) scale('+(1-.14*intro)+')';break;
    case 1:part('.picture').style.transform='rotate('+(-8+u*8)+'deg) translateY('+30*intro+'%)';break;
    case 2:part('.picture').style.transform='rotate('+(-10+14*u)+'deg) translateX('+(-40*intro)+'%)';break;
    case 3:part('img').style.transform='scale('+(1.24-.22*u)+') translateX('+(-7*intro)+'%)';part('i').style.transform='translateX('+(-40+40*u)+'%)';break;
    case 4:panel.querySelectorAll('.poster').forEach((el,i)=>el.style.transform='translateY('+((1-ease(2.9*u-i*.36))*110)+'%) rotateY('+(-25+u*24)+'deg) rotate('+((i-1)*6)+'deg)');break;
    case 5:panel.querySelectorAll('.network span').forEach((el,i)=>{const v=(u+i/3)%1;el.style.transform='scale('+(.25+v*.95)+')';el.style.opacity=1-v});break;
    case 6:panel.querySelectorAll('.workflow span').forEach((el,i)=>{let progress=ease(u*2.6-i*.54);el.style.transform='translateY('+((1-progress)*33)+'%)';el.style.opacity=progress});break;
  }
  if(part('strong'))part('strong').style.transform='translateY('+(intro*42)+'%)';
}
function animate(now){if(!playing)return;t=Math.max(0,now-start)%14000;draw();req=requestAnimationFrame(animate)}
function openReel(e){e.preventDefault();prepareReel();t=reduce.matches?760:0;show.showModal();control(!reduce.matches);draw()}
all('[data-reel]').forEach(btn=>btn.onclick=openReel);
show.onclose=()=>control(false);
toggle.onclick=()=>control(!playing);
slider.oninput=()=>{control(false);t=Math.min(13999,Number(slider.value));draw()};
$('#seeall').onclick=()=>{show.close();$('#work').scrollIntoView({block:'start'})};
$('.sub a').onclick=()=>show.close();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)control(false)});

// Keep suggestions editable and preserve any work a visitor has already typed.
const brief=form.elements.brief;
const addDraft=document.createElement('button');
addDraft.type='button';
addDraft.className='span draft-add';
addDraft.hidden=true;
addDraft.textContent='Add suggested details to my brief';
brief.closest('label').after(addDraft);
let suggested='',pendingDraft='';
function suggestBrief(service,draft=''){
  choice.value=service;
  pendingDraft='';
  if(!brief.value.trim()||brief.value===suggested){
    brief.value=draft;
    suggested=draft;
    brief.setCustomValidity('');
  }else if(draft&&!brief.value.includes(draft)){
    pendingDraft=draft;
  }
  addDraft.hidden=!pendingDraft;
}
addDraft.onclick=()=>{
  const updated=brief.value.trimEnd()+'\n\n'+pendingDraft;
  if(updated.length>brief.maxLength){
    brief.setCustomValidity('Please shorten your brief before adding the suggestion.');
    brief.reportValidity();
    brief.setCustomValidity('');
    return;
  }
  brief.value=updated;
  brief.setCustomValidity('');
  pendingDraft='';
  addDraft.hidden=true;
  brief.focus();
};
const plans=all('[data-plan]');
choice.addEventListener('change',()=>{
  const match=plans.find(el=>el.dataset.plan===choice.value);
  suggestBrief(choice.value,match?.dataset.draft||'');
});
plans.forEach(link=>link.addEventListener('click',()=>{
  suggestBrief(link.dataset.plan,link.dataset.draft);
  record('goal_selected',link.dataset.plan);
}));
const scopeAction=$('.scope-action');
const features=all('.scope input');
function selectedFeatures(){return features.filter(box=>box.checked).map(box=>box.value)}
function refreshScope(){
  scopeAction.textContent=selectedFeatures().length?'Request a similar quote':'Help me choose features';
}
features.forEach(box=>box.addEventListener('change',refreshScope));
refreshScope();
scopeAction.addEventListener('click',()=>{
  const selection=selectedFeatures();
  const draft=selection.length
    ? 'I’d like a quote for a website with these features:\n'+selection.map(item=>'• '+item).join('\n')
    : 'I’d like a website for my business. Can you help me choose the right features and estimate the cost?';
  suggestBrief($('#panel-arch').dataset.service,draft);
  record('sample_scope_selected',choice.value);
});
$('header .talk').addEventListener('click',()=>record('whatsapp_click'));
